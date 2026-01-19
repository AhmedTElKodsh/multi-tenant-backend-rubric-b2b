/**
 * Order Status Enum
 * Strictly ordered per the Roadmap and BRD.
 */
export declare enum OrderStatus {
    PLACED = "Placed",
    CONFIRMED = "Confirmed",
    PROCESSING = "Processing",
    DISPATCHED = "Dispatched",
    DELIVERED = "Delivered",
    CANCELED = "Canceled"
}
export declare class OrderService {
    /**
     * transitionStatus
     *
     * Driving Logic:
     * 1. Authorization: Checks if the user's role is allowed to trigger the target status.
     * 2. State Validation: Checks if the transition from current -> new is logically valid.
     * 3. Inventory Side Effects: Calls inventory decrement on 'Confirmed'.
     *
     * @param tenantSchema - The tenant's isolated schema name.
     * @param orderId - UUID of the order.
     * @param newStatus - Target status from OrderStatus enum.
     * @param userRole - Role of the authenticated user.
     */
    static transitionStatus(tenantSchema: string, orderId: string, newStatus: OrderStatus, userRole: string): Promise<any>;
    /**
     * createOrder
     *
     * Driving Logic:
     * 1. Credit Validation: Checks if the total order value exceeds the client's credit limit.
     * 2. Stock Validation: Verifies that all requested quantities are available.
     * 3. Atomic Insertion: Creates both the order and order_items records in one transaction.
     *
     * @param tenantSchema - Tenant's isolated schema name.
     * @param clientId - UUID of the client placing the order.
     * @param items - List of product IDs and quantities.
     */
    static createOrder(tenantSchema: string, clientId: string, items: {
        productId: string;
        qty: number;
    }[]): Promise<any>;
    /**
     * adjustInventoryForOrder
     *
     * Driving Logic: Iterates through order items and updates product stock levels.
     */
    private static adjustInventoryForOrder;
}
//# sourceMappingURL=OrderService.d.ts.map