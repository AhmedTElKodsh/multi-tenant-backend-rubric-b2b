# Foundation Specification: Step 1 (The Rubber Stamp)
**Project:** SaaS B2B Multi-Tenant Platform
**Architect:** Winston

## 1. Schema-Per-Tenant Architecture
Each tenant will reside in its own PostgreSQL schema. This ensures strict data isolation while sharing the same database instance.

### The 'Public' Schema (The Router)
The `public` schema acts as the registry for all tenants.

```sql
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subdomain TEXT UNIQUE NOT NULL,
    schema_name TEXT UNIQUE NOT NULL,
    brand_name TEXT,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast subdomain resolution
CREATE INDEX idx_tenants_subdomain ON public.tenants(subdomain);
```

## 2. The 'Rubber Stamp' Template (The Tenant Schema)
This DDL will be executed for every new schema created.

```sql
-- Core B2B Tables (Stamped into each tenant schema)

CREATE TABLE tenant_template.roles (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    permissions JSONB NOT NULL
);

CREATE TABLE tenant_template.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER REFERENCES tenant_template.roles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tenant_template.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    credit_limit DECIMAL(12,2) DEFAULT 0,
    credit_period_days INTEGER DEFAULT 30,
    is_blocked BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tenant_template.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES tenant_template.clients(id),
    status TEXT NOT NULL DEFAULT 'Placed', -- Placed, Confirmed, Processing, Dispatched, Delivered, Canceled
    total_amount DECIMAL(12,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 3. Seed Data (Fixed Workflows)
These roles are stamped out immediately upon tenant creation.

```sql
INSERT INTO tenant_template.roles (name, permissions) VALUES
('Tenant Admin', '{"all": true}'),
('Account Manager', '{"orders": ["view", "confirm"], "clients": ["view", "approve"]}'),
('Warehouse Controller', '{"orders": ["view", "process", "dispatch"]}'),
('Driver', '{"orders": ["view", "deliver"], "proof": ["upload"]}');
```

## 4. Provisioning Logic (The Hand)
The Provisioning Service will perform these steps:
1.  **Validate** subdomain uniqueness.
2.  **Generate** a unique `schema_name` (e.g., `tenant_01h2...`).
3.  **Execute** `CREATE SCHEMA "tenant_xxxx";`.
4.  **Execute** the DDL and DML scripts within the new schema scope.
5.  **Insert** the record into `public.tenants`.

## 5. Routing Logic (The Ink)
The Application Middleware will:
1.  Extract `subdomain` from the `Host` header.
2.  Query `public.tenants` to find the `schema_name`.
3.  Execute `SET search_path TO "tenant_xxxx", public;` for the connection.
