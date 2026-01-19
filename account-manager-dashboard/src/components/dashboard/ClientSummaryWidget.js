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
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ClientSummaryWidget;
const lucide_react_1 = require("lucide-react");
const Card_1 = __importStar(require("../ui/Card"));
const utils_1 = require("@/lib/utils");
function ClientSummaryWidget({ clientSummary }) {
    return (<Card_1.default>
      <Card_1.CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
            <lucide_react_1.Users size={24} className="text-blue-600 dark:text-blue-400"/>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
              {clientSummary.client.company_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Account Summary
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <lucide_react_1.Package size={16} className="text-blue-600 dark:text-blue-400"/>
              <span className="text-xs text-gray-600 dark:text-gray-400">Total Orders</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {clientSummary.total_orders}
            </div>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <lucide_react_1.Clock size={16} className="text-yellow-600 dark:text-yellow-400"/>
              <span className="text-xs text-gray-600 dark:text-gray-400">Pending</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {clientSummary.pending_orders}
            </div>
          </div>

          <div className="col-span-2 bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <lucide_react_1.TrendingUp size={16} className="text-green-600 dark:text-green-400"/>
                <span className="text-xs text-gray-600 dark:text-gray-400">Total Spent</span>
              </div>
              <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {(0, utils_1.formatCurrency)(clientSummary.total_spent)}
              </div>
            </div>
          </div>
        </div>
      </Card_1.CardContent>
    </Card_1.default>);
}
//# sourceMappingURL=ClientSummaryWidget.js.map