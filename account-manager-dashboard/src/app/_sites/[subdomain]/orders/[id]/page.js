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
exports.default = OrderDetailPage;
const navigation_1 = require("next/navigation");
const use_api_1 = require("@/hooks/use-api");
const MobileNav_1 = __importDefault(require("@/components/layout/MobileNav"));
const Card_1 = __importStar(require("@/components/ui/Card"));
const Badge_1 = __importDefault(require("@/components/ui/Badge"));
const Button_1 = __importDefault(require("@/components/ui/Button"));
const types_1 = require("@/types");
const utils_1 = require("@/lib/utils");
const lucide_react_1 = require("lucide-react");
const react_1 = require("react");
function OrderDetailPage() {
    const params = (0, navigation_1.useParams)();
    const router = (0, navigation_1.useRouter)();
    const subdomain = params.subdomain;
    const orderId = params.id;
    const [isProcessing, setIsProcessing] = (0, react_1.useState)(false);
    const { data: order, isLoading, error } = (0, use_api_1.useOrder)(orderId, subdomain);
    const updateOrderStatus = (0, use_api_1.useUpdateOrderStatus)(subdomain);
    const handleStatusChange = async (newStatus) => {
        if (isProcessing)
            return;
        setIsProcessing(true);
        try {
            await updateOrderStatus.mutateAsync({ orderId, newStatus });
            router.back();
        }
        catch (error) {
            console.error('Failed to update order status:', error);
        }
        finally {
            setIsProcessing(false);
        }
    };
    if (isLoading) {
        return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>);
    }
    if (error || !order) {
        return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="container mx-auto py-8">
          <Card_1.default>
            <Card_1.CardContent className="p-8 text-center">
              <lucide_react_1.Package size={48} className="text-gray-400 mx-auto mb-4"/>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Order Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The order you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <button onClick={() => router.back()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target">
                Go Back
              </button>
            </Card_1.CardContent>
          </Card_1.default>
        </div>
      </div>);
    }
    const canApprove = order.status === types_1.OrderStatus.PLACED;
    const canCancel = [types_1.OrderStatus.PLACED, types_1.OrderStatus.CONFIRMED].includes(order.status);
    return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-6">
          {/* Back Button */}
          <div className="mb-6">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 touch-target">
              <lucide_react_1.ArrowLeft size={20}/>
              <span className="text-sm font-medium">Back to Orders</span>
            </button>
          </div>

          <div className="space-y-6">
            {/* Order Header Card */}
            <Card_1.default>
              <Card_1.CardHeader className="flex items-start justify-between pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      Order #{order.id.slice(0, 8)}
                    </h1>
                    <Badge_1.default status={order.status}>{order.status}</Badge_1.default>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.client_name || 'Unknown Client'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total Amount</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {(0, utils_1.formatCurrency)(order.total_amount)}
                  </div>
                </div>
              </Card_1.CardHeader>
              <Card_1.CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <lucide_react_1.Calendar size={16} className="text-gray-500"/>
                    <span className="text-gray-600 dark:text-gray-400">
                      Created: {(0, utils_1.formatDate)(order.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <lucide_react_1.User size={16} className="text-gray-500"/>
                    <span className="text-gray-600 dark:text-gray-400">
                      Items: {order.items.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <lucide_react_1.DollarSign size={16} className="text-gray-500"/>
                    <span className="text-gray-600 dark:text-gray-400">
                      Status: {order.status}
                    </span>
                  </div>
                </div>
              </Card_1.CardContent>
            </Card_1.default>

            {/* Order Items Card */}
            <Card_1.default>
              <Card_1.CardHeader>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Order Items
                </h2>
              </Card_1.CardHeader>
              <Card_1.CardContent>
                <div className="space-y-3">
                  {order.items.map((item, index) => (<div key={item.id} className={`flex items-center justify-between p-3 rounded-lg ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50 dark:bg-gray-800'}`}>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {item.product_name || `Product ${item.product_id.slice(0, 8)}`}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Quantity: {item.qty}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                          {(0, utils_1.formatCurrency)(item.price_at_order * item.qty)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {(0, utils_1.formatCurrency)(item.price_at_order)} each
                        </div>
                      </div>
                    </div>))}
                </div>
              </Card_1.CardContent>
            </Card_1.default>

            {/* Actions Card */}
            {canApprove || canCancel ? (<Card_1.default className="border-blue-200 dark:border-blue-800">
                <Card_1.CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Account Manager Actions
                  </h2>
                </Card_1.CardHeader>
                <Card_1.CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {canApprove && (<Button_1.default variant="primary" size="lg" fullWidth onClick={() => handleStatusChange(types_1.OrderStatus.CONFIRMED)} disabled={isProcessing} className="flex items-center justify-center gap-2 touch-target">
                        <lucide_react_1.Check size={20}/>
                        <span>Approve Order</span>
                      </Button_1.default>)}
                    {canCancel && (<Button_1.default variant="danger" size="lg" fullWidth onClick={() => handleStatusChange(types_1.OrderStatus.CANCELED)} disabled={isProcessing} className="flex items-center justify-center gap-2 touch-target">
                        <lucide_react_1.X size={20}/>
                        <span>Reject / Cancel</span>
                      </Button_1.default>)}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Approving will confirm the order and adjust inventory. Rejecting will cancel the order without affecting inventory.
                  </p>
                </Card_1.CardContent>
              </Card_1.default>) : (<Card_1.default>
                <Card_1.CardContent className="p-6 text-center">
                  <lucide_react_1.Check size={48} className="text-green-500 mx-auto mb-3"/>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Order {order.status}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    This order has already been processed and cannot be modified.
                  </p>
                </Card_1.CardContent>
              </Card_1.default>)}
          </div>
        </div>
        <MobileNav_1.default subdomain={subdomain}/>
      </div>);
    div >
    ;
    ;
}
//# sourceMappingURL=page.js.map