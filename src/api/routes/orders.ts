import { Router, Request, Response } from 'express';
import { tenantResolver } from '../../middleware/tenantResolver.js';
import { runInTenantContext } from '../../db.js';
import { OrderService, OrderStatus } from '../../services/OrderService.js';
import { z } from 'zod';

const router = Router();

// Validation Schemas
const CreateOrderSchema = z.object({
  clientId: z.string().uuid('Invalid client ID format'),
  items: z.array(z.object({
    productId: z.string().uuid('Invalid product ID format'),
    qty: z.number().int().positive('Quantity must be a positive integer')
  })).min(1, 'Order must contain at least one item')
});

const UpdateStatusSchema = z.object({
  newStatus: z.nativeEnum(OrderStatus),
  reason: z.string().optional()
});

const AssignDriverSchema = z.object({
  driverId: z.string().uuid('Invalid driver ID format')
});

const ListOrdersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(OrderStatus).optional()
});

/**
 * Get Orders List
 * Supports filtering by status and pagination
 */
router.get('/', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;

  if (!tenantSchema) {
    return res.status(400).json({ error: 'Tenant context missing' });
  }

  try {
    const { page, limit, status } = ListOrdersSchema.parse(req.query);
    const offset = (page - 1) * limit;

    const result = await runInTenantContext(tenantSchema, async (client: any) => {
      let query = `
        SELECT o.*, c.company_name as client_name 
        FROM orders o 
        LEFT JOIN clients c ON o.client_id = c.id
      `;
      const queryParams: any[] = [];
      const conditions: string[] = [];

      if (status) {
        conditions.push(`o.status = $${queryParams.length + 1}`);
        queryParams.push(status);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      // Count total before pagination
      const countQuery = `SELECT COUNT(*) as total FROM orders o ${conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''}`;
      const countRes = await client.query(countQuery, queryParams); // Reuse params for count
      const total = parseInt(countRes.rows[0].total);

      // Add pagination
      query += ` ORDER BY o.created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
      queryParams.push(limit, offset);

      const ordersRes = await client.query(query, queryParams);
      
      return {
        data: ordersRes.rows.map((order: any) => ({
            ...order,
            client_name: order.client_name || 'Unknown'
        })),
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
      };
    });

    res.json({ success: true, ...result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: error.issues });
    }
    console.error('Failed to fetch orders:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
});

/**
 * Get Single Order by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;
  const { id } = req.params;

  if (!tenantSchema) {
    return res.status(400).json({ error: 'Tenant context missing' });
  }

  try {
    const order = await runInTenantContext(tenantSchema, async (client: any) => {
      const orderResult = await client.query(
        'SELECT * FROM orders WHERE id = $1',
        [id]
      );

      if (orderResult.rows.length === 0) return null;

      const orderData = orderResult.rows[0];
      const itemsResult = await client.query(
        `SELECT oi.*, p.name as product_name
         FROM order_items oi
         LEFT JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`,
        [id]
      );

      return { ...orderData, items: itemsResult.rows };
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    console.error('Failed to fetch order:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch order' });
  }
});

/**
 * Create Order
 */
router.post('/', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;

  if (!tenantSchema) {
    return res.status(400).json({ error: 'Tenant context missing' });
  }

  try {
    const { clientId, items } = CreateOrderSchema.parse(req.body);
    const result = await OrderService.createOrder(tenantSchema, clientId, items);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: error.issues });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * Update Order Status
 */
router.patch('/:id/status', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;
  const { id } = req.params;
  const userRole = req.headers['x-user-role'] as string;

  if (!tenantSchema) return res.status(400).json({ error: 'Tenant context missing' });
  if (!userRole) return res.status(401).json({ error: 'User role required' });
  if (!id) return res.status(400).json({ error: 'Order ID is required' });

  try {
    const { newStatus } = UpdateStatusSchema.parse(req.body);
    const result = await OrderService.transitionStatus(
      tenantSchema,
      id as string,
      newStatus,
      userRole
    );
    res.json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: error.issues });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * Assign Driver to Order
 */
router.post('/:id/assign', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;
  const { id } = req.params;
  const userRole = req.headers['x-user-role'] as string;

  if (!tenantSchema) return res.status(400).json({ error: 'Tenant context missing' });
  
  if (userRole !== 'Tenant Admin' && userRole !== 'Warehouse Controller') {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }

  try {
    const { driverId } = AssignDriverSchema.parse(req.body);

    await runInTenantContext(tenantSchema, async (client: any) => {
      const orderResult = await client.query('SELECT status FROM orders WHERE id = $1', [id]);
      if (orderResult.rows.length === 0) throw new Error('Order not found');

      const status = orderResult.rows[0].status;
      if (status !== OrderStatus.PROCESSING && status !== OrderStatus.DISPATCHED) {
        throw new Error('Order must be in Processing or Dispatched status to assign driver');
      }

      await client.query('UPDATE orders SET driver_id = $1 WHERE id = $2', [driverId, id]);
    });

    res.json({ success: true, message: 'Driver assigned successfully' });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: error.issues });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
