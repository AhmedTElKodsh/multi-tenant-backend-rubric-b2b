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
exports.default = DashboardPage;
const client_layout_1 = __importDefault(require("@/app/client-layout"));
const navigation_1 = require("next/navigation");
const use_api_1 = require("@/hooks/use-api");
const MobileNav_1 = __importDefault(require("@/components/layout/MobileNav"));
const PendingOrderCard_1 = __importDefault(require("@/components/dashboard/PendingOrderCard"));
const ClientSummaryWidget_1 = __importDefault(require("@/components/dashboard/ClientSummaryWidget"));
const Card_1 = __importStar(require("@/components/ui/Card"));
const lucide_react_1 = require("lucide-react");
function DashboardPage() {
    const params = (0, navigation_1.useParams)();
    const subdomain = params.subdomain;
    // Fetch pending orders and client summary
    const { data: pendingOrders, isLoading: ordersLoading, error: ordersError, refetch } = (0, use_api_1.usePendingOrders)(subdomain);
    const { data: clientSummary, isLoading: clientLoading } = (0, use_api_1.useClient)('1', subdomain); // Mock client ID
    return (<client_layout_1.default>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Welcome back! Here's what's happening today.
              </p>
            </div>
            <button onClick={() => refetch()} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target" title="Refresh">
              <lucide_react_1.RefreshCw size={20} className={ordersLoading ? 'animate-spin' : ''}/>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {/* Quick Actions - Mobile First */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card_1.default className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <Card_1.CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-100">Pending Orders</p>
                    <p className="text-3xl font-bold mt-1">
                      {pendingOrders?.length || 0}
                    </p>
                  </div>
                  <lucide_react_1.ShoppingBag size={32} className="text-blue-200"/>
                </div>
              </Card_1.CardContent>
            </Card_1.default>

            <Card_1.default className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white border-0">
              <Card_1.CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-yellow-100">Requires Action</p>
                    <p className="text-3xl font-bold mt-1">
                      {pendingOrders?.length || 0}
                    </p>
                  </div>
                  <lucide_react_1.Bell size={32} className="text-yellow-200"/>
                </div>
              </Card_1.CardContent>
            </Card_1.default>
          </div>

          {/* Client Summary Widget */}
          {clientLoading ? (<Card_1.default className="mb-8">
              <Card_1.CardContent className="p-8">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </Card_1.CardContent>
            </Card_1.default>) : clientSummary ? (<ClientSummaryWidget_1.default clientSummary={clientSummary}/>) : null}

          {/* Pending Orders Section */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Pending Orders
            </h2>

            {ordersLoading ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (<Card_1.default key={i} className="h-48">
                    <Card_1.CardContent>
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                        <div className="space-y-2">
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                        </div>
                      </div>
                    </Card_1.CardContent>
                  </Card_1.default>))}
              </div>) : ordersError ? (<Card_1.default>
                <Card_1.CardContent className="p-8 text-center">
                  <p className="text-red-600 dark:text-red-400">
                    Failed to load orders. Please try again.
                  </p>
                </Card_1.CardContent>
              </Card_1.default>) : pendingOrders && pendingOrders.length > 0 ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingOrders.map(order => (<PendingOrderCard_1.default key={order.id} order={order} subdomain={subdomain}/>))}
              </div>) : (<Card_1.default>
                <Card_1.CardContent className="p-12 text-center">
                  <lucide_react_1.ShoppingBag size={48} className="text-gray-400 mx-auto mb-4"/>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No Pending Orders
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Great job! You've reviewed all pending orders.
                  </p>
                </Card_1.CardContent>
              </Card_1.default>)}
          </div>
        </div>
        <MobileNav_1.default subdomain={subdomain}/>
      </div>
    </client_layout_1.default>);
}
//# sourceMappingURL=page.js.map