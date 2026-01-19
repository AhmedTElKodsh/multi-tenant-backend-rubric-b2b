-- SEED DATA: Users (Account Managers)
-- This seeds the tenant template users table with sample account managers
-- In production, these would be copied to each tenant schema during provisioning

-- Insert sample users (for each tenant schema)
-- Note: In a real multi-tenant system, these would be in each tenant's schema

INSERT INTO tenant_template.users (id, email, password_hash, role_id, created_at) VALUES
(gen_random_uuid(), 'manager@acme.com', '$2b$10$NzwZQIYtq', 2, NOW() - INTERVAL '90 days'),
(gen_random_uuid(), 'manager@beta.com', '$2b$10$NzwZQIYtq', 2, NOW() - INTERVAL '90 days'),
(gen_random_uuid(), 'manager@gamma.com', '$2b$10$NzwZQIYtq', 2, NOW() - INTERVAL '90 days');
