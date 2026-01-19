'use client';

import { Users, TrendingUp, Package as PackageIcon, Clock } from 'lucide-react';
import Card, { CardContent } from '../ui/Card';
import { ClientSummary } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface ClientSummaryWidgetProps {
  clientSummary: ClientSummary;
}

export default function ClientSummaryWidget({ clientSummary }: ClientSummaryWidgetProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
            <Users size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
              {clientSummary.client.company_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Account Summary
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <PackageIcon size={16} className="text-blue-600 dark:text-blue-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Total Orders</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {clientSummary.total_orders}
            </div>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-yellow-600 dark:text-yellow-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Pending</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {clientSummary.pending_orders}
            </div>
          </div>

          <div className="col-span-2 bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-green-600 dark:text-green-400" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Total Spent</span>
              </div>
              <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(clientSummary.total_spent)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
