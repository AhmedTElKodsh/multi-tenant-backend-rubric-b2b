"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Card;
exports.CardHeader = CardHeader;
exports.CardContent = CardContent;
exports.CardFooter = CardFooter;
const utils_1 = require("@/lib/utils");
function Card({ className, hover = false, children, ...props }) {
    return (<div className={(0, utils_1.cn)('bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700', hover && 'hover:shadow-md transition-shadow', className)} {...props}>
      {children}
    </div>);
}
function CardHeader({ className, children, ...props }) {
    return (<div className={(0, utils_1.cn)('p-4 border-b border-gray-200 dark:border-gray-700', className)} {...props}>
      {children}
    </div>);
}
function CardContent({ className, children, ...props }) {
    return <div className={(0, utils_1.cn)('p-4', className)} {...props}>{children}</div>;
}
function CardFooter({ className, children, ...props }) {
    return (<div className={(0, utils_1.cn)('p-4 border-t border-gray-200 dark:border-gray-700', className)} {...props}>
      {children}
    </div>);
}
//# sourceMappingURL=Card.js.map