# Backend Architecture Review - Critical Issues & Findings
**Review Date:** January 19, 2026
**Reviewer:** BMAD Master
**Project:** Multi-Tenant B2B Ecommerce Backend
**Status:** ⚠️ NOT READY FOR PRODUCTION

---

## 📊 EXECUTIVE SUMMARY

This document details all errors, vulnerabilities, and issues found during a comprehensive review of the multi-tenant backend architecture. The codebase demonstrates excellent architectural foundations but contains **critical security vulnerabilities** and **business logic gaps** that must be addressed before production deployment.

**Overall Score:** 68/100
- Architecture: 9/10
- Security: 3/10 (Critical Issues)
- Business Logic: 6/10
- Code Quality: 9/10
- Production Readiness: ❌ NO

---

## 🚨 CRITICAL VULNERABILITIES (Must Fix Before Production)

### 1. SQL INJECTION VULNERABILITY - SET LOCAL search_path

**Severity:** CRITICAL
**Location:** `src/db.ts` line 39
**Impact:** Complete database compromise, data theft, schema corruption

**Vulnerable Code:**
```typescript
// Line 39 in src/db.ts
await client.query(`SET LOCAL search_path TO "${schemaName}", public`);
```

**Attack Vector:**
```typescript
// If attacker can manipulate schemaName parameter through:
// 1. Compromised request handler
// 2. Direct API bypass
// 3. Middleware exploitation

const maliciousSchemaName = 'public"; DROP TABLE orders; --';
await client.query(`SET LOCAL search_path TO "${maliciousSchemaName}", public`);
// Results in: SET LOCAL search_path TO "public"; DROP TABLE orders; --", public
```

**Exploitation Scenarios:**
1. Drop tenant tables
2. Read data from other schemas
3. Execute arbitrary SQL commands
4. Bypass tenant isolation

**Root Cause:**
- Template literal interpolation without sanitization
- Direct string concatenation into SQL query
- SchemaName not validated against allowlist

**Mitigation:**
```typescript
// Option 1: Use PostgreSQL's built-in identifier escaping
import { escapeIdentifier } from 'pg';
const sanitizedSchema = escapeIdentifier(schemaName);
await client.query(`SET LOCAL search_path TO ${sanitizedSchema}, public`);

// Option 2: Validate against allowlist
const ALLOWED_SCHEMAS = new Set();
async function getTenantSchema(subdomain: string) {
  const result = await query(
    'SELECT schema_name FROM public.tenants WHERE subdomain = $1',
    [subdomain]
  );
  if (result.rowCount === 0) throw new Error('Invalid tenant');
  return result.rows[0].schema_name;
}

// Option 3: Use parameterized query (if supported by PostgreSQL)
await client.query('SET LOCAL search_path TO $1, public', [schemaName]);
```

**Timeline:** IMMEDIATE (Fix before any deployment)

---

### 2. MISSING OUTSTANDING BALANCE CALCULATION

**Severity:** CRITICAL (Financial Impact)
**Location:** `src/services/OrderService.ts` lines 135-146
**Impact:** Overselling, financial loss, credit limit bypass

**Vulnerable Code:**
```typescript
// Lines 135-146 in OrderService.ts
const clientRes = await client.query(
  'SELECT company_name, credit_limit FROM clients WHERE id = $1',
  [clientId]
);
if (clientRes.rowCount === 0) throw new Error('Client not found');

const customer = clientRes.rows[0];
// Note: In real app, we would sum all unpaid orders too.
if (totalAmount > Number(customer.credit_limit)) {
  throw new Error(`Order total (${totalAmount}) exceeds credit limit (${customer.credit_limit})`);
}
```

**Business Logic Error:**
The code only checks the current order total against the credit limit, but does NOT include existing unpaid orders. This allows clients to exceed their credit limit by placing multiple orders before any are confirmed.

**Example Scenario:**
```
Client Credit Limit: $10,000
- Order 1 (Placed): $4,000 ✅ Approved (total: $4,000 < $10,000)
- Order 2 (Placed): $4,000 ✅ Approved (total: $4,000 < $10,000)
- Order 3 (Placed): $4,000 ✅ Approved (total: $4,000 < $10,000)

Total Exposure: $12,000 (Exceeds limit by $2,000!)
```

