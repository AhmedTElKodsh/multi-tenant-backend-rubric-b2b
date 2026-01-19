import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { OrderStatus } from '@/types';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
  status?: OrderStatus;
}

const statusColors: Record<OrderStatus, string> = {
  [OrderStatus.PLACED]: 'bg-yellow-100 text-yellow-800',
  [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
  [OrderStatus.PROCESSING]: 'bg-purple-100 text-purple-800',
  [OrderStatus.DISPATCHED]: 'bg-orange-100 text-orange-800',
  [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
  [OrderStatus.CANCELED]: 'bg-red-100 text-red-800',
};

const variantColors: Record<string, string> = {
  default: 'bg-gray-100 text-gray-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  primary: 'bg-blue-600 text-white',
};

export default function Badge({ className, variant = 'default', status, children, ...props }: BadgeProps) {
  const colorClass = status ? statusColors[status] : variantColors[variant];

  return (
    <span
      className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', colorClass, className)}
      {...props}
    >
      {children}
    </span>
  );
}
