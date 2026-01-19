-- SEED DATA: Tenants Registration
-- This seeds as public.tenants table with sample tenants using generated UUIDs

-- Clear existing data
TRUNCATE TABLE public.tenants RESTART IDENTITY CASCADE;

-- Insert sample tenants with generated UUIDs
INSERT INTO public.tenants (subdomain, schema_name, brand_name, logo_url, primary_color, is_active) VALUES
(gen_random_uuid(), 'tenant_acme', 'Acme Corporation', 'https://example.com/logo-acme.png', '#0066CC', true),
(gen_random_uuid(), 'tenant_beta', 'Beta Industries', 'https://example.com/logo-beta.png', '#F59E0B', true),
(gen_random_uuid(), 'tenant_gamma', 'Gamma Logistics', 'https://example.com/logo-gamma.png', '#10B981', true);
