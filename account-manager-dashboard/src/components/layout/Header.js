'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Header;
const link_1 = __importDefault(require("next/link"));
const navigation_1 = require("next/navigation");
const lucide_react_1 = require("lucide-react");
const auth_context_1 = require("@/lib/auth-context");
function Header({ tenantName, subdomain }) {
    const { user, logout } = (0, auth_context_1.useAuth)();
    const router = (0, navigation_1.useRouter)();
    const handleLogout = async () => {
        await logout();
    };
    return (<header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Tenant Name */}
          <div className="flex items-center gap-3">
            <link_1.default href={`/${subdomain || ''}`} className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <lucide_react_1.Package size={24}/>
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {tenantName || 'Tenant Stamp'}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {subdomain && `/${subdomain}`}
                </div>
              </div>
            </link_1.default>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <link_1.default href={`/${subdomain || ''}`} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <lucide_react_1.Home size={20}/>
              <span>Dashboard</span>
            </link_1.default>
            <link_1.default href={`/${subdomain || ''}/orders`} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <lucide_react_1.Package size={20}/>
              <span>Orders</span>
            </link_1.default>
            <link_1.default href={`/${subdomain || ''}/clients`} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <lucide_react_1.Users size={20}/>
              <span>Clients</span>
            </link_1.default>
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {user?.name || 'Account Manager'}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email || ''}
              </div>
            </div>
            <button onClick={handleLogout} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors touch-target" title="Logout">
              <lucide_react_1.LogOut size={20}/>
            </button>
            <button className="bg-transparent text-gray-700 hover:bg-gray-100 md:hidden touch-target">
              <lucide_react_1.Menu size={24}/>
            </button>
          </div>
        </div>
      </></header>);
}
//# sourceMappingURL=Header.js.map