-- SEED DATA: Orders
-- This seeds the tenant template orders and order_items tables with sample orders
-- Note: In a real multi-tenant system, these would be in each tenant's schema

-- Clear existing data
TRUNCATE TABLE tenant_template.orders RESTART IDENTITY CASCADE;
TRUNCATE TABLE tenant_template.order_items RESTART IDENTITY CASCADE;

-- Get client IDs (matching seed_clients.sql)
-- We'll generate these dynamically for each tenant
-- For now, use the specific UUIDs from seed_clients.sql

-- Function to create orders for a tenant
-- This would be called for each new tenant in production

-- Insert sample orders for demonstration
-- Using client IDs that match our seed data

INSERT INTO tenant_template.orders (id, client_id, driver_id, status, total_amount, pod_url, created_at) VALUES
('550e8400-e29b-41d4-a716-446655540-300', '550e8400-e29b-41d4-a716-446655540-100', NULL, 'Placed', 750.00, NULL, NOW() - INTERVAL '48 hours'),
('550e8400-e29b-41d4-a716-446655540-301', '550e8400-e29b-41d4-a716-446655540-101', NULL, 'Placed', 1200.00, NULL, NOW() - INTERVAL '24 hours'),
('550e8400-e29b-41d4-a716-446655540-302', '550e8400-e29b-41d4-a716-446655540-102', NULL, 'Placed', 500.00, NULL, NOW() - INTERVAL '4 hours'),
('550e8400-e29b-41d4-a716-446655540-303', '550e8400-e29b-41d4-a716-446655540-103', NULL, 'Confirmed', 1250.00, NULL, NOW() - INTERVAL '72 hours'),
('550e8400-e29b-41d4-a716-446655540-304', '550e8400-e29b-41d4-a716-446655540-102', NULL, 'Processing', 1200.00, NULL, NOW() - INTERVAL '12 hours'),
('550e8400-e29b-41d4-a716-446655540-305', '550e8400-e29b-41d4-a16-446655540-101', NULL, 'Dispatched', 450.00, '550e8400-e29b-41d4-a716-446655540-001', NOW() - INTERVAL '6 hours'),
('550e8400-e29b-41d4-a716-446655540-306', '550e8400-e29b-41d4-a716-446655540-102', NULL, 'Delivered', 250.00, 'https://example.com/pod-1.jpg', NOW() - INTERVAL '24 hours');

-- Insert sample order items
-- Matching the orders above
-- Using product SKUs from seed_products.sql

INSERT INTO tenant_template.order_items (id, order_id, product_id, qty, price_at_order) VALUES
('550e8400-e29b-41d4-a716-446655540-400', '550e8400-e29b-41d4-a716-446655540-300', '550e8400-e29b-41d4-a716-446655540-200', 5, 150.00),
('550e8400-e29b-41d4-a716-446655540-401', '550e8400-e29b-41d4-a716-446655540-301', '550e8400-e29b-41d4-a716-446655540-201', 3, 400.00),
('550e8400-e29b-41d4-a716-446655540-402', '550e8400-e29b-41d4-a716-446655540-203', '550e8400-e29b-41d4-a716-446655540-202', 1, 1250.00),
('550e8400-e29b-41d4-a716-446655540-403', '550e8400-e29b-41d4-a716-446655540-204', '550e8400-e29b-41d4-a716-446655540-201', 1, 450.00),
('550e8400-e29b-41d4-a716-446655540-304', '550e8400-e29b-41d4-a16-446655540-001', '550e8400-e29b-41d4-a716-446655540-204', 1, 250.00),
('550e8400-e29b-41d4-a716-446655540-306', '550e8400-e29b-41d4-a716-446655540-203', '550e8400-e29b-41d4-a716-446655540-202', 1, 450.00),
('550e8400-e29b-41d4-a716-446655540-305', '550e8400-e29b-41d4-a716-446655540-204', '550e8400-e29b-41d4-a716-446655540-203', 1, 250.00);
