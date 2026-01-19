'use client';

import Link from 'next/link';
import { Package, ChevronRight } from 'lucide-react';
import Card, { CardContent, CardHeader } from '../ui/Card';
import Badge from '../ui/Badge';
import { Order } from '@/types';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { OrderStatus } from '@/types';

interface PendingOrderCardProps {
  order: Order;
  subdomain?: string;
}

export default function PendingOrderCard({ order, subdomain }: PendingOrderCardProps) {
  return (
    <Link href={`/${subdomain || ''}/orders/${order.id}`}>
      <Card hover className="cursor-pointer h-full">
        <CardHeader className="flex items-start justify-between pb-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg">
              <Package size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-100">
                Order #{order.id.slice(0, 8)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {order.client_name || 'Unknown Client'}
              </div>
            </div>
          </div>
          <Badge status={order.status}>{order.status}</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Amount</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {formatCurrency(order.total_amount)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Items</span>
              <span className="text-sm text-gray-900 dark:text-gray-100">
                {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatRelativeTime(order.created_at)}
              </span>
              <ChevronRight size={16} className="text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
