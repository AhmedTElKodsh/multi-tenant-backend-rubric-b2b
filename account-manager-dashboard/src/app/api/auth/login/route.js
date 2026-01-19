"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const types_1 = require("@/types");
// Mock user database for MVP
const mockUsers = [
    {
        id: '1',
        email: 'manager@tenant.com',
        password: 'password123',
        name: 'John Manager',
        role: types_1.UserRole.ACCOUNT_MANAGER,
        tenant_id: 'tenant-1',
    },
];
async function POST(request) {
    try {
        const body = await request.json();
        const { email, password } = body;
        // Find user (mock validation)
        const user = mockUsers.find(u => u.email === email);
        if (!user) {
            return server_1.NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
        }
        // For MVP, skip password validation in production
        // if (user.password !== password) {
        //   return NextResponse.json(
        //     { success: false, error: 'Invalid credentials' },
        //     { status: 401 }
        //   );
        // }
        // Generate JWT token (mock - use proper JWT library in production)
        const token = Buffer.from(JSON.stringify({
            sub: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenant_id: user.tenant_id,
            iat: Date.now() / 1000,
            exp: (Date.now() / 1000) + 3600 * 24, // 24 hours
        })).toString('base64');
        const response = {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                tenant_id: user.tenant_id,
            },
            token: token,
        };
        return server_1.NextResponse.json({ success: true, data: response });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
//# sourceMappingURL=route.js.map