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
exports.default = ClientSummaryPage;
const navigation_1 = require("next/navigation");
const use_api_1 = require("@/hooks/use-api");
const MobileNav_1 = __importDefault(require("@/components/layout/MobileNav"));
const Card_1 = __importStar(require("@/components/ui/Card"));
const utils_1 = require("@/lib/utils");
const lucide_react_1 = require("lucide-react");
function ClientSummaryPage() {
    const params = (0, navigation_1.useParams)();
    const subdomain = params.subdomain;
    const clientId = params.id;
    const { data: clientSummary, isLoading, error } = (0, use_api_1.useClient)(clientId, subdomain);
    if (isLoading) {
        return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card_1.default>
            <Card_1.CardContent className="p-8">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </></Card_1.CardContent>
            </Card_1.default>
        </div>
      </div>);
    }
    if (error || !clientSummary) {
        return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card_1.default>
            <Card_1.CardContent className="p-8 text-center">
              <lucide_react_1.Package size={48} className="text-gray-400 mx-auto mb-4"/>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Client Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The client you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <button onClick={() => window.history.back()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target">
                Go Back
              </button>
            </Card_1.CardContent>
          </Card_1.default>
        </div>
      </div>);
    }
    const { client, total_orders, pending_orders, total_spent, recent_orders } = clientSummary;
    return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Back Button */}
          <div className="mb-6">
            <button onClick={() => window.history.back()} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 touch-target">
              <lucide_react_1.ArrowLeft size={20}/>
              <span className="text-sm font-medium">Back to Dashboard</span>
            </button>
          </div>

          <div className="space-y-6">
            {/* Client Info Card */}
            <Card_1.default>
              <Card_1.CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Client Information
                </h2>
              </Card_1.CardHeader>
              <Card_1.CardContent>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    {client.company_name}
                  </h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <lucide_react_1.Mail size={20} className="text-gray-500"/>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Email</div>
                      <a href={`mailto:${client.contact_email}`} className="text-sm text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400">
                        {client.contact_email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <lucide_react_1.Phone size={20} className="text-gray-500"/>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Phone</div>
                      <a href={`tel:${client.contact_phone}`} className="text-sm text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400">
                        {client.contact_phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <lucide_react_1.MapPin size={20} className="text-gray-500 mt-0.5"/>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Address</div>
                      <div className="text-sm text-gray-900 dark:text-gray-100">
                        {client.address}
                      </div>
                    </div>
                  </div>
                </div>
              </Card_1.CardContent>
            </Card_1.default>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card_1.default>
                <Card_1.CardContent className="p-6 text-center">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Total Orders
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {total_orders}
                  </div>
                </Card_1.CardContent>
              </Card_1.default>
              <Card_1.default>
                <Card_1.CardContent className="p-6 text-center">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Pending Orders
                  </div>
                  <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                    {pending_orders}
                  </div>
                </Card_1.CardContent>
              </Card_1.default>
              <Card_1.default>
                <Card_1.CardContent className="p-6 text-center">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Total Spent
                  </div>
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {(0, utils_1.formatCurrency)(total_spent)}
                  </div>
                </Card_1.CardContent>
              </Card_1.default>
            </div>

            {/* Recent Orders */}
            <Card_1.default>
              <Card_1.CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Recent Orders
                </h2>
              </Card_1.CardHeader>
              <Card_1.CardContent>
                {recent_orders.length > 0 ? (<div className="space-y-3">
                    {recent_orders.map(order => (<div key={order.id} className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                              Order #{order.id.slice(0, 8)}
                            </h3>
                            <span className={`inline-block px-2 py-0.5 rounded text-xs ${order.status === 'Placed' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'Processing' ? 'bg-purple-100 text-purple-800' :
                            order.status === 'Dispatched' ? 'bg-orange-100 text-orange-800' :
                                'bg-green-100 text-green-800'}`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {(0, utils_1.formatCurrency)(order.total_amount)} • {order.items.length} items
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {(0, utils_1.formatRelativeTime)(order.created_at)}
                          </div>
                        </div>
                      </div>))}
                  </div>) : (<div className="text-center py-8">
                    <lucide_react_1.Package size={48} className="text-gray-400 mx-auto mb-4"/>
                    <p className="text-gray-600 dark:text-gray-400">
                      No orders yet for this client
                    </p>
                  </div>)}
              </Card_1.CardContent>
            </Card_1.default>
          </div>
        </div>
        <MobileNav_1.default subdomain={subdomain}/>
      </div>);
    div >
    ;
    ;
}
//# sourceMappingURL=page.js.map