'use client';

import Link from 'next/link';
import { Home, Package, Users } from 'lucide-react';

interface MobileNavProps {
  subdomain?: string;
}

export default function MobileNav({ subdomain }: MobileNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 md:hidden z-50">
      <div className="flex justify-around items-center h-16 px-2">
        <Link
          href={`/${subdomain || ''}`}
          className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]"
        >
          <Home size={24} />
          <span className="text-xs font-medium">Home</span>
        </Link>
        <Link
          href={`/${subdomain || ''}/orders`}
          className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]"
        >
          <Package size={24} />
          <span className="text-xs font-medium">Orders</span>
        </Link>
        <Link
          href={`/${subdomain || ''}/clients`}
          className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]"
        >
          <Users size={24} />
          <span className="text-xs font-medium">Clients</span>
        </Link>
      </div>
    </nav>
  );
}
