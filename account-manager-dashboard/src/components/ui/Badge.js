"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Badge;
const utils_1 = require("@/lib/utils");
const types_1 = require("@/types");
const statusColors = {
    [types_1.OrderStatus.PLACED]: 'bg-yellow-100 text-yellow-800',
    [types_1.OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
    [types_1.OrderStatus.PROCESSING]: 'bg-purple-100 text-purple-800',
    [types_1.OrderStatus.DISPATCHED]: 'bg-orange-100 text-orange-800',
    [types_1.OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [types_1.OrderStatus.CANCELED]: 'bg-red-100 text-red-800',
};
const variantColors = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
    primary: 'bg-blue-600 text-white',
};
function Badge({ className, variant = 'default', status, children, ...props }) {
    const colorClass = status ? statusColors[status] : variantColors[variant];
    return (<span className={(0, utils_1.cn)('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', colorClass, className)} {...props}>
      {children}
    </span>);
}
//# sourceMappingURL=Badge.js.map