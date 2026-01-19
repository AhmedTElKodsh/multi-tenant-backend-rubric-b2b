-- SEED DATA: Products
-- This seeds the tenant template products table with sample inventory

-- Clear existing data
TRUNCATE TABLE tenant_template.products RESTART IDENTITY CASCADE;

-- Insert sample products (for each tenant schema)
-- Note: In a real multi-tenant system, these would be in each tenant's schema

INSERT INTO tenant_template.products (id, sku, name, description, price, stock_qty, is_active, created_at) VALUES
('550e8400-e29b-41d4-a716-446655540-200', 'CHR-001', 'Office Chair', 'Ergonomic office chair with lumbar support', 150.00, 50, true, NOW() - INTERVAL '90 days'),
('550e8400-e29b-41d4-a716-446655540-201', 'DSK-002', 'Standing Desk', 'Height-adjustable standing desk', 400.00, 30, true, NOW() - INTERVAL '90 days'),
('550e8400-e29b-41d4-a716-446655540-202', 'MON-003', 'Monitor Stand', 'Adjustable monitor stand up to 27"', 75.00, 40, true, NOW() - INTERVAL '85 days'),
('550e8400-e29b-41d4-a716-446655540-203', 'KEY-004', 'Mechanical Keyboard', 'Full-size mechanical keyboard', 50.00, 100, true, NOW() - INTERVAL '75 days'),
('550e8400-e29b-41d4-a716-446655540-204', 'SPK-001', 'Speakerphone', 'Noise-canceling speakerphone', 85.00, 25, true, NOW() - INTERVAL '60 days');