**Fix Required:**
```typescript
// Calculate outstanding balance from all unpaid orders
const balanceResult = await client.query(`
  SELECT COALESCE(SUM(total_amount), 0) as outstanding_balance
  FROM orders
  WHERE client_id = $1
    AND status NOT IN ('Delivered', 'Canceled', 'Rejected')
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
```

**Timeline:** IMMEDIATE (Financial risk)

---

### 3. INSECURE AUTHENTICATION IMPLEMENTATION

**Severity:** HIGH
**Location:** `src/api/routes/auth.ts`
**Impact:** Account compromise, session hijacking, unauthorized access

**Issues Found:**

#### 3.1 Base64 Encoding is NOT Encryption
```typescript
// Lines 40-46 in auth.ts
const token = Buffer.from(JSON.stringify({
  userId: user.id,
  email: user.email,
  role: user.role,
  tenantId: user.tenant_id,
  exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
})).toString('base64');
```

**Problems:**
- Base64 is encoding, NOT encryption
- Anyone can decode the token
- No signature verification
- No protection against tampering

**Attack Vector:**
```javascript
// Attacker can decode and modify token
const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
decoded.role = 'Tenant Admin';  // Elevate privileges
decoded.tenantId = 'tenant_other';  // Access other tenant
const maliciousToken = Buffer.from(JSON.stringify(decoded)).toString('base64');
```

#### 3.2 Mock Authentication in Production Code
```typescript
// Lines 8-17 in auth.ts
const MOCK_USERS = [
  {
    email: 'manager@tenant.com',
    password: 'password123',  // Plaintext password!
    id: 'user-1',
    name: 'John Manager',
    role: 'Account Manager',
    tenant_id: 'tenant-1',
  },
];
```

**Problems:**
- Hardcoded credentials
- Plaintext passwords
- No password hashing
- No database authentication

#### 3.3 No JWT Implementation
The code mentions "JWT token" in comments but uses base64 encoding instead.

**Fix Required:**
```typescript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// Hash passwords
const hashedPassword = await bcrypt.hash(password, 10);

