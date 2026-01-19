'use client';

import { useParams } from 'next/navigation';
import { useClient } from '@/hooks/use-api';
import MobileNav from '@/components/layout/MobileNav';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { OrderStatus } from '@/types';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import { ArrowLeft, Mail, Phone, MapPin, Package as PackageIcon } from 'lucide-react';

export default function ClientSummaryPage() {
  const params = useParams();
  const subdomain = params.subdomain as string;
  const clientId = params.id as string;

  const { data: clientSummary, isLoading, error } = useClient(clientId, subdomain);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card>
            <CardContent className="p-8">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    );
  }

  if (error || !clientSummary) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <PackageIcon size={48} className="text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Client Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The client you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <button
                onClick={() => window.history.back()}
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

  const { client, total_orders, pending_orders, total_spent, recent_orders } = clientSummary;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Back Button */}
          <div className="mb-6">
            <button
              onClick={() => window.history.back()}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 touch-target"
            >
              <ArrowLeft size={20} />
              <span className="text-sm font-medium">Back to Dashboard</span>
            </button>
          </div>

          <div className="space-y-6">
            {/* Client Info Card */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Client Information
                </h2>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    {client.company_name}
                  </h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail size={20} className="text-gray-500" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Email</div>
                      <a
                        href={`mailto:${client.contact_email}`}
                        className="text-sm text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {client.contact_email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={20} className="text-gray-500" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Phone</div>
                      <a
                        href={`tel:${client.contact_phone}`}
                        className="text-sm text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {client.contact_phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin size={20} className="text-gray-500 mt-0.5" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Address</div>
                      <div className="text-sm text-gray-900 dark:text-gray-100">
                        {client.address}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

