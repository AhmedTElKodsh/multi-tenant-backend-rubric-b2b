'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Order, OrderStatus, OrderStatusRequest, Client, ClientSummary, PaginatedResponse } from '@/types';

// Build query string from params
function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  return searchParams.toString();
}

// Hook for fetching pending orders
export function usePendingOrders(subdomain?: string) {
  return useQuery({
    queryKey: ['orders', 'pending', subdomain],
    queryFn: async () => {
      const queryString = buildQueryString({ status: 'Placed', tenant: subdomain });
      return await api.get<Order[]>(`/orders?${queryString}`);
    },
    refetchInterval: 30000, // Poll every 30 seconds
    enabled: !!subdomain,
  });
}

// Hook for fetching all orders
export function useOrders(subdomain?: string, status?: OrderStatus) {
  return useQuery({
    queryKey: ['orders', status, subdomain],
    queryFn: async () => {
      const params = status ? { status, tenant: subdomain } : { tenant: subdomain };
      const queryString = buildQueryString(params);
      return await api.get<Order[]>(`/orders?${queryString}`);
    },
    refetchInterval: 30000,
    enabled: !!subdomain,
  });
}

// Hook for fetching single order
export function useOrder(orderId: string, subdomain?: string) {
  return useQuery({
    queryKey: ['order', orderId, subdomain],
    queryFn: async () => {
      const queryString = buildQueryString({ tenant: subdomain });
      return await api.get<Order>(`/orders/${orderId}?${queryString}`);
    },
    enabled: !!orderId,
  });
}

// Hook for updating order status
export function useUpdateOrderStatus(subdomain?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, newStatus, reason }: OrderStatusRequest & { reason?: string }) => {
      return await api.patch<{ success: boolean }>(
        `/orders/${orderId}/status?tenant=${subdomain}`,
        { newStatus, reason }
      );
    },
    onSuccess: () => {
      // Invalidate orders queries to refetch
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

// Hook for creating a new order
export function useCreateOrder(subdomain?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderData: { clientId: string; items: { productId: string; qty: number }[] }) => {
      return await api.post<{ orderId: string; totalAmount: number; status: OrderStatus }>(
        `/orders?tenant=${subdomain}`,
        orderData
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

// Hook for fetching clients
export function useClients(subdomain?: string) {
  return useQuery({
    queryKey: ['clients', subdomain],
    queryFn: async () => {
      const queryString = buildQueryString({ tenant: subdomain });
      return await api.get<Client[]>(`/clients?${queryString}`);
    },
    enabled: !!subdomain,
  });
}

// Hook for fetching single client
export function useClient(clientId: string, subdomain?: string) {
  return useQuery({
    queryKey: ['client', clientId, subdomain],
    queryFn: async () => {
      const queryString = buildQueryString({ tenant: subdomain });
      return await api.get<ClientSummary>(`/clients/${clientId}?${queryString}`);
    },
    enabled: !!clientId,
  });
}

// Hook for fetching notifications
export function useNotifications(subdomain?: string) {
  return useQuery({
    queryKey: ['notifications', subdomain],
    queryFn: async () => {
      const queryString = buildQueryString({ tenant: subdomain });
      return await api.get<any[]>(`/notifications?${queryString}`);
    },
    refetchInterval: 30000,
    enabled: !!subdomain,
  });
}
