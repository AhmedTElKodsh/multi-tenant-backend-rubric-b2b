"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const axios_1 = __importDefault(require("axios"));
const types_1 = require("@/types");
// Backend API base URL - adjust to match your Express backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';
// Mock Data for MVP Testing (fallback when API is unavailable)
const MOCK_ORDERS = [
    {
        id: '1',
        client_id: '1',
        client_name: 'Acme Corporation',
        status: types_1.OrderStatus.PLACED,
        items: [{ id: '1', order_id: '1', product_id: 'PROD-001', product_name: 'Office Chair', qty: 5, price_at_order: 150 }],
        total_amount: 750,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: '2',
        client_id: '2',
        client_name: 'Beta Industries',
        status: types_1.OrderStatus.PLACED,
        items: [{ id: '2', order_id: '2', product_id: 'PROD-002', product_name: 'Standing Desk', qty: 3, price_at_order: 400 }],
        total_amount: 1200,
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: '3',
        client_id: '1',
        client_name: 'Acme Corporation',
        status: types_1.OrderStatus.CONFIRMED,
        items: [
            { id: '3', order_id: '3', product_id: 'PROD-003', product_name: 'Monitor Stand', qty: 10, price_at_order: 75 },
            { id: '4', order_id: '3', product_id: 'PROD-004', product_name: 'Keyboard', qty: 10, price_at_order: 50 }
        ],
        total_amount: 1250,
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    },
];
const MOCK_CLIENT_SUMMARY = {
    client: {
        id: '1',
        company_name: 'Acme Corporation',
        contact_email: 'purchasing@acme.com',
        contact_phone: '+1 (555) 123-4567',
        address: '123 Business Park, Suite 100, San Francisco, CA 94102',
        credit_limit: 50000,
        created_at: '2026-01-01T00:00:00Z',
    },
    total_orders: 15,
    pending_orders: 2,
    total_spent: 28500,
    recent_orders: MOCK_ORDERS.slice(0, 3),
};
const MOCK_CLIENTS = [
    MOCK_CLIENT_SUMMARY.client,
    {
        id: '2',
        company_name: 'Beta Industries',
        contact_email: 'orders@beta.com',
        contact_phone: '+1 (555) 987-6543',
        address: '456 Industrial Ave, Los Angeles, CA 90001',
        credit_limit: 75000,
        created_at: '2026-01-01T00:00:00Z',
    },
];
// Create axios instance
const apiClient = axios_1.default.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 second timeout
});
// Token storage key
const TOKEN_KEY = 'auth_token';
// Get token from localStorage (client-side only)
const getToken = () => {
    if (typeof window === 'undefined')
        return null;
    return localStorage.getItem(TOKEN_KEY);
};
// Set token in localStorage (client-side only)
const setToken = (token) => {
    if (typeof window === 'undefined')
        return;
    localStorage.setItem(TOKEN_KEY, token);
};
// Remove token from localStorage (client-side only)
const removeToken = () => {
    if (typeof window === 'undefined')
        return;
    localStorage.removeItem(TOKEN_KEY);
};
// Request interceptor - add auth token
apiClient.interceptors.request.use((config) => {
    const token = getToken();
    if (token && config.headers) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});
// Response interceptor - handle errors and provide mock data fallback
apiClient.interceptors.response.use((response) => {
    return response;
}, async (error) => {
    // Check if using mock mode or API is unavailable
    const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK' || USE_MOCK) {
        console.log('API unavailable, using mock data...');
        const url = error.config?.url || '';
        const method = error.config?.method?.toLowerCase();
        // Mock responses based on endpoint
        if (url.includes('/orders') && method === 'get') {
            if (url.match(/\/orders\/\w+/)) {
                // Single order
                const orderId = url.match(/\/orders\/(\w+)/)?.[1];
                const order = MOCK_ORDERS.find(o => o.id === orderId);
                return { data: { success: true, data: order } };
            }
            else {
                // Orders list
                const status = url.match(/status=(\w+)/)?.[1];
                let filteredOrders = MOCK_ORDERS;
                if (status) {
                    filteredOrders = MOCK_ORDERS.filter(o => o.status === status);
                }
                return { data: { success: true, data: filteredOrders } };
            }
        }
        if (url.includes('/clients') && method === 'get') {
            if (url.match(/\/clients\/\w+/)) {
                // Single client summary
                const clientId = url.match(/\/clients\/(\w+)/)?.[1];
                if (clientId === '1') {
                    return { data: { success: true, data: MOCK_CLIENT_SUMMARY } };
                }
                return { data: { success: true, data: null } };
            }
            else {
                // Clients list
                return { data: { success: true, data: MOCK_CLIENTS } };
            }
        }
        if (url.includes('/notifications') && method === 'get') {
            return { data: { success: true, data: [] } };
        }
        // Generic mock success for other requests
        return { data: { success: true, data: {} } };
    }
    // Handle 401 unauthorized
    if (error.response?.status === 401) {
        removeToken();
        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    }
    return Promise.reject(error);
});
// Generic API request handler
const handleApiResponse = (response) => {
    const { data } = response;
    if (!data.success) {
        throw new Error(data.error || 'API request failed');
    }
    return data.data;
};
// API Client Methods
exports.api = {
    // GET request
    get: async (url, config) => {
        const response = await apiClient.get(url, config);
        return handleApiResponse(response);
    },
    // POST request
    post: async (url, data, config) => {
        const response = await apiClient.post(url, data, config);
        return handleApiResponse(response);
    },
    // PUT request
    put: async (url, data, config) => {
        const response = await apiClient.put(url, data, config);
        return handleApiResponse(response);
    },
    // PATCH request
    patch: async (url, data, config) => {
        const response = await apiClient.patch(url, data, config);
        return handleApiResponse(response);
    },
    // DELETE request
    delete: async (url, config) => {
        const response = await apiClient.delete(url, config);
        return handleApiResponse(response);
    },
    // Token management
    setToken,
    removeToken,
    getToken,
};
exports.default = apiClient;
//# sourceMappingURL=api-client.js.map