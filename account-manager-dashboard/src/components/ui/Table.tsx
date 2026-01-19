import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TableProps extends HTMLAttributes<HTMLTableElement> {}

export function Table({ className, ...props }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className={cn('min-w-full divide-y divide-gray-200 dark:divide-gray-700', className)} {...props} />
    </div>
  );
}

interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {}

export function TableHeader({ className, ...props }: TableHeaderProps) {
  return (
    <thead className={cn('bg-gray-50 dark:bg-gray-900', className)} {...props} />
  );
}

interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {}

export function TableBody({ className, ...props }: TableBodyProps) {
  return (
    <tbody className={cn('bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700', className)} {...props} />
  );
}

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {}

export function TableRow({ className, ...props }: TableRowProps) {
  return <tr className={cn('hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors', className)} {...props} />;
}

interface TableCellProps extends HTMLAttributes<HTMLTableCellElement> {}

export function TableCell({ className, ...props }: TableCellProps) {
  return (
    <td className={cn('px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100', className)} {...props} />
  );
}

export function TableHead({ className, ...props }: TableCellProps) {
  return (
    <th className={cn('px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider', className)} {...props} />
  );
}