// Generate real JWT
const token = jwt.sign(
  {
    userId: user.id,
    email: user.email,
    role: user.role,
    tenantId: user.tenant_id
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Verify JWT
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

**Timeline:** HIGH (Must fix before production)

---

### 4. NO INPUT VALIDATION

**Severity:** HIGH
**Location:** All API routes
**Impact:** Data corruption, crashes, injection attacks

**Issues Found:**

#### 4.1 No Schema Validation for Request Bodies
```typescript
// Example from orders.ts:98-111
router.post('/', async (req: Request, res: Response) => {
  const tenantSchema = (req as any).tenantSchema;
  const { clientId, items } = req.body;  // No validation!

  try {
    const result = await OrderService.createOrder(tenantSchema, clientId, items);
    // ...
  }
});
```

**Attack Vectors:**
```json
// Malicious payloads that will pass through:
{
  "clientId": "not-a-uuid",  // Invalid UUID
  "items": [
    {
      "productId": null,  // Null product
      "qty": -10,  // Negative quantity
      "extraField": "malicious data"  // No schema enforcement
    }
  ]
}
```

#### 4.2 No Type Safety at Runtime
TypeScript types are compile-time only. Runtime requests can have any data.

**Fix Required:**
```typescript
import { z } from 'zod';

// Define validation schemas
const CreateOrderSchema = z.object({
  clientId: z.string().uuid('Invalid client ID format'),
  items: z.array(
    z.object({
      productId: z.string().uuid('Invalid product ID format'),
      qty: z.number()
        .int('Quantity must be integer')
        .positive('Quantity must be positive')
        .max(1000, 'Quantity cannot exceed 1000')
    })
  ).min(1, 'At least one item required')
});

// Use in routes
router.post('/', async (req: Request, res: Response) => {
  try {
    const validated = CreateOrderSchema.parse(req.body);
    const result = await OrderService.createOrder(
      req.tenantSchema,
      validated.clientId,
      validated.items
    );
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: error.errors
      });
    }
    // ... other error handling
  }
});
```

**Timeline:** HIGH (Data integrity risk)

---

### 5. MISSING INVENTORY RACE CONDITION PROTECTION

**Severity:** MEDIUM-HIGH
**Location:** `src/services/OrderService.ts` lines 81-87
**Impact:** Overselling, inventory inconsistencies

**Vulnerable Code:**
```typescript
// Lines 81-87 in OrderService.ts
if (newStatus === OrderStatus.CONFIRMED) {
  await this.adjustInventoryForOrder(client, orderId, 'DECREMENT');
}
// ...

private static async adjustInventoryForOrder(client: any, orderId: string, mode: 'INCREMENT' | 'DECREMENT') {
  const itemsRes = await client.query('SELECT product_id, qty FROM order_items WHERE order_id = $1', [orderId]);

  for (const item of itemsRes.rows) {
    const adjustment = mode === 'DECREMENT' ? -item.qty : item.qty;
    await client.query(
      'UPDATE products SET stock_qty = stock_qty + $1 WHERE id = $2',
      [adjustment, item.product_id]
    );
  }
}
```

**Race Condition Scenario:**
```
Time  | AM1 (Order A)          | AM2 (Order B)          | Stock
------|-------------------------|-------------------------|-------
T1    | Read stock: 10          |                         | 10
T2    | Confirm (stock: 10)     |                         | 10
T3    |                         | Read stock: 10          | 10
T4    |                         | Confirm (stock: 10)     | 10
T5    | Decrement by 5          |                         | 10 (wrong!)
T6    |                         | Decrement by 5           | 5 (wrong!)

Result: Both orders confirmed, but only one decrement happened. Stock shows 5, should be 0.
```

**Fix Required:**
```typescript
private static async adjustInventoryForOrder(client: any, orderId: string, mode: 'INCREMENT' | 'DECREMENT') {
  const itemsRes = await client.query(
    'SELECT product_id, qty, stock_qty FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1 FOR UPDATE',
    [orderId]
  );

  for (const item of itemsRes.rows) {
    const newStock = mode === 'DECREMENT'
      ? item.stock_qty - item.qty
      : item.stock_qty + item.qty;

    if (newStock < 0) {
      throw new Error(
        `Insufficient stock for product. Current: ${item.stock_qty}, Requested: ${item.qty}`
      );
    }

    await client.query(
      'UPDATE products SET stock_qty = $1 WHERE id = $2',
      [newStock, item.product_id]
    );
  }
}
```

**Key Changes:**
1. Added `FOR UPDATE` to lock product rows
2. Fetch current stock with join
3. Check stock before decrement
4. Calculate new stock value explicitly

**Timeline:** MEDIUM (Operational risk)

---

## ⚠️ MEDIUM PRIORITY ISSUES

### 6. IN-MEMORY CACHE IN MULTI-SERVER DEPLOYMENT

**Severity:** MEDIUM
**Location:** `src/middleware/tenantResolver.ts` line 18
**Impact:** Inconsistent routing, cache synchronization issues

**Issue:**
```typescript
// Line 18 in tenantResolver.ts
const tenantCache: Record<string, TenantConfig> = {};
```

**Problem:**
This in-memory cache works for single-server deployments but fails in:
- Multi-server deployments (load balancer)
- Containerized environments (Kubernetes pods)
- Serverless environments (AWS Lambda, Cloud Functions)

**Scenario:**
```
Request 1 → Server A → Cache miss → DB query → Cache tenant1
Request 2 → Server B → Cache miss → DB query → Cache tenant1 (duplicate!)
Request 3 → Server A → Cache hit ✅
Request 4 → Server B → Cache hit ✅
Request 5 → Server C → Cache miss → DB query → Cache tenant1 (triplicate!)
```

**Impact:**
- Increased database load (redundant queries)
- Inconsistent cache invalidation
- Memory waste across servers
- No shared state

**Fix Required:**
```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL, {
  retryStrategy: (times) => Math.min(times * 50, 2000),
  maxRetriesPerRequest: 3
});

// Cache lookup
let tenant = await redis.get(`tenant:${subdomain}`);
if (tenant) {
  return JSON.parse(tenant);
}

// Cache storage (with TTL)
await redis.setex(
  `tenant:${subdomain}`,
  3600,  // 1 hour TTL
  JSON.stringify(tenant)
);
```

**Timeline:** MEDIUM (Before scaling)

---

### 7. FRAGILE SCHEMA NAME GENERATION

**Severity:** MEDIUM
**Location:** `src/services/ProvisioningService.ts` line 21
**Impact:** Schema name conflicts, provisioning failures

**Vulnerable Code:**
```typescript
// Line 21 in ProvisioningService.ts
const schemaName = `tenant_${dto.subdomain.replace(/[^a-z0-9]/g, '_')}`;
```

**Problems:**

#### 7.1 Collisions with Different Subdomains
```typescript
"test-1.com"  → "tenant_test_1"
"test1.com"    → "tenant_test_1"  // COLLISION!
```

#### 7.2 No Length Limit
PostgreSQL has a 63-character limit for identifiers. Long subdomains will fail:
```typescript
"verylongsubdomainnamethatexceedspostgreslimitof63characters.example.com"
→ "tenant_verylongsubdomainnamethatexceedspostgreslimitof63characters_example_com"
→ 75 characters (EXCEEDS LIMIT!)
```

#### 7.3 No Uniqueness Validation
The code checks subdomain uniqueness but not schema name uniqueness:
```typescript
// Lines 27-31 in ProvisioningService.ts
const checkRes = await client.query(
  'SELECT id FROM public.tenants WHERE subdomain = $1',
  [dto.subdomain]
);
```

This only prevents duplicate subdomains, but schema name collisions can still occur.

**Fix Required:**
```typescript
static generateSchemaName(subdomain: string, existingSchemas: string[]): string {
  // Step 1: Normalize subdomain
  const normalized = subdomain.toLowerCase().replace(/[^a-z0-9]/g, '_');

  // Step 2: Check length
  const prefix = 'tenant_';
  const maxNameLength = 63 - prefix.length;

  let baseName = normalized.substring(0, maxNameLength);
  let schemaName = `${prefix}${baseName}`;

  // Step 3: Handle collisions
  let counter = 1;
  while (existingSchemas.includes(schemaName)) {
    const suffix = `_${counter}`;
    const baseWithSuffix = baseName.substring(0, maxNameLength - suffix.length);
    schemaName = `${prefix}${baseWithSuffix}${suffix}`;
    counter++;
  }

  return schemaName;
}

// Usage
static async createTenant(dto: CreateTenantDTO) {
  const client = await getClient();

  try {
    await client.query('BEGIN');

    // Get existing schemas
    const schemasRes = await client.query(
      "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'tenant_%'"
    );
    const existingSchemas = schemasRes.rows.map(r => r.schema_name);

    // Generate unique schema name
    const schemaName = this.generateSchemaName(dto.subdomain, existingSchemas);

    // ... rest of provisioning
  }
}
```

**Timeline:** MEDIUM (Edge case risk)

---

### 8. MISSING QUERY PAGINATION

**Severity:** MEDIUM
**Location:** `src/api/routes/orders.ts` lines 12-42
**Impact:** Performance degradation, memory exhaustion, API timeouts

**Vulnerable Code:**
```typescript
// Lines 21-30 in orders.ts
const orders = await runInTenantContext(tenantSchema, async (client: any) => {
  let query = 'SELECT * FROM orders ORDER BY created_at DESC';
  const queryParams: any[] = [];

  if (status) {
    query += ' WHERE status = $1';
    queryParams.push(status);
  }

  const result = await client.query(query, queryParams);
  return result.rows.map((order: any) => ({
    ...order,
    client_name: order.client_name || 'Unknown',
  }));
});
```

**Problems:**

#### 8.1 Unbounded Result Set
- Returns ALL orders for a tenant
- With 10,000 orders → 10,000 rows transferred
- With 100,000 orders → API timeout, memory exhaustion

#### 8.2 No Limit Protection
No maximum limit on results. An attacker can:
- Request all orders repeatedly
- Cause server memory exhaustion
- Denial of service

#### 8.3 Inefficient Queries
`SELECT *` retrieves all columns, including potentially large JSONB fields.

**Fix Required:**
```typescript
// Add pagination schema
const ListOrdersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().optional()
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const validated = ListOrdersSchema.parse(req.query);
    const { page, limit, status } = validated;
    const offset = (page - 1) * limit;

    const orders = await runInTenantContext(tenantSchema, async (client: any) => {
      let query = `
        SELECT
          o.id,
          o.client_id,
          o.status,
          o.total_amount,
          o.created_at,
          c.company_name as client_name
        FROM orders o
        JOIN clients c ON o.client_id = c.id
      `;
      const queryParams: any[] = [];
      let conditions: string[] = [];

      if (status) {
        conditions.push('o.status = $1');
        queryParams.push(status);
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
      }

      query += ' ORDER BY o.created_at DESC LIMIT $2 OFFSET $3';
      queryParams.push(limit, offset);

      const result = await client.query(query, queryParams);

      // Get total count for pagination metadata
      const countQuery = `
        SELECT COUNT(*) as total
        FROM orders o
        ${conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''}
      `;
      const countResult = await client.query(
        countQuery,
        conditions.length > 0 ? [queryParams[0]] : []
      );
      const total = parseInt(countResult.rows[0].total);

      return {
        data: result.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    });

    res.json({ success: true, data: orders });
  } catch (error) {
    // ... error handling
  }
});
```

**Timeline:** MEDIUM (Performance risk)

---

### 9. NO RATE LIMITING

**Severity:** MEDIUM
**Location:** `src/index.ts` and all routes
**Impact:** DoS attacks, API abuse, resource exhaustion

**Issue:**
No rate limiting implemented on any routes. This leaves the API vulnerable to:
- Brute force attacks on authentication
- DoS attacks through repeated requests
- Automated scraping abuse

**Attack Scenario:**
```bash
# Attack script
for i in {1..10000}; do
  curl -X POST http://api.example.com/orders \
    -H "Content-Type: application/json" \
    -d '{"clientId":"xxx","items":[...]}'
done
```

**Impact:**
- Database connection pool exhaustion
- Server memory exhaustion
- Legitimate users affected
- Increased cloud costs

**Fix Required:**
```typescript
import rateLimit from 'express-rate-limit';

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,  // 100 requests per window
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health';
  }
});

// Stricter limiter for authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,  // 5 login attempts per 15 minutes
  message: 'Too many login attempts, please try again later.',
  skipSuccessfulRequests: true
});

// Apply to routes
app.use('/api/', generalLimiter);
app.use('/api/auth/login', authLimiter);

// Additional: Tenant-specific rate limiting
const tenantLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 1000,  // 1000 requests per tenant per minute
  keyGenerator: (req) => {
    const tenantSchema = (req as any).tenantSchema;
    return tenantSchema ? `tenant:${tenantSchema}` : req.ip;
  }
});
app.use('/orders/', tenantLimiter);
```

**Timeline:** MEDIUM (Security risk)

---

### 10. WEAK ERROR HANDLING

**Severity:** MEDIUM
**Location:** All API routes
**Impact:** Information leakage, poor UX, debugging difficulties

**Issues Found:**

#### 10.1 Generic Error Messages
```typescript
// Example from orders.ts:38-41
catch (error) {
  console.error('Failed to fetch orders:', error);
  res.status(500).json({ success: false, error: 'Failed to fetch orders' });
}
```

**Problems:**
- All errors return same message
- Users can't understand what went wrong
- No differentiation between different error types

#### 10.2 Stack Trace Exposure in Development
```typescript
console.error('Failed to fetch orders:', error);
```

**Problems:**
- Stack traces logged to console
- May leak to logging services
- Contains internal implementation details

#### 10.3 No Structured Logging
```typescript
console.error(`Error resolving tenant for subdomain [${subdomain}]:`, error);
```

**Problems:**
- No structured logging (JSON)
- Difficult to parse and analyze
- No correlation IDs for request tracking

**Fix Required:**
```typescript
import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';

const logger = pino({
  name: 'b2b-backend',
  level: process.env.LOG_LEVEL || 'info',
  serializers: {
    err: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  const requestId = req.id || uuidv4();
  const tenantSchema = (req as any).tenantSchema;

  logger.error({
    requestId,
    tenant: tenantSchema,
    path: req.path,
    method: req.method,
    error: {
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      code: err.code
    }
  }, 'Request failed');

  // User-friendly error messages
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: err.message,
      details: err.details
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  if (err.name === 'NotFoundError') {
    return res.status(404).json({
      success: false,
      error: 'Resource not found'
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Internal server error',
    requestId
  });
});
```

**Timeline:** MEDIUM (Operational risk)

---

## 🔍 LOW PRIORITY ISSUES

### 11. MISSING DATABASE MIGRATION VERSIONING

**Severity:** LOW
**Location:** `database/migrations/` directory
**Impact:** Migration conflicts, deployment issues

**Issue:**
Migration files exist but there's no:
- Migration version tracking
- Rollback mechanism
- Applied migrations table
- Migration ordering

**Files Found:**
```
database/migrations/
├── 01_init_public_schema.sql
└── 02_init_tenant_template.sql
```

**Problem:**
If you need to add a new table or modify existing schema, how will you:
1. Track which tenants have been migrated?
2. Rollback if migration fails?
3. Handle migrations for existing tenants vs new tenants?

**Fix Required:**
```sql
-- Create migrations tracking table
CREATE TABLE IF NOT EXISTS public.migrations (
    id SERIAL PRIMARY KEY,
    version VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT
);

CREATE INDEX IF NOT EXISTS idx_migrations_version ON public.migrations(version);
```

```typescript
// Migration runner
class MigrationRunner {
  async run(migrationFile: string) {
    const version = path.basename(migrationFile, '.sql');

    // Check if already applied
    const check = await query(
      'SELECT 1 FROM public.migrations WHERE version = $1',
      [version]
    );

    if (check.rowCount > 0) {
      logger.info(`Migration ${version} already applied, skipping`);
      return;
    }

    // Read migration
    const sql = fs.readFileSync(migrationFile, 'utf8');

    // Apply to public schema
    await query(sql);

    // Get all tenant schemas
    const tenants = await query(
      'SELECT schema_name FROM public.tenants WHERE is_active = true'
    );

    // Apply to all tenant schemas
    for (const tenant of tenants.rows) {
      const adaptedSQL = sql.replace(/public/g, `"${tenant.schema_name}"`);
      await query(adaptedSQL);
    }

    // Record migration
    await query(
      'INSERT INTO public.migrations (version, description) VALUES ($1, $2)',
      [version, 'Applied migration']
    );

    logger.info(`Migration ${version} applied successfully`);
  }
}
```

**Timeline:** LOW (Before major schema changes)

---

### 12. MISSING HEALTH CHECK ENDPOINT

**Severity:** LOW
**Location:** `src/index.ts` lines 64-66
**Impact:** No monitoring, difficult deployment, poor observability

**Current Implementation:**
```typescript
// Lines 64-66 in index.ts
app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});
```

**Problems:**
- Doesn't check database connectivity
- Doesn't check external services
- No dependency health
- No metrics collection

**Fix Required:**
```typescript
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {}
  };

  // Database health
  try {
    const dbResult = await query('SELECT 1 as health_check');
    health.checks.database = {
      status: 'healthy',
      latency: dbResult.latency
    };
  } catch (error) {
    health.status = 'unhealthy';
    health.checks.database = {
      status: 'unhealthy',
      error: error.message
    };
  }

  // Redis health (if using Redis)
  try {
    const redisResult = await redis.ping();
    health.checks.redis = {
      status: 'healthy'
    };
  } catch (error) {
    health.status = 'degraded';
    health.checks.redis = {
      status: 'unhealthy',
      error: error.message
    };
  }

  // Connection pool health
  const poolStats = {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount
  };
  health.checks.connectionPool = {
    status: poolStats.waitingCount > 10 ? 'warning' : 'healthy',
    ...poolStats
  };

  // Memory usage
  const memUsage = process.memoryUsage();
  health.checks.memory = {
    status: memUsage.heapUsed / memUsage.heapTotal > 0.9 ? 'warning' : 'healthy',
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`
  };

  // Set appropriate status code
  const statusCode = health.status === 'healthy' ? 200 :
                   health.status === 'degraded' ? 200 : 503;

  res.status(statusCode).json(health);
});

