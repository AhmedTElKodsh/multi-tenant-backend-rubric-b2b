import { Request, Response, NextFunction } from 'express';
/**
 * TenantResolverMiddleware
 *
 * Driving Logic:
 * 1. Host Header Parsing: Extracts the subdomain from the request host to identify the tenant.
 * 2. Cache-First Resolution: Checks the in-memory cache to minimize database hits on the public schema.
 * 3. Validation: Rejects requests for non-existent or suspended (inactive) tenants early in the request lifecycle.
 * 4. Context Injection: Attaches the resolved schema name to the request object for downstream DB switching.
 *
 * @param req - Express Request
 * @param res - Express Response
 * @param next - Express NextFunction
 */
export declare function tenantResolver(req: Request, res: Response, next: NextFunction): Promise<void | Response<any, Record<string, any>>>;
//# sourceMappingURL=tenantResolver.d.ts.map