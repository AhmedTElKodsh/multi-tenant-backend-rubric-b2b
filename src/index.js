import express from 'express';
import { tenantResolver } from './middleware/tenantResolver.js';
import { runInTenantContext } from './db.ts';
// Import route modules
import ordersRouter from './api/routes/orders.js';
import clientsRouter from './api/routes/clients.js';
import authRouter from './api/routes/auth.js';
import notificationsRouter from './api/routes/notifications.js';
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());
/**
 * Global Tenant Resolver Middleware
 * Extracts subdomain and attaches tenantSchema to req.
 */
app.use(tenantResolver);
/**
 * Mount API Routes
 */
app.use('/api/auth', authRouter);
app.use('/orders', ordersRouter);
app.use('/clients', clientsRouter);
app.use('/notifications', notificationsRouter);
/**
 * Test Route: Get Products
 *
 * Driving Logic:
 * This route demonstrates "Switch-Execute-Reset" pattern.
 * It uses tenantSchema attached by middleware to query isolated database.
 */
app.get('/products', async (req, res) => {
    const tenantSchema = req.tenantSchema;
    if (!tenantSchema) {
        return res.status(400).json({ error: 'Tenant context missing. Please access via a subdomain.' });
    }
    try {
        const products = await runInTenantContext(tenantSchema, async (client) => {
            const result = await client.query('SELECT * FROM products');
            return result.rows;
        });
        res.json({
            success: true,
            tenant: tenantSchema,
            data: products
        });
    }
    catch (error) {
        console.error('Failed to fetch products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});
/**
 * Health Check
 */
app.get('/health', (req, res) => {
    res.json({ status: 'UP', timestamp: new Date().toISOString() });
});
app.listen(port, () => {
    console.log(`B2B SaaS Engine running on port ${port}`);
});
//# sourceMappingURL=index.js.map