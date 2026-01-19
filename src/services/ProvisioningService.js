import { getClient } from '../db';
import * as fs from 'fs';
import * as path from 'path';
export class ProvisioningService {
    static DDL_PATH = path.join(__dirname, '../../database/migrations/02_init_tenant_template.sql');
    static async createTenant(dto) {
        const client = await getClient();
        // 1. Generate Schema Name (Sanitize subdomain)
        const schemaName = `tenant_${dto.subdomain.replace(/[^a-z0-9]/g, '_')}`;
        try {
            await client.query('BEGIN');
            // 2. Check for existence
            const checkParams = [dto.subdomain];
            const checkRes = await client.query('SELECT id FROM public.tenants WHERE subdomain = $1', checkParams);
            if (checkRes.rowCount && checkRes.rowCount > 0) {
                throw new Error('Subdomain already taken');
            }
            // 3. Register in Public Ledger
            const insertTenantText = `
        INSERT INTO public.tenants (subdomain, schema_name, brand_name, logo_url, primary_color)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id;
      `;
            const tenantRes = await client.query(insertTenantText, [
                dto.subdomain,
                schemaName,
                dto.brand_name,
                dto.logo_url,
                dto.primary_color
            ]);
            const tenantId = tenantRes.rows[0].id;
            // 4. Create Schema
            await client.query(`CREATE SCHEMA "${schemaName}"`);
            // 5. Read and Apply "Rubber Stamp" DDL
            // We read the SQL file and replace 'tenant_template' with the new schema name
            let ddl = fs.readFileSync(this.DDL_PATH, 'utf-8');
            // Note: The migration file creates schema 'tenant_template' if not exists.
            // We already created our target schema.
            // We want to run the CREATE TABLE statements inside our new schema.
            // Simple string replacement of 'tenant_template' -> schemaName
            // This assumes the SQL file is written with strict 'tenant_template.' prefixes
            const adaptedDDL = ddl.replace(/tenant_template/g, `"${schemaName}"`);
            await client.query(adaptedDDL);
            // 6. Create Initial Admin User
            // We need to look up the 'Tenant Admin' role ID first
            const roleRes = await client.query(`SELECT id FROM "${schemaName}".roles WHERE name = 'Tenant Admin'`);
            const adminRoleId = roleRes.rows[0].id;
            const insertAdminText = `
        INSERT INTO "${schemaName}".users (email, password_hash, role_id)
        VALUES ($1, $2, $3)
      `;
            await client.query(insertAdminText, [dto.admin_email, dto.admin_password_hash, adminRoleId]);
            await client.query('COMMIT');
            console.log(`Successfully provisioned tenant: ${dto.brand_name} (${schemaName})`);
            return { tenantId, schemaName };
        }
        catch (e) {
            await client.query('ROLLBACK');
            console.error('Provisioning failed:', e);
            throw e;
        }
        finally {
            client.release();
        }
    }
}
//# sourceMappingURL=ProvisioningService.js.map