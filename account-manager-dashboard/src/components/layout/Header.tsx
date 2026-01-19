'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Home, Package, Users, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface HeaderProps {
  tenantName?: string;
  subdomain?: string;
}

export default function Header({ tenantName, subdomain }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Tenant Name */}
          <div className="flex items-center gap-3">
            <Link href={`/${subdomain || ''}`} className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <Package size={24} />
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {tenantName || 'Tenant Stamp'}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {subdomain && `/${subdomain}`}
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href={`/${subdomain || ''}`}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Home size={20} />
              <span>Dashboard</span>
            </Link>
            <Link
              href={`/${subdomain || ''}/orders`}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Package size={20} />
              <span>Orders</span>
            </Link>
            <Link
              href={`/${subdomain || ''}/clients`}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Users size={20} />
              <span>Clients</span>
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {user?.name || 'Account Manager'}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email || ''}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
            <button className="bg-transparent text-gray-700 hover:bg-gray-100 md:hidden touch-target">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>
  );
}
