import { getClient, query } from '../src/db.js';
import { ProvisioningService } from '../src/services/ProvisioningService.js';
import bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

async function seed() {
  console.log('🌱 Starting Local Database Seeding...');

  try {
    // 1. Initialize Public Schema
    console.log('1. Initializing public schema...');
    const publicMigrationPath = path.join(process.cwd(), 'database/migrations/01_init_public_schema.sql');
    const publicSQL = fs.readFileSync(publicMigrationPath, 'utf-8');
    await query(publicSQL);

    // 2. Prepare Admin Password
    const passwordHash = await bcrypt.hash('password123', 10);

    // 3. Provision Tenant 1
    console.log('2. Provisioning Tenant 1 (Acme)...');
    const tenant1 = await ProvisioningService.createTenant({
      subdomain: 'tenant1',
      brand_name: 'Acme Corp',
      admin_email: 'admin@tenant1.com',
      admin_password_hash: passwordHash
    });

    // 4. Provision Tenant 2
    console.log('3. Provisioning Tenant 2 (Global)...');
    const tenant2 = await ProvisioningService.createTenant({
      subdomain: 'tenant2',
      brand_name: 'Global Industries',
      admin_email: 'admin@tenant2.com',
      admin_password_hash: passwordHash
    });

    // 5. Seed extra data for Tenant 1 (Acme)
    console.log('4. Seeding products and clients for Tenant 1...');
    await seedTenantData(tenant1.schemaName);

    console.log('✅ Seeding Complete!');
    console.log(`Tenant 1: http://tenant1.localhost:3000 (admin@tenant1.com / password123)`);
    console.log(`Tenant 2: http://tenant2.localhost:3000 (admin@tenant2.com / password123)`);

  } catch (error) {
    console.error('❌ Seeding Failed:', error);
  } finally {
    process.exit(0);
  }
}

async function seedTenantData(schemaName: string) {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL search_path TO "${schemaName}", public`);

    // Seed Clients
    const clientRes = await client.query(`
      INSERT INTO clients (company_name, credit_limit, credit_period_days)
      VALUES 
        ('Retail Express', 5000.00, 30),
        ('Market Master', 10000.00, 45)
      RETURNING id
    `);
    const clientId = clientRes.rows[0].id;

    // Seed Products
    await client.query(`
      INSERT INTO products (sku, name, description, price, stock_qty)
      VALUES 
        ('SKU-001', 'Heavy Duty Crate', 'Industrial grade plastic crate', 45.00, 100),
        ('SKU-002', 'Storage Pallet', 'Standard wooden pallet', 120.00, 50),
        ('SKU-003', 'Packing Tape', 'High adhesive tape roll', 5.50, 500)
    `);

    // Seed an initial Order
    const orderRes = await client.query(`
      INSERT INTO orders (client_id, total_amount, status)
      VALUES ($1, 245.00, 'Placed')
      RETURNING id
    `, [clientId]);
    const orderId = orderRes.rows[0].id;

    // Seed Order Items
    await client.query(`
      INSERT INTO order_items (order_id, product_id, qty, price_at_order)
      SELECT $1, id, 5, price FROM products WHERE sku = 'SKU-001'
    `, [orderId]);

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

seed();
