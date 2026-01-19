import { Router, Request, Response } from 'express';
import { tenantResolver } from '../../middleware/tenantResolver';
import { runInTenantContext } from '../../db';
const router = Router();
/**
 * Get Notifications for User
 */
router.get('/', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const userId = req.headers['x-user-id'];
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        const notifications = await runInTenantContext(tenantSchema, async (client) => {
            const result = await client.query(`SELECT * FROM notifications
         WHERE user_id = $1 OR user_id IS NULL
         ORDER BY created_at DESC
         LIMIT 50`, [userId || 'system']);
            return result.rows;
        });
        res.json({ success: true, data: notifications });
    }
    catch (error) {
        console.error('Failed to fetch notifications:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
    }
});
/**
 * Mark notification as read
 */
router.patch('/:id/read', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    const { id } = req.params;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing' });
    }
    try {
        await runInTenantContext(tenantSchema, async (client) => {
            await client.query('UPDATE notifications SET is_read = true WHERE id = $1', [id]);
        });
        res.json({ success: true, message: 'Notification marked as read' });
    }
    catch (error) {
        console.error('Failed to mark notification as read:', error);
        res.status(500).json({ success: false, error: 'Failed to update notification' });
    }
});
export default router;
//# sourceMappingURL=notifications.js.map