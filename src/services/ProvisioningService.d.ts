interface CreateTenantDTO {
    subdomain: string;
    brand_name: string;
    logo_url?: string;
    primary_color?: string;
    admin_email: string;
    admin_password_hash: string;
}
export declare class ProvisioningService {
    private static DDL_PATH;
    static createTenant(dto: CreateTenantDTO): Promise<{
        tenantId: any;
        schemaName: string;
    }>;
}
export {};
//# sourceMappingURL=ProvisioningService.d.ts.map