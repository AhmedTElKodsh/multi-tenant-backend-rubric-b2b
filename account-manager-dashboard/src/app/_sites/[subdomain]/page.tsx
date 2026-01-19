'use client';

import ClientLayout from '@/app/client-layout';
import { useParams } from 'next/navigation';
import { usePendingOrders, useClient } from '@/hooks/use-api';
import MobileNav from '@/components/layout/MobileNav';
import PendingOrderCard from '@/components/dashboard/PendingOrderCard';
import ClientSummaryWidget from '@/components/dashboard/ClientSummaryWidget';
import Card, { CardContent } from '@/components/ui/Card';
import { RefreshCw, ShoppingBag, Bell } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function DashboardPage() {
  const params = useParams();
  const subdomain = params.subdomain as string;

  // Fetch pending orders and client summary
  const { data: pendingOrders, isLoading: ordersLoading, error: ordersError, refetch } = usePendingOrders(subdomain);
  const { data: clientSummary, isLoading: clientLoading } = useClient('1', subdomain); // Mock client ID

  return (
    <ClientLayout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Welcome back! Here's what's happening today.
              </p>
            </div>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target"
              title="Refresh"
            >
              <RefreshCw size={20} className={ordersLoading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {/* Quick Actions - Mobile First */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-100">Pending Orders</p>
                    <p className="text-3xl font-bold mt-1">
                      {pendingOrders?.length || 0}
                    </p>
                  </div>
                  <ShoppingBag size={32} className="text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-yellow-100">Requires Action</p>
                    <p className="text-3xl font-bold mt-1">
                      {pendingOrders?.length || 0}
                    </p>
                  </div>
                  <Bell size={32} className="text-yellow-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Client Summary Widget */}
          {clientLoading ? (
            <Card className="mb-8">
              <CardContent className="p-8">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ) : clientSummary ? (
            <ClientSummaryWidget clientSummary={clientSummary} />
          ) : null}

          {/* Pending Orders Section */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Pending Orders
            </h2>

            {ordersLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="h-48">
                    <CardContent>
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                        <div className="space-y-2">
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : ordersError ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-red-600 dark:text-red-400">
                    Failed to load orders. Please try again.
                  </p>
                </CardContent>
              </Card>
            ) : pendingOrders && pendingOrders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingOrders.map(order => (
                  <PendingOrderCard
                    key={order.id}
                    order={order}
                    subdomain={subdomain}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <ShoppingBag size={48} className="text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No Pending Orders
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Great job! You've reviewed all pending orders.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
        <MobileNav subdomain={subdomain} />
      </div>
    </ClientLayout>
  );
}
