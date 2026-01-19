'use client';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PendingOrderCard;
const link_1 = __importDefault(require("next/link"));
const lucide_react_1 = require("lucide-react");
const Card_1 = __importStar(require("../ui/Card"));
const Badge_1 = __importDefault(require("../ui/Badge"));
const utils_1 = require("@/lib/utils");
function PendingOrderCard({ order, subdomain }) {
    return (<link_1.default href={`/${subdomain || ''}/orders/${order.id}`}>
      <Card_1.default hover className="cursor-pointer h-full">
        <Card_1.CardHeader className="flex items-start justify-between pb-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg">
              <lucide_react_1.Package size={20} className="text-blue-600 dark:text-blue-400"/>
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
          <Badge_1.default status={order.status}>{order.status}</Badge_1.default>
        </Card_1.CardHeader>
        <Card_1.CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Amount</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {(0, utils_1.formatCurrency)(order.total_amount)}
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
                {(0, utils_1.formatRelativeTime)(order.created_at)}
              </span>
              <lucide_react_1.ChevronRight size={16} className="text-gray-400"/>
            </div>
          </div>
        </Card_1.CardContent>
      </Card_1.default>
    </link_1.default>);
}
//# sourceMappingURL=PendingOrderCard.js.map