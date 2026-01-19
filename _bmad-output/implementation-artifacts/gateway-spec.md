# Gateway Specification: Step 2 (The Routing)
**Project:** SaaS B2B Multi-Tenant Platform
**Architect:** Winston

## 1. Tenant Resolver Middleware
This middleware is the "Gatekeeper." It intercepts every request to determine *which* data the user is trying to access.

### Logic Flow
1.  **Extract Subdomain:** Parse the `Host` header (e.g., `acme.b2b-app.com` -> `acme`).
2.  **Cache Lookup:** Check Redis/Memory for `tenant:acme`.
3.  **DB Lookup (Miss):** If not cached, query `SELECT schema_name, is_active FROM public.tenants WHERE subdomain = 'acme'`.
4.  **Validation:**
    *   If not found -> **404 Not Found**.
    *   If `is_active` is false -> **403 Forbidden** (Account Suspended).
5.  **Context Setting:** Attach `tenant_schema` to the Request Context.

### Pseudo-Code (Node.js/Express Style)
```javascript
async function tenantResolver(req, res, next) {
    const host = req.headers.host;
    const subdomain = host.split('.')[0]; // strictly validation required here

    // 1. Check Cache
    let tenant = await cache.get(`tenant:${subdomain}`);

    // 2. Check Database (Public Schema)
    if (!tenant) {
        tenant = await db.query('SELECT schema_name, is_active FROM public.tenants WHERE subdomain = $1', [subdomain]);
        if (tenant) {
            await cache.set(`tenant:${subdomain}`, tenant, '1h'); // Cache for 1 hour
        }
    }

    // 3. Validate
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    if (!tenant.is_active) return res.status(403).json({ error: 'Tenant account suspended' });

    // 4. Attach to Request
    req.tenantSchema = tenant.schema_name;
    next();
}
```

## 2. Database Connection Strategy
Since we are using **Connection Pooling** (e.g., pg-pool), we cannot "permanently" set the search path on a connection, or Tenant B might accidentally get a connection still pointing to Tenant A.

**Strategy: Transaction-Scoped Context**
Every database interaction must begin by setting the search path *within the transaction*.

```javascript
async function executeQuery(req, sql, params) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        // THE MAGIC: Switch context for this transaction only
        await client.query(`SET search_path TO "${req.tenantSchema}", public`);
        
        // Execute the actual business logic
        const result = await client.query(sql, params);
        
        await client.query('COMMIT');
        return result;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release(); // Returns to pool (search_path resets or is unsafe, hence always setting it on connect)
    }
}
```

## 3. Security Considerations
*   **Sanitization:** The `req.tenantSchema` MUST be strictly validated against the allow-list from the database to prevent SQL injection via the `SET search_path` command.
*   **Public Access:** Routes like `/health` or `/login` (global) must bypass this middleware or operate strictly on the `public` schema.
