-- SEED DATA: Clients
-- This seeds the tenant template clients table with sample client data
-- In production, these would be copied to each tenant schema during provisioning

-- Clear existing data
TRUNCATE TABLE tenant_template.clients RESTART IDENTITY CASCADE;

-- Insert sample clients (for each tenant schema)
-- Note: In a real multi-tenant system, these would be in each tenant's schema

INSERT INTO tenant_template.clients (id, company_name, credit_limit, credit_period_days, is_blocked, created_at) VALUES
('550e8400-e29b-41d4-a716-446655540-100', 'Acme Corporation', 50000.00, 30, false, NOW() - INTERVAL '90 days'),
('550e8400-e29b-41d4-a716-446655540-101', 'Beta Industries', 75000.00, 30, false, NOW() - INTERVAL '85 days'),
('550e8400-e29b-41d4-a716-446655540-102', 'Gamma Logistics', 100000.00, 45, false, NOW() - INTERVAL '60 days'),
('550e8400-e29b-41d4-a716-446655540-103', 'Delta Supplies', 60000.00, 30, false, NOW() - INTERVAL '45 days'),
('550e8400-e29b-41d4-a716-446655540-104', 'Epsilon Tech', 80000.00, 30, false, NOW() - INTERVAL '120 days');