// Deep health check (for Kubernetes liveness probes)
app.get('/health/ready', async (req, res) => {
  try {
    // Check critical services
    await query('SELECT 1');

    // Check if connection pool is healthy
    if (pool.waitingCount > 20) {
      return res.status(503).json({
        status: 'not-ready',
        reason: 'Connection pool exhausted'
      });
    }

    res.status(200).json({ status: 'ready' });
  } catch (error) {
    res.status(503).json({
      status: 'not-ready',
      error: error.message
    });
  }
});
```

**Timeline:** LOW (Before production deployment)

---

### 13. MISSING API DOCUMENTATION

**Severity:** LOW
**Location:** Entire codebase
**Impact:** Poor developer experience, integration difficulties

**Issue:**
No API documentation found. No:
- Swagger/OpenAPI specification
- API examples
- Error response documentation
- Authentication requirements documentation

**Fix Required:**

#### Option 1: Swagger/OpenAPI
```typescript
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'B2B Ecommerce API',
      version: '1.0.0',
      description: 'Multi-tenant B2B ecommerce platform API'
    },
    servers: [
      {
        url: 'https://api.example.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/api/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
```

#### Option 2: JSDoc with Type Definitions
```typescript
/**
 * @openapi
 * /orders:
 *   get:
 *     summary: List all orders for tenant
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Placed, Confirmed, Processing, Dispatched, Delivered, Canceled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: List of orders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (invalid or suspended tenant)
 *       500:
 *         description: Internal server error
 */
router.get('/', async (req: Request, res: Response) => {
  // ...
});
```

**Timeline:** LOW (Before public API launch)

---

## 📋 CHECKLIST FOR PRODUCTION DEPLOYMENT

### CRITICAL (Must Complete Before Deployment)
- [ ] Fix SQL injection in `SET LOCAL search_path` (db.ts:39)
- [ ] Implement outstanding balance calculation (OrderService.ts:135-146)
- [ ] Replace base64 encoding with JWT (auth.ts)
- [ ] Implement input validation with Zod or similar
- [ ] Add database password hashing (bcrypt)
- [ ] Implement proper authentication middleware

### HIGH (Should Complete Before Deployment)
- [ ] Add rate limiting (express-rate-limit)
- [ ] Fix inventory race conditions (FOR UPDATE locks)
- [ ] Replace mock authentication with database queries
- [ ] Add CORS configuration
- [ ] Implement request ID tracking

### MEDIUM (Complete Soon After Deployment)
- [ ] Replace in-memory cache with Redis
- [ ] Add pagination to all list endpoints
- [ ] Implement structured logging (pino)
- [ ] Add comprehensive error handling
- [ ] Fix schema name generation (collision handling)
- [ ] Add connection pool monitoring

### LOW (Complete Within First Sprint)
- [ ] Add migration version tracking
- [ ] Implement health check with dependency checks
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Add metrics collection (Prometheus)
- [ ] Implement distributed tracing (Jaeger/OpenTelemetry)

---

## 🎯 SUMMARY STATISTICS

| Category | Critical | High | Medium | Low | Total |
|-----------|-----------|-------|--------|-----|-------|
| Security | 2 | 1 | 3 | 0 | 6 |
| Business Logic | 1 | 0 | 1 | 0 | 2 |
| Performance | 0 | 0 | 2 | 0 | 2 |
| Operations | 0 | 0 | 1 | 2 | 3 |
| **TOTAL** | **3** | **1** | **7** | **2** | **13** |

**Estimated Fix Time:**
- Critical issues: 8-12 hours
- High issues: 6-10 hours
- Medium issues: 12-16 hours
- Low issues: 8-12 hours

**Total: 34-50 hours (1-2 weeks)**

---

## 📚 ADDITIONAL RECOMMENDATIONS

### Security Hardening
1. Implement Content Security Policy (CSP) headers
2. Add Helmet.js for HTTP security headers
3. Implement request signature verification
4. Add IP whitelisting for admin operations
5. Regular security audits and penetration testing

### Performance Optimization
1. Add database query optimization
2. Implement response caching (ETag, Cache-Control)
3. Add CDN integration for static assets
4. Implement database connection pooling configuration
5. Add query result caching (Redis)

### Monitoring & Observability
1. Implement distributed tracing
2. Add application performance monitoring (APM)
3. Set up log aggregation (ELK stack)
4. Add metrics collection (Prometheus/Grafana)
5. Implement alerting (PagerDuty, OpsGenie)

### Testing
1. Add unit tests (Jest)
2. Add integration tests (Supertest)
3. Add load testing (k6, Artillery)
4. Add security testing (OWASP ZAP)
5. Add chaos engineering (Gremlin)

---

## 📞 SUPPORT CONTACT

For questions or clarifications about this review:
- **Reviewer:** BMAD Master
- **Date:** January 19, 2026
- **Confidence Level:** 95%
- **Review Methodology:** Static code analysis, architecture review, business logic validation

---

**Document Version:** 1.0
**Last Updated:** January 19, 2026
**Next Review:** After critical issues are fixed
