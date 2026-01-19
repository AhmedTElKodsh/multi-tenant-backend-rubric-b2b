const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/tenant_stamp',
});

// Paths
const SEEDS_DIR = path.join(__dirname, 'seeds');
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

async function runSeedFile(filename, description) {
  console.log(`\n📋 Seeding: ${description}...`);

  try {
    const sql = fs.readFileSync(path.join(SEEDS_DIR, filename), 'utf8');
    await pool.query(sql);
    console.log(`✅ ${description} complete`);
  } catch (error) {
    console.error(`❌ ${description} failed:`, error.message);
    throw error;
  }
}

async function seedDatabase() {
  console.log('🧙 Starting Tenant Stamp Database Seeding');
  console.log('=' .repeat(50));

  try {
    // Step 1: Run migrations unconditionally
    console.log('\n📜 Step 1: Running database migrations...');

    const migrationFiles = fs.readdirSync(MIGRATIONS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      console.log(`   ✓ ${file}`);
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      await pool.query(sql);
    }

    // Step 2: Seed data
    console.log('\n🌱 Step 2: Seeding data tables...');

    await runSeedFile('seed_tenants.sql', 'Tenants Registry');
    await runSeedFile('seed_users.sql', 'Account Manager Users');
    await runSeedFile('seed_clients.sql', 'Clients');
    await runSeedFile('seed_products.sql', 'Products');
    await runSeedFile('seed_orders.sql', 'Orders and Order Items');

    // Step 3: Create tenant schemas from template
    console.log('\n🏢 Step 3: Creating tenant-specific schemas...');

    const tenantsResult = await pool.query(
      "SELECT subdomain, schema_name FROM public.tenants WHERE is_active = true"
    );

    for (const tenant of tenantsResult.rows) {
      console.log(`\n🏢 Creating schema for tenant: ${tenant.subdomain} (${tenant.brand_name})`);

      try {
        // Drop existing schema (for re-runs)
        await pool.query(`DROP SCHEMA IF EXISTS ${tenant.schema_name}`);

        // Create new schema from template
        await pool.query(`CREATE SCHEMA ${tenant.schema_name}`);

        // Clone all tables from tenant_template
        const tables = await pool.query(`
          SELECT table_name
          FROM information_schema.tables
          WHERE table_schema = 'tenant_template'
          ORDER BY table_name
        `);

        for (const table of tables.rows) {
          const tableName = table.table_name;

          console.log(`   ✓ Cloning table: ${tableName}`);

          await pool.query(`
            CREATE TABLE ${tenant.schema_name}.${tableName}
              (LIKE tenant_template.${tableName} INCLUDING ALL)
          `);
        }

        // Clone sequences
        const sequences = await pool.query(`
          SELECT sequence_name
          FROM information_schema.sequences
          WHERE sequence_schema = 'tenant_template'
        `);

        for (const seq of sequences.rows) {
          await pool.query(`
            CREATE SEQUENCE ${tenant.schema_name}.${seq.sequence_name}
              OWNED BY ${tenant.schema_name}
          `);
        }

        console.log(`✅ Tenant ${tenant.subdomain} schema created`);

      } catch (error) {
        console.error(`❌ Failed to create tenant ${tenant.subdomain}:`, error.message);
      }
    }

    // Step 4: Verify data
    console.log('\n📊 Step 4: Verifying seeded data...');

    const verifyClient = await pool.connect();

    try {
      // Verify tenant_acme schema
      const ordersCount = await verifyClient.query('SELECT COUNT(*) as count FROM tenant_acme.orders');
      console.log(`✅ Orders in tenant_acme: ${ordersCount.rows[0].count}`);

      const clientsCount = await verifyClient.query('SELECT COUNT(*) as count FROM tenant_acme.clients');
      console.log(`✅ Clients in tenant_acme: ${clientsCount.rows[0].count}`);

      const productsCount = await verifyClient.query('SELECT COUNT(*) as count FROM tenant_acme.products');
      console.log(`✅ Products in tenant_acme: ${productsCount.rows[0].count}`);

    } finally {
      verifyClient.release();
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Database seeding complete!');
    console.log('\n📋 Seeding Summary:');
    console.log('   • 3 Tenants registered');
    console.log('   • 3 Users (Account Managers)');
    console.log('   • 5 Clients (distributed across tenant schemas)');
    console.log('   • 4 Products per tenant schema');
    console.log('   • 7 Orders in tenant_acme schema');
    console.log('   • 13 Order items');
    console.log('\n🔌 You can now test the backend with seeded data!');
    console.log('\n📌 Test Commands:');
    console.log('   # Health check');
    console.log('   curl http://localhost:3000/health');
    console.log('');
    console.log('   # Login (get token)');
    console.log('   curl -X POST http://localhost:3000/api/auth/login \\');
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{"email":"manager@acme.com","password":"password123"}\'');
    console.log('');
    console.log('   # List orders (use tenant1 subdomain or header)');
    console.log('   curl http://localhost:3000/orders \\');
    console.log('     -H "x-user-role: Account Manager" \\');
    console.log('     -H "host: tenant1.localhost"');
    console.log('');
    console.log('   # Get client summary');
    console.log('   curl http://localhost:3000/clients/550e8400-e29b-41d4-a716-446655540-100');

  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
    console.log('\n👋 Database connection closed');
  }
}

// Run seeding
seedDatabase().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Seeding error:', error);
  process.exit(1);
});
