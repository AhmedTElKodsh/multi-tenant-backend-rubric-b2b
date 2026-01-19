import { ProvisioningService } from '../src/services/ProvisioningService';
async function main() {
    console.log('Starting provisioning test...');
    try {
        const result = await ProvisioningService.createTenant({
            subdomain: 'acme',
            brand_name: 'Acme Corp',
            admin_email: 'admin@acme.com',
            admin_password_hash: 'secret_hash_123'
        });
        console.log('Test Result:', result);
    }
    catch (error) {
        console.error('Test Failed:', error);
    }
    finally {
        process.exit(0);
    }
}
main();
//# sourceMappingURL=provision_test.js.map