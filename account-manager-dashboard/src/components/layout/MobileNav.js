'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = MobileNav;
const link_1 = __importDefault(require("next/link"));
const lucide_react_1 = require("lucide-react");
function MobileNav({ subdomain }) {
    return (<nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 md:hidden z-50">
      <div className="flex justify-around items-center h-16 px-2">
        <link_1.default href={`/${subdomain || ''}`} className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]">
          <lucide_react_1.Home size={24}/>
          <span className="text-xs font-medium">Home</span>
        </link_1.default>
        <link_1.default href={`/${subdomain || ''}/orders`} className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]">
          <lucide_react_1.Package size={24}/>
          <span className="text-xs font-medium">Orders</span>
        </link_1.default>
        <link_1.default href={`/${subdomain || ''}/clients`} className="flex flex-col items-center gap-1 p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors touch-target min-w-[64px]">
          <lucide_react_1.Users size={24}/>
          <span className="text-xs font-medium">Clients</span>
        </link_1.default>
      </div>
    </nav>);
}
//# sourceMappingURL=MobileNav.js.map