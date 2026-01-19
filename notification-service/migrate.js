require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Connect directly to tenant_stamp database
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'tenant_stamp',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
});

const runMigrations = async () => {
  try {
    console.log('Connecting to tenant_stamp database...');
    const client = await pool.connect();
    console.log('Connected successfully!');

    const migrationPath = path.join(__dirname, 'migrations', '001_initial_schema.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    console.log('Running migrations...');
    await pool.query(sql);
    console.log('Migrations run successfully!');

    client.release();
    await pool.end();
  } catch (error) {
    console.error('Migration failed:', error);
    await pool.end();
    process.exit(1);
  }
};

runMigrations();
