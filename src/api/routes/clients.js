import { Router, Request, Response } from 'express';
import { tenantResolver } from '../../middleware/tenantResolver';
import { runInTenantContext } from '../../db';
const router = Router();
/**
 * Get All Clients
 */
router.get('/', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const clients = await runInTenantContext(tenantSchema, async (client) => {
            const result = await client.query('SELECT * FROM clients ORDER BY company_name');
            return result.rows;
        });
        res.json({ success: true, data: clients });
    }
    catch (error) {
        console.error('Failed to fetch clients:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch clients' });
    }
});
/**
 * Get Client Summary by ID
 * Includes order statistics and recent orders
 */
router.get('/:id', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { id } = req.params;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const summary = await runInTenantContext(tenantSchema, async (client) => {
            // Get client info
            const clientResult = await client.query('SELECT * FROM clients WHERE id = $1', [id]);
            if (clientResult.rows.length === 0) {
                return null;
            }
            const clientData = clientResult.rows[0];
            // Get order counts
            const totalResult = await client.query('SELECT COUNT(*) as count FROM orders WHERE client_id = $1', [id]);
            const pendingResult = await client.query('SELECT COUNT(*) as count FROM orders WHERE client_id = $1 AND status = $2', [id, 'Placed']);
            const spentResult = await client.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE client_id = $1 AND status IN ($2, $3, $4, $5)', [id, 'Confirmed', 'Processing', 'Dispatched', 'Delivered']);
            // Get recent orders (last 5)
            const recentResult = await client.query(`SELECT o.*, c.company_name as client_name
         FROM orders o
         JOIN clients c ON o.client_id = c.id
         WHERE o.client_id = $1
         ORDER BY o.created_at DESC
         LIMIT 5`, [id]);
            return {
                client: clientData,
                total_orders: parseInt(totalResult.rows[0].count),
                pending_orders: parseInt(pendingResult.rows[0].count),
                total_spent: parseFloat(spentResult.rows[0].total),
                recent_orders: recentResult.rows.map((order) => ({
                    ...order,
                    client_name: order.client_name,
                })),
            };
        });
        if (!summary) {
            return res.status(404).json({ success: false, error: 'Client not found' });
        }
        res.json({ success: true, data: summary });
    }
    catch (error) {
        console.error('Failed to fetch client summary:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch client summary' });
    }
});
export default router;
//# sourceMappingURL=clients.js.map