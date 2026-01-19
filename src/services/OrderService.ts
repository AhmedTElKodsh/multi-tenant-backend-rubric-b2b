import { runInTenantContext } from '../db.js';

/**
 * Order Status Enum
 * Strictly ordered per the Roadmap and BRD.
 */
export enum OrderStatus {
  PLACED = 'Placed',
  CONFIRMED = 'Confirmed',
  PROCESSING = 'Processing',
  DISPATCHED = 'Dispatched',
  DELIVERED = 'Delivered',
  CANCELED = 'Canceled'
}

/**
 * Valid Transitions Map
 * Driving Logic: Defines the legal "Next Step" for any given status.
 * This prevents skipping the approval chain (e.g., Placed -> Dispatched is FORBIDDEN).
 */
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PLACED]: [OrderStatus.CONFIRMED, OrderStatus.CANCELED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELED],
  [OrderStatus.PROCESSING]: [OrderStatus.DISPATCHED, OrderStatus.CANCELED],
  [OrderStatus.DISPATCHED]: [OrderStatus.DELIVERED, OrderStatus.CANCELED],
  [OrderStatus.DELIVERED]: [], // Terminal State
  [OrderStatus.CANCELED]: []   // Terminal State
};

/**
 * Role Permissions for Transitions
 * Driving Logic: Ensures only authorized roles can advance the state.
 */
const ROLE_PERMISSIONS: Record<OrderStatus, string[]> = {
  [OrderStatus.CONFIRMED]: ['Account Manager', 'Tenant Admin'],
  [OrderStatus.PROCESSING]: ['Warehouse Controller', 'Tenant Admin'],
  [OrderStatus.DISPATCHED]: ['Warehouse Controller', 'Tenant Admin'],
  [OrderStatus.DELIVERED]: ['Driver', 'Tenant Admin'],
  [OrderStatus.CANCELED]: ['Account Manager', 'Tenant Admin'],
  [OrderStatus.PLACED]: [] // Initial state
};

export class OrderService {
  /**
   * transitionStatus
   * 
   * Driving Logic:
   * 1. Authorization: Checks if the user's role is allowed to trigger the target status.
   * 2. State Validation: Checks if the transition from current -> new is logically valid.
   * 3. Inventory Side Effects: Calls inventory decrement on 'Confirmed'.
   * 
   * @param tenantSchema - The tenant's isolated schema name.
   * @param orderId - UUID of the order.
   * @param newStatus - Target status from OrderStatus enum.
   * @param userRole - Role of the authenticated user.
   */
  static async transitionStatus(
    tenantSchema: string,
    orderId: string,
    newStatus: OrderStatus,
    userRole: string
  ) {
    return runInTenantContext(tenantSchema, async (client: any) => {
      // 1. Fetch current status
      const orderRes = await client.query('SELECT status FROM orders WHERE id = $1', [orderId]);
      if (orderRes.rowCount === 0) throw new Error('Order not found');
      
      const currentStatus = orderRes.rows[0].status as OrderStatus;

      // 2. Validate Transition Logic
      if (!VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
        throw new Error(`Invalid transition: ${currentStatus} -> ${newStatus}`);
      }

      // 3. Validate Role Permission
      if (!ROLE_PERMISSIONS[newStatus].includes(userRole)) {
        throw new Error(`Role ${userRole} is not authorized to move order to ${newStatus}`);
      }

      // 4. Handle Side Effects (Inventory)
      if (newStatus === OrderStatus.CONFIRMED) {
        // Logic: Hard decrement happens here (as per Engine Spec).
        await this.adjustInventoryForOrder(client, orderId, 'DECREMENT');
      } else if (newStatus === OrderStatus.CANCELED && currentStatus !== OrderStatus.PLACED) {
        // Logic: Revert inventory if order was already confirmed.
        await this.adjustInventoryForOrder(client, orderId, 'INCREMENT');
      }

      // 5. Commit Transition
      await client.query('UPDATE orders SET status = $1 WHERE id = $2', [newStatus, orderId]);
      
      return { orderId, oldStatus: currentStatus, newStatus };
    });
  }

  /**
   * createOrder
   * 
   * Driving Logic:
   * 1. Credit Validation: Checks if the total order value exceeds the client's credit limit.
   * 2. Stock Validation: Verifies that all requested quantities are available.
   * 3. Atomic Insertion: Creates both the order and order_items records in one transaction.
   * 
   * @param tenantSchema - Tenant's isolated schema name.
   * @param clientId - UUID of the client placing the order.
   * @param items - List of product IDs and quantities.
   */
  static async createOrder(
    tenantSchema: string,
    clientId: string,
    items: { productId: string, qty: number }[]
  ) {
    return runInTenantContext(tenantSchema, async (client: any) => {
      // 1. Calculate Total and Validate Stock
      let totalAmount = 0;
      const enrichedItems = [];

      for (const item of items) {
        const prodRes = await client.query(
          'SELECT name, price, stock_qty FROM products WHERE id = $1',
          [item.productId]
        );
        if (prodRes.rowCount === 0) throw new Error(`Product ${item.productId} not found`);
        
        const product = prodRes.rows[0];
        if (product.stock_qty < item.qty) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        const subtotal = Number(product.price) * item.qty;
        totalAmount += subtotal;
        enrichedItems.push({ ...item, price: product.price });
      }

      // 2. Validate Credit Limit (FIXED: Includes outstanding balance)
      const clientRes = await client.query(
        'SELECT company_name, credit_limit FROM clients WHERE id = $1',
        [clientId]
      );
      if (clientRes.rowCount === 0) throw new Error('Client not found');
      
      const customer = clientRes.rows[0];
      
      // Calculate outstanding balance from all unpaid orders
      // We assume all orders not Canceled count towards exposure until Paid.
      const balanceResult = await client.query(`
        SELECT COALESCE(SUM(total_amount), 0) as outstanding_balance
        FROM orders
        WHERE client_id = $1
          AND status NOT IN ('Canceled') 
      `, [clientId]);

      const outstandingBalance = parseFloat(balanceResult.rows[0].outstanding_balance);
      const newTotal = outstandingBalance + totalAmount;

      if (newTotal > Number(customer.credit_limit)) {
        throw new Error(
          `Total exposure ($${newTotal.toFixed(2)}) exceeds credit limit ($${customer.credit_limit}) ` +
          `for ${customer.company_name}. Outstanding: $${outstandingBalance.toFixed(2)}, ` +
          `This Order: $${totalAmount.toFixed(2)}`
        );
      }

      // 3. Create Order
      const orderInsertRes = await client.query(
        'INSERT INTO orders (client_id, total_amount, status) VALUES ($1, $2, $3) RETURNING id',
        [clientId, totalAmount, OrderStatus.PLACED]
      );
      const orderId = orderInsertRes.rows[0].id;

      // 4. Create Order Items
      for (const item of enrichedItems) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, qty, price_at_order) VALUES ($1, $2, $3, $4)',
          [orderId, item.productId, item.qty, item.price]
        );
      }

      return { orderId, totalAmount, status: OrderStatus.PLACED };
    });
  }

  /**
   * adjustInventoryForOrder
   * 
   * Driving Logic: Iterates through order items and updates product stock levels.
   * FIX: Uses FOR UPDATE to prevent race conditions.
   */
  private static async adjustInventoryForOrder(client: any, orderId: string, mode: 'INCREMENT' | 'DECREMENT') {
    const itemsRes = await client.query(
      `SELECT oi.product_id, oi.qty, p.stock_qty 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = $1 
       FOR UPDATE OF p`, 
      [orderId]
    );
    
    for (const item of itemsRes.rows) {
      const newStock = mode === 'DECREMENT' 
        ? item.stock_qty - item.qty 
        : item.stock_qty + item.qty;

      if (newStock < 0) {
          throw new Error(`Insufficient stock for product ID ${item.product_id}. Current: ${item.stock_qty}, Requested decrement: ${item.qty}`);
      }

      await client.query(
        'UPDATE products SET stock_qty = $1 WHERE id = $2',
        [newStock, item.product_id]
      );
    }
  }
}
