import { Router, Request, Response } from 'express';
import { tenantResolver } from '../../middleware/tenantResolver';
import { runInTenantContext } from '../../db';
import { OrderService } from '../../services/OrderService';
const router = Router();
/**
 * Get Orders List
 * Supports filtering by status (e.g., ?status=Placed)
 */
router.get('/', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const status = req.query.status;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const orders = await runInTenantContext(tenantSchema, async (client) => {
            let query = 'SELECT * FROM orders ORDER BY created_at DESC';
            const queryParams = [];
            if (status) {
                query += ' WHERE status = $1';
                queryParams.push(status);
            }
            const result = await client.query(query, queryParams);
            return result.rows.map((order) => ({
                ...order,
                client_name: order.client_name || 'Unknown',
            }));
        });
        res.json({ success: true, data: orders });
    }
    catch (error) {
        console.error('Failed to fetch orders:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch orders' });
    }
});
/**
 * Get Single Order by ID
 */
router.get('/:id', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { id } = req.params;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const order = await runInTenantContext(tenantSchema, async (client) => {
            // Get order with items
            const orderResult = await client.query('SELECT * FROM orders WHERE id = $1', [id]);
            if (orderResult.rows.length === 0) {
                return null;
            }
            const orderData = orderResult.rows[0];
            // Get order items
            const itemsResult = await client.query(`SELECT oi.*, p.name as product_name
         FROM order_items oi
         LEFT JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`, [id]);
            return {
                ...orderData,
                items: itemsResult.rows,
            };
        });
        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }
        res.json({ success: true, data: order });
    }
    catch (error) {
        console.error('Failed to fetch order:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch order' });
    }
});
/**
 * Create Order
 */
router.post('/', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { clientId, items } = req.body;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const result = await OrderService.createOrder(tenantSchema, clientId, items);
        res.status(201).json({ success: true, data: result });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});
/**
 * Update Order Status
 */
router.patch('/:id/status', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { id } = req.params;
    const { newStatus, reason } = req.body;
    const userRole = req.headers['x-user-role'];
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    if (!userRole) {
        return res.status(401).json({ error: 'User role required' });
    }
    try {
        const result = await OrderService.transitionStatus(tenantSchema, id, newStatus, userRole);
        res.json({ success: true, data: result });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});
/**
 * Assign Driver to Order
 */
router.post('/:id/assign', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { id } = req.params;
    const { driverId } = req.body;
    const userRole = req.headers['x-user-role'];
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    if (userRole !== 'Tenant Admin' && userRole !== 'Warehouse Controller') {
        return res.status(403).json({ error: 'Insufficient permissions' });
    }
    try {
        await runInTenantContext(tenantSchema, async (client) => {
            const orderResult = await client.query('SELECT status FROM orders WHERE id = $1', [id]);
            if (orderResult.rows.length === 0) {
                throw new Error('Order not found');
            }
            const orderStatus = orderResult.rows[0].status;
            if (orderStatus !== 'Processing' && orderStatus !== 'Dispatched') {
                throw new Error('Order must be in Processing or Dispatched status to assign driver');
            }
            await client.query('UPDATE orders SET driver_id = $1 WHERE id = $2', [driverId, id]);
        });
        res.json({ success: true, message: 'Driver assigned successfully' });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});
export default router;
//# sourceMappingURL=orders.js.map