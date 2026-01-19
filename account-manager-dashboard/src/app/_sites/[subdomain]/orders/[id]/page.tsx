'use client';

import { useParams, useRouter } from 'next/navigation';
import { useOrder, useUpdateOrderStatus } from '@/hooks/use-api';
import MobileNav from '@/components/layout/MobileNav';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { OrderStatus } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Check, X, ArrowLeft, Package, Calendar, User, DollarSign } from 'lucide-react';
import { useState } from 'react';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const subdomain = params.subdomain as string;
  const orderId = params.id as string;
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: order, isLoading, error } = useOrder(orderId, subdomain);
  const updateOrderStatus = useUpdateOrderStatus(subdomain);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      await updateOrderStatus.mutateAsync({ orderId, newStatus });
      router.back();
    } catch (error) {
      console.error('Failed to update order status:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <Package size={48} className="text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Order Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The order you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <button
                onClick={() => router.back()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target"
              >
                Go Back
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const canApprove = order.status === OrderStatus.PLACED;
  const canCancel = [OrderStatus.PLACED, OrderStatus.CONFIRMED].includes(order.status);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Back Button */}
          <div className="mb-6">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 touch-target"
            >
              <ArrowLeft size={20} />
              <span className="text-sm font-medium">Back to Orders</span>
            </button>
          </div>

          <div className="space-y-6">
            {/* Order Header Card */}
            <Card>
              <CardHeader className="flex items-start justify-between pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      Order #{order.id.slice(0, 8)}
                    </h1>
                    <Badge status={order.status}>{order.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.client_name || 'Unknown Client'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total Amount</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(order.total_amount)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">
                      Created: {formatDate(order.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">
                      Items: {order.items.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">
                      Status: {order.status}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items Card */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Order Items
                </h2>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50 dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {item.product_name || `Product ${item.product_id.slice(0, 8)}`}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Quantity: {item.qty}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                          {formatCurrency(item.price_at_order * item.qty)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {formatCurrency(item.price_at_order)} each
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions Card */}
            {canApprove || canCancel ? (
              <Card className="border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Account Manager Actions
                  </h2>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {canApprove && (
                      <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        onClick={() => handleStatusChange(OrderStatus.CONFIRMED)}
                        disabled={isProcessing}
                        className="flex items-center justify-center gap-2 touch-target"
                      >
                        <Check size={20} />
                        <span>Approve Order</span>
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="danger"
                        size="lg"
                        fullWidth
                        onClick={() => handleStatusChange(OrderStatus.CANCELED)}
                        disabled={isProcessing}
                        className="flex items-center justify-center gap-2 touch-target"
                      >
                        <X size={20} />
                        <span>Reject / Cancel</span>
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Approving will confirm the order and adjust inventory. Rejecting will cancel the order without affecting inventory.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <Check size={48} className="text-green-500 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Order {order.status}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    This order has already been processed and cannot be modified.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
        <MobileNav subdomain={subdomain} />
      </div>
    </div>
  );
}
