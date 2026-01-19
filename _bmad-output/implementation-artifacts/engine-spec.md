# Engine Specification: Step 3 (The Workflow)
**Project:** SaaS B2B Multi-Tenant Platform
**Product Manager:** John
**Developer:** Backend Team

## 1. Fixed State Machine (Order Lifecycle)
We are implementing a **Rigid Transition Model**. No skipping steps.

| Current State | Next State | Triggered By | Logic / Validation |
| :--- | :--- | :--- | :--- |
| **Placed** | `Confirmed` | **Account Manager** | Validate Client Credit Limit. Decrement Inventory. |
| **Confirmed** | `Processing` | **Warehouse** | Warehouse acknowledges receipt. |
| **Processing** | `Dispatched` | **Warehouse** | Assign Driver. |
| **Dispatched** | `Delivered` | **Driver** | **MANDATORY:** Proof of Delivery (PoD) file uploaded. |
| *(Any)* | `Canceled` | **AM / Admin** | Increment Inventory (if previously Confirmed). |

### Role Overrides
*   **Tenant Admin** can force *any* transition (except to `Delivered` without PoD) for emergency fixes.
*   **Driver** can ONLY see/act on orders assigned to them.

## 2. API Specification

### `POST /orders` (Place Order)
*   **Actor:** Client
*   **Body:** `{ "items": [{ "sku": "abc", "qty": 10 }] }`
*   **Logic:**
    1.  Check `products.inventory_flags` (Is it in stock?).
    2.  Check `client.credit_limit` vs `client.current_balance + order_total`.
    3.  If fail -> Return 400 (Credit Limit Exceeded / Out of Stock).
    4.  If pass -> Create Order (`status: Placed`).

### `PATCH /orders/:id/status` (Transition)
*   **Actor:** AM, Warehouse, Driver
*   **Body:** `{ "status": "Confirmed", "meta": { ... } }`
*   **Logic:**
    1.  **Load Order:** Get current status.
    2.  **Validate Transition:** Is `Current -> New` allowed in the table above?
    3.  **Validate Permission:** Does `User.Role` have permission for this specific transition?
    4.  **Side Effects:**
        *   If `New == Confirmed`: Call `InventoryService.decrement()`.
        *   If `New == Delivered`: Check `meta.proof_url` exists.
    5.  **Commit:** Update DB.

### `POST /orders/:id/assign` (Dispatch Logic)
*   **Actor:** Warehouse / Admin
*   **Body:** `{ "driver_id": "uuid" }`
*   **Logic:**
    *   Only allowed if status is `Processing` or `Dispatched`.
    *   Updates `orders.driver_id`.

## 3. Inventory Logic
*   **Reservation Point:** Inventory is **Hard Decremented** at `Confirmed` status.
*   **Why?** "Placed" orders are just requests. We don't want to block stock for other paying customers until the Account Manager says "Yes, this client is good for the money."
*   **Cancellation:** If an order moves from `Confirmed/Processing/Dispatched` -> `Canceled`, we must **Increment** the inventory back.
