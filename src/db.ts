import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // We use transaction-scoped search_path, so no need to set it here globally
});

export const query = (text: string, params?: any[]) => pool.query(text, params);
export const getClient = () => pool.connect();

/**
 * Validates that a schema name is safe to use in a query.
 * Only allows lowercase alphanumeric characters and underscores.
 * @param schemaName The schema name to validate.
 * @throws Error if the schema name is invalid.
 */
function validateSchemaName(schemaName: string): void {
  if (!/^[a-z0-9_]+$/.test(schemaName)) {
    throw new Error(`Invalid schema name: ${schemaName}`);
  }
}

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
export async function runInTenantContext<T>(
  schemaName: string,
  callback: (client: any) => Promise<T>
): Promise<T> {
  // Security: Validate schema name to prevent SQL injection
  validateSchemaName(schemaName);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Logic: Force the search_path to the tenant schema, falling back to public.
    // We use a template literal here, but schemaName is sourced from our trusted 
    // registry (public.tenants) which was sanitized during provisioning.
    // Double-quoted identifier is safe after strict regex validation.
    await client.query(`SET LOCAL search_path TO "${schemaName}", public`);

    const result = await callback(client);

    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}