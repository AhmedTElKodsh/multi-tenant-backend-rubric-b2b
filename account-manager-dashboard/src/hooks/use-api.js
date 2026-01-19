'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePendingOrders = usePendingOrders;
exports.useOrders = useOrders;
exports.useOrder = useOrder;
exports.useUpdateOrderStatus = useUpdateOrderStatus;
exports.useCreateOrder = useCreateOrder;
exports.useClients = useClients;
exports.useClient = useClient;
exports.useNotifications = useNotifications;
const react_query_1 = require("@tanstack/react-query");
const api_client_1 = require("@/lib/api-client");
// Build query string from params
function buildQueryString(params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
        }
    });
    return searchParams.toString();
}
// Hook for fetching pending orders
function usePendingOrders(subdomain) {
    return (0, react_query_1.useQuery)({
        queryKey: ['orders', 'pending', subdomain],
        queryFn: async () => {
            const queryString = buildQueryString({ status: 'Placed', tenant: subdomain });
            return await api_client_1.api.get(`/orders?${queryString}`);
        },
        refetchInterval: 30000, // Poll every 30 seconds
        enabled: !!subdomain,
    });
}
// Hook for fetching all orders
function useOrders(subdomain, status) {
    return (0, react_query_1.useQuery)({
        queryKey: ['orders', status, subdomain],
        queryFn: async () => {
            const params = status ? { status, tenant: subdomain } : { tenant: subdomain };
            const queryString = buildQueryString(params);
            return await api_client_1.api.get(`/orders?${queryString}`);
        },
        refetchInterval: 30000,
        enabled: !!subdomain,
    });
}
// Hook for fetching single order
function useOrder(orderId, subdomain) {
    return (0, react_query_1.useQuery)({
        queryKey: ['order', orderId, subdomain],
        queryFn: async () => {
            const queryString = buildQueryString({ tenant: subdomain });
            return await api_client_1.api.get(`/orders/${orderId}?${queryString}`);
        },
        enabled: !!orderId,
    });
}
// Hook for updating order status
function useUpdateOrderStatus(subdomain) {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: async ({ orderId, newStatus, reason }) => {
            return await api_client_1.api.patch(`/orders/${orderId}/status?tenant=${subdomain}`, { newStatus, reason });
        },
        onSuccess: () => {
            // Invalidate orders queries to refetch
            queryClient.invalidateQueries({ queryKey: ['orders'] });
        },
    });
}
// Hook for creating a new order
function useCreateOrder(subdomain) {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: async (orderData) => {
            return await api_client_1.api.post(`/orders?tenant=${subdomain}`, orderData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
        },
    });
}
// Hook for fetching clients
function useClients(subdomain) {
    return (0, react_query_1.useQuery)({
        queryKey: ['clients', subdomain],
        queryFn: async () => {
            const queryString = buildQueryString({ tenant: subdomain });
            return await api_client_1.api.get(`/clients?${queryString}`);
        },
        enabled: !!subdomain,
    });
}
// Hook for fetching single client
function useClient(clientId, subdomain) {
    return (0, react_query_1.useQuery)({
        queryKey: ['client', clientId, subdomain],
        queryFn: async () => {
            const queryString = buildQueryString({ tenant: subdomain });
            return await api_client_1.api.get(`/clients/${clientId}?${queryString}`);
        },
        enabled: !!clientId,
    });
}
// Hook for fetching notifications
function useNotifications(subdomain) {
    return (0, react_query_1.useQuery)({
        queryKey: ['notifications', subdomain],
        queryFn: async () => {
            const queryString = buildQueryString({ tenant: subdomain });
            return await api_client_1.api.get(`/notifications?${queryString}`);
        },
        refetchInterval: 30000,
        enabled: !!subdomain,
    });
}
//# sourceMappingURL=use-api.js.map