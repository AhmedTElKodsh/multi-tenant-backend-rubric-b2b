export declare const query: (text: string, params?: any[]) => Promise<import("pg").QueryResult<any>>;
export declare const getClient: () => Promise<import("pg").PoolClient>;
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
export declare function runInTenantContext<T>(schemaName: string, callback: (client: any) => Promise<T>): Promise<T>;
//# sourceMappingURL=db.d.ts.map