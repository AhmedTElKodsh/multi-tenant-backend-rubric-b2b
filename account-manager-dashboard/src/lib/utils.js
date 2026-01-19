"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cn = cn;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.formatRelativeTime = formatRelativeTime;
const clsx_1 = require("clsx");
const tailwind_merge_1 = require("tailwind-merge");
/**
 * Merge Tailwind CSS classes with clsx
 * Usage: cn('px-4', isActive && 'bg-blue-500', 'hover:bg-blue-600')
 */
function cn(...inputs) {
    return (0, tailwind_merge_1.twMerge)((0, clsx_1.clsx)(inputs));
}
/**
 * Format currency amount
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
}
/**
 * Format date to readable string
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(date);
}
/**
 * Format relative time (e.g., "2 hours ago", "yesterday")
 */
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    const minutes = Math.floor(diffInSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (diffInSeconds < 60) {
        return 'Just now';
    }
    else if (minutes < 60) {
        return `${minutes}m ago`;
    }
    else if (hours < 24) {
        return `${hours}h ago`;
    }
    else if (days < 7) {
        return `${days}d ago`;
    }
    else {
        return formatDate(dateString);
    }
}
//# sourceMappingURL=utils.js.map