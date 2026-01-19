# Mobile Specification: Step 5 (The Extension)
**Project:** SaaS B2B Multi-Tenant Platform
**Specialist:** Mobile Team
**Stack:** React Native, WatermelonDB, Expo

## 1. Offline-First Architecture
We will use **WatermelonDB** (SQLite wrapper) because it supports "lazy loading" (critical for large product catalogs) and has a built-in Sync Engine.

### Local Schema (Client-Side)
This mirrors the Server Schema but is optimized for the specific user role (Driver).
*   `orders` (Only assigned orders).
*   `products` (Full catalog for reference, or just line items).
*   `sync_queue` (Stores pending offline actions).

## 2. The Sync Protocol (Delta Sync)
We minimize data usage by only syncing what changed.

### A. The PULL Strategy (Server -> App)
*   **Endpoint:** `GET /sync/pull?last_pulled_at=123456789`
*   **Logic:**
    1.  Server checks `audit_logs` or `updated_at` columns in the `tenant_schema`.
    2.  Returns JSON:
        ```json
        {
          "changes": {
            "orders": { "created": [], "updated": [...], "deleted": [] }
          },
          "timestamp": 123456999
        }
        ```
    3.  App applies changes to WatermelonDB.

### B. The PUSH Strategy (App -> Server)
*   **Endpoint:** `POST /sync/push`
*   **Logic:**
    1.  App sends the "Action Queue" (e.g., Status Updates).
    2.  Server replays actions against the "Fixed State Machine."
    3.  **Conflict Resolution:**
        *   If Server says "Order Canceled" but Driver says "Delivered" -> Server Wins (Driver gets error notification).
        *   Standard "Last Write Wins" for simple field edits.

## 3. Proof of Delivery (The Blob Problem)
Uploading 5MB images on Edge network is unreliable.

**Strategy: Background Uploader with Presigned URLs**
1.  **Driver:** Takes photo (Offline). App saves path locally.
2.  **Network Returns:**
    *   App requests `GET /orders/:id/presigned-upload-url`.
    *   Server returns S3 URL.
    *   App uploads directly to S3 (Background Task).
    *   On success, App adds "Update Order Status to Delivered" to the `sync_queue`.

## 4. Tenant Context
The Mobile App must know *who* it belongs to.
*   **Login Flow:** User enters "Company Code" (Subdomain) -> App configures `axios` base URL to `company.app.com` -> Gateway Middleware handles the routing.
