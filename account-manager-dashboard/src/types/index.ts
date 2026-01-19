// Order Status Enum - matches backend OrderService
export enum OrderStatus {
  PLACED = 'Placed',
  CONFIRMED = 'Confirmed',
  PROCESSING = 'Processing',
  DISPATCHED = 'Dispatched',
  DELIVERED = 'Delivered',
  CANCELED = 'Canceled'
}

// User Role Enum
export enum UserRole {
  ACCOUNT_MANAGER = 'Account Manager',
  WAREHOUSE_CONTROLLER = 'Warehouse Controller',
  DRIVER = 'Driver',
  TENANT_ADMIN = 'Tenant Admin'
}

// Order Interfaces
export interface Order {
  id: string;
  client_id: string;
  client_name?: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name?: string;
  qty: number;
  price_at_order: number;
}

// Client Interfaces
export interface Client {
  id: string;
  company_name: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  credit_limit: number;
  created_at: string;
}

export interface ClientSummary {
  client: Client;
  total_orders: number;
  pending_orders: number;
  total_spent: number;
  recent_orders: Order[];
}

// Notification Interfaces
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'order' | 'client' | 'system';
  is_read: boolean;
  created_at: string;
}

// Auth Interfaces
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenant_id: string;
  password?: string; // For mock authentication only
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// API Response Interfaces
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

// Tenant Interfaces
export interface Tenant {
  id: string;
  subdomain: string;
  company_name: string;
  schema_name: string;
  is_active: boolean;
}

export interface TenantBranding {
  primary_color?: string;
  secondary_color?: string;
  logo_url?: string;
  company_name: string;
}

// Order Status Transition Request
export interface OrderStatusRequest {
  orderId: string;
  newStatus: OrderStatus;
  reason?: string;
}
