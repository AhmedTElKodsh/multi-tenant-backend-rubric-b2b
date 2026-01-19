import { Request, Response, NextFunction } from 'express';
import { query } from '../db.js';

/**
 * Tenant Configuration Interface
 * Defines the structure for cached tenant metadata.
 */
interface TenantConfig {
  schema_name: string;
  is_active: boolean;
}

/**
 * Simple In-Memory Cache for Tenant Metadata.
 * In production, this would be replaced with Redis to support multi-node scaling
 * and meet the < 1.5s load time requirement for branding.
 */
const tenantCache: Record<string, TenantConfig> = {};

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
export async function tenantResolver(req: Request, res: Response, next: NextFunction) {
  const host = req.headers.host || '';
  
  // Extract subdomain (e.g., 'acme' from 'acme.b2b-app.com')
  // We take the first part of the hostname.
  const subdomain = host.split('.')[0];

  // Bypass resolution for root domain or health checks if needed
  if (!subdomain || subdomain === 'localhost' || subdomain === 'www') {
    // Logic: If no subdomain, we might be hitting the landing page or a global API.
    // For now, we continue but downstream logic must handle missing tenantSchema.
    return next();
  }

  try {
    // Logic: Check cache first for performance (Requirement: < 1.5s load)
    let tenant: TenantConfig | undefined = tenantCache[subdomain];

    if (!tenant) {
      // Logic: Cache miss. Query the public registry.
      const result = await query(
        'SELECT schema_name, is_active FROM public.tenants WHERE subdomain = $1',
        [subdomain]
      );

      if (result.rowCount === 0) {
        // Logic: Return 404 if the subdomain is not registered.
        return res.status(404).json({ error: 'Tenant not found' });
      }

      tenant = result.rows[0] as TenantConfig;
      // Logic: Store in cache for subsequent requests.
      if (tenant) {
        tenantCache[subdomain] = tenant;
      }
    }

    // Logic: Handle suspended accounts (is_active = false)
    if (!tenant?.is_active) {
      return res.status(403).json({ error: 'Tenant account is suspended' });
    }

    // Logic: Injection. Downstream DB helpers will use this to SET search_path.
    (req as any).tenantSchema = tenant.schema_name;
    
    next();
  } catch (error) {
    console.error(`Error resolving tenant for subdomain [${subdomain}]:`, error);
    res.status(500).json({ error: 'Internal Server Error during tenant resolution' });
  }
}