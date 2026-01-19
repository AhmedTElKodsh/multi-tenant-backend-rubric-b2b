-- Migration: 02_init_tenant_template.sql
-- Description: Defines the "Rubber Stamp" schema structure for new tenants.

CREATE SCHEMA IF NOT EXISTS tenant_template;

-- Roles Table
CREATE TABLE IF NOT EXISTS tenant_template.roles (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    permissions JSONB NOT NULL
);

-- Users Table
CREATE TABLE IF NOT EXISTS tenant_template.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER REFERENCES tenant_template.roles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clients Table
CREATE TABLE IF NOT EXISTS tenant_template.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    credit_limit DECIMAL(12,2) DEFAULT 0,
    credit_period_days INTEGER DEFAULT 30,
    is_blocked BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products Table
CREATE TABLE IF NOT EXISTS tenant_template.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock_qty INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders Table
CREATE TABLE IF NOT EXISTS tenant_template.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES tenant_template.clients(id),
    driver_id UUID REFERENCES tenant_template.users(id),
    status TEXT NOT NULL DEFAULT 'Placed',
    total_amount DECIMAL(12,2),
    pod_url TEXT, -- Proof of Delivery Image
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items
CREATE TABLE IF NOT EXISTS tenant_template.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES tenant_template.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES tenant_template.products(id),
    qty INTEGER NOT NULL,
    price_at_order DECIMAL(12,2) NOT NULL
);

-- Seed Fixed Roles (idempotent)
INSERT INTO tenant_template.roles (name, permissions) VALUES
('Tenant Admin', '{"all": true}'),
('Account Manager', '{"orders": ["view", "confirm"], "clients": ["view", "approve"]}'),
('Warehouse Controller', '{"orders": ["view", "process", "dispatch"]}'),
('Driver', '{"orders": ["view", "deliver"], "proof": ["upload"]}')
ON CONFLICT (name) DO NOTHING;
