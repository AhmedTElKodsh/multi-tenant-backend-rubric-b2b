"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRole = exports.OrderStatus = void 0;
// Order Status Enum - matches backend OrderService
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PLACED"] = "Placed";
    OrderStatus["CONFIRMED"] = "Confirmed";
    OrderStatus["PROCESSING"] = "Processing";
    OrderStatus["DISPATCHED"] = "Dispatched";
    OrderStatus["DELIVERED"] = "Delivered";
    OrderStatus["CANCELED"] = "Canceled";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
// User Role Enum
var UserRole;
(function (UserRole) {
    UserRole["ACCOUNT_MANAGER"] = "Account Manager";
    UserRole["WAREHOUSE_CONTROLLER"] = "Warehouse Controller";
    UserRole["DRIVER"] = "Driver";
    UserRole["TENANT_ADMIN"] = "Tenant Admin";
})(UserRole || (exports.UserRole = UserRole = {}));
//# sourceMappingURL=index.js.map