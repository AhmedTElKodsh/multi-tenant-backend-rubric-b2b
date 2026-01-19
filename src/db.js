import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // We use transaction-scoped search_path, so no need to set it here globally
});
export const query = (text, params) => pool.query(text, params);
export const getClient = () => pool.connect();
/**
 * runInTenantContext
 *
 * Driving Logic:
 * This is the "Safety Valve" for multi-tenancy. It wraps a database operation in a transaction
 * and forces the PostgreSQL search_path to the tenant's specific schema.
 *
 * 1. Transactional Integrity: Ensures that the search_path change is atomic.
 * 2. Automatic Reset: Since it's a transaction, the path is scoped to this client's usage.
 * 3. Error Handling: Automatically rolls back the transaction if the inner operation fails.
 *
 * @param schemaName - The sanitized schema name of the tenant.
 * @param callback - The database operations to perform within the tenant context.
 */
export async function runInTenantContext(schemaName, callback) {
    const client = await getClient();
    try {
        await client.query('BEGIN');
        // Logic: Force the search_path to the tenant schema, falling back to public.
        // We use a template literal here, but schemaName is sourced from our trusted 
        // registry (public.tenants) which was sanitized during provisioning.
        await client.query(`SET LOCAL search_path TO "${schemaName}", public`);
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    }
    catch (error) {
        await client.query('ROLLBACK');
        throw error;
    }
    finally {
        client.release();
    }
}
//# sourceMappingURL=db.js.map