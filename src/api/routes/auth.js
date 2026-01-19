import { Router, Request, Response } from 'express';
import { runInTenantContext } from '../../db';
import { tenantResolver } from '../../middleware/tenantResolver';
const router = Router();
// Mock users for authentication (in production, this would query database)
const MOCK_USERS = [
    {
        email: 'manager@tenant.com',
        password: 'password123',
        id: 'user-1',
        name: 'John Manager',
        role: 'Account Manager',
        tenant_id: 'tenant-1',
    },
];
/**
 * Login Endpoint
 * Validates credentials and returns JWT token
 */
router.post('/', async (req, res) => {
    const { email, password } = req.body;
    try {
        // Validate credentials
        const user = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password',
            });
        }
        // Create simple JWT token (base64 encoded for MVP)
        const token = Buffer.from(JSON.stringify({
            userId: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenant_id,
            exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        })).toString('base64');
        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    tenant_id: user.tenant_id,
                },
                token,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});
/**
 * Verify Token Endpoint (optional)
 */
router.get('/verify', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'No token provided' });
    }
    const token = authHeader.substring(7);
    try {
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
        if (decoded.exp < Date.now()) {
            return res.status(401).json({ success: false, error: 'Token expired' });
        }
        res.json({ success: true, data: decoded });
    }
    catch (error) {
        res.status(401).json({ success: false, error: 'Invalid token' });
    }
});
export default router;
//# sourceMappingURL=auth.js.map