import { Router, Request, Response } from 'express';
import { runInTenantContext } from '../../db.js';
import { tenantResolver } from '../../middleware/tenantResolver.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-do-not-use-in-prod';

// Zod Schema for Login
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

/**
 * Login Endpoint
 * Validates credentials against the TENANT's user table and returns JWT.
 */
router.post('/login', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;

  if (!tenantSchema) {
    return res.status(400).json({ error: 'Tenant context missing. Login must be performed on a tenant subdomain.' });
  }

  try {
    // 1. Input Validation
    const { email, password } = LoginSchema.parse(req.body);

    // 2. Authenticate against Tenant DB
    const authResult = await runInTenantContext(tenantSchema, async (client: any) => {
        // Fetch user with role
        const userRes = await client.query(
            `SELECT u.id, u.email, u.password_hash, r.name as role_name 
             FROM users u
             JOIN roles r ON u.role_id = r.id
             WHERE u.email = $1`,
            [email]
        );

        if (userRes.rowCount === 0) return null;

        const user = userRes.rows[0];
        
        // Check Password
        // Note: For existing seeds/mocks that might not be hashed, we might need a fallback or ensure seeds are hashed.
        // For security, we assume they ARE hashed. If not, this will fail (good).
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return null;

        return {
            id: user.id,
            email: user.email,
            role: user.role_name
        };
    });

    if (!authResult) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    // 3. Generate Token
    const token = jwt.sign(
      {
        userId: authResult.id,
        email: authResult.email,
        role: authResult.role,
        tenantSchema: tenantSchema, // Important: Embed tenant scope in token
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
      },
      JWT_SECRET
    );

    res.json({
      success: true,
      data: {
        user: authResult,
        token,
      },
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: error.issues });
    }
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * Verify Token Endpoint
 */
router.get('/verify', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ success: true, data: decoded });
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
});

export default router;