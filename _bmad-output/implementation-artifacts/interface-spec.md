# Interface Specification: Step 4 (The Dashboard)
**Project:** SaaS B2B Multi-Tenant Platform
**Tech Stack:** Next.js (App Router preferred), Tailwind CSS, React Query

## 1. Multi-Tenant Frontend Architecture
We will use **Middleware Rewriting** to support subdomain routing while keeping code unified.

*   **URL:** `https://acme.app.com/orders`
*   **Internal Rewrite:** `/_sites/acme/orders`
*   **Benefits:** Clean URLs, shared component library, strict separation of concerns via routing.

### Middleware Logic (Next.js)
```javascript
// middleware.ts
export function middleware(req) {
  const hostname = req.headers.get('host');
  const subdomain = hostname.split('.')[0];
  
  // Rewrite requests to /_sites/[subdomain]
  return NextResponse.rewrite(new URL(`/_sites/${subdomain}${req.nextUrl.pathname}`, req.url));
}
```

## 2. Branding Engine (The Chameleon)
To meet the `< 1.5s` load time requirement, we cannot fetch branding on every page load.

*   **Strategy:** `TenantProvider` + `SWR/ReactQuery` + `CSS Variables`.
*   **Execution:**
    1.  **Server Component (`layout.tsx`):** Fetches tenant config (Logo, Colors) from API during the rewrite.
    2.  **Injection:** Passes config to a Client Component `TenantStyleProvider`.
    3.  **CSS Variables:**
        ```css
        :root {
          --primary-color: {tenant.color};
          --tenant-logo: url({tenant.logo});
        }
        ```
    4.  **Tailwind:** Configured to use `var(--primary-color)`.

## 3. Core Component Map

### A. The Dashboard (`/`)
*   **Widgets:**
    *   `PendingApprovals` (Count of orders in `Placed` state).
    *   `TodaysDeliveries` (Count of `Dispatched`).
    *   `CreditRisk` (Clients near limit).

### B. Order Manager (`/orders`)
*   **View:** Tabular View (Default) + Kanban Board (Toggle).
*   **Columns (Kanban):** `Placed` | `Confirmed` | `Processing` | `Dispatched` | `Delivered`.
*   **Action:** Drag-and-drop triggers the `PATCH /orders/:id/status` endpoint (with validation error handling!).

### C. Client Manager (`/clients`)
*   **Function:**
    *   Create Client (Company Name, Credit Limit).
    *   "Block Button" (Manually trigger the `is_blocked` flag).
    *   Statement View (List of unpaid orders).

## 4. Mobile Responsiveness
Since this dashboard is also for **Account Managers** (who might be on the road), the `OrderList` must be fully responsive (cards on mobile, table on desktop).
