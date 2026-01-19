"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Table = Table;
exports.TableHeader = TableHeader;
exports.TableBody = TableBody;
exports.TableRow = TableRow;
exports.TableCell = TableCell;
exports.TableHead = TableHead;
const utils_1 = require("@/lib/utils");
function Table({ className, ...props }) {
    return (<div className="overflow-x-auto">
      <table className={(0, utils_1.cn)('min-w-full divide-y divide-gray-200 dark:divide-gray-700', className)} {...props}/>
    </div>);
}
function TableHeader({ className, ...props }) {
    return (<thead className={(0, utils_1.cn)('bg-gray-50 dark:bg-gray-900', className)} {...props}/>);
}
function TableBody({ className, ...props }) {
    return (<tbody className={(0, utils_1.cn)('bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700', className)} {...props}/>);
}
function TableRow({ className, ...props }) {
    return <tr className={(0, utils_1.cn)('hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors', className)} {...props}/>;
}
function TableCell({ className, ...props }) {
    return (<td className={(0, utils_1.cn)('px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100', className)} {...props}/>);
}
function TableHead({ className, ...props }) {
    return (<th className={(0, utils_1.cn)('px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider', className)} {...props}/>);
}
//# sourceMappingURL=Table.js.map