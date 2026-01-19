# PHASE IMPLEMENTATION LOG

## [2026-01-13] Step 1: The Foundation (COMPLETED)
**Goal:** Implement the "Rubber Stamp" provisioning system.
*   **Logic:** Created a `ProvisioningService.ts` that clones a template schema for new tenants.
*   **Key Decision:** Used `fs.readFileSync` + String Replacement to dynamically adapt the migration DDL for new schemas. This ensures that 100% of the table structure and seed data is identical across all tenants.
*   **Outcome:** Verified via `scripts/provision_test.ts`. 'Acme Corp' provisioned with isolated schema `tenant_acme`.

## [2026-01-13] Step 2: The Gateway (COMPLETED)
**Goal:** Build the routing and context-switching layer.
*   **Logic:** 
    1.  `tenantResolver.ts`: Middleware extracts subdomain and resolves `schema_name`.
    2.  `db.ts` (`runInTenantContext`): Uses `SET LOCAL search_path` inside a transaction. 
*   **Key Decision:** Chose `SET LOCAL` within a transaction instead of setting it on the connection level. 
    *   *Why?* `SET LOCAL` automatically resets when the transaction ends (COMMIT/ROLLBACK), making it impossible for a connection to "pollute" the next request with the wrong tenant's data.
*   **Outcome:** Implemented `src/index.ts` with a tenant-aware `/products` route.

## [2026-01-13] Step 3: The Engine (COMPLETED)
**Goal:** Implement the Order State Machine and Inventory Logic.
*   **Logic:** Created `OrderService.ts` to manage the lifecycle of an order.
*   **Key Decision:** 
    *   **Rigid Transitions:** Implemented a `VALID_TRANSITIONS` map to prevent illegal state changes (e.g., from 'Placed' straight to 'Delivered').
    *   **Role Enforcement:** Added `ROLE_PERMISSIONS` check within the service layer to ensure only 'Account Managers' can confirm orders, etc.
    *   **Atomic Inventory:** Inventory is decremented only when status moves to 'Confirmed'. If canceled later, inventory is automatically restored.
*   **Outcome:** API now supports `POST /orders` and `PATCH /orders/:id/status` with full multi-tenant isolation.

---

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
# Foundation Specification: Step 1 (The Rubber Stamp)
**Project:** SaaS B2B Multi-Tenant Platform
**Architect:** Winston

## 1. Schema-Per-Tenant Architecture
Each tenant will reside in its own PostgreSQL schema. This ensures strict data isolation while sharing the same database instance.

### The 'Public' Schema (The Router)
The `public` schema acts as the registry for all tenants.

```sql
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subdomain TEXT UNIQUE NOT NULL,
    schema_name TEXT UNIQUE NOT NULL,
    brand_name TEXT,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast subdomain resolution
CREATE INDEX idx_tenants_subdomain ON public.tenants(subdomain);
```

## 2. The 'Rubber Stamp' Template (The Tenant Schema)
This DDL will be executed for every new schema created.

```sql
-- Core B2B Tables (Stamped into each tenant schema)

CREATE TABLE tenant_template.roles (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    permissions JSONB NOT NULL
);

CREATE TABLE tenant_template.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER REFERENCES tenant_template.roles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tenant_template.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    credit_limit DECIMAL(12,2) DEFAULT 0,
    credit_period_days INTEGER DEFAULT 30,
    is_blocked BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tenant_template.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES tenant_template.clients(id),
    status TEXT NOT NULL DEFAULT 'Placed', -- Placed, Confirmed, Processing, Dispatched, Delivered, Canceled
    total_amount DECIMAL(12,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 3. Seed Data (Fixed Workflows)
These roles are stamped out immediately upon tenant creation.

```sql
INSERT INTO tenant_template.roles (name, permissions) VALUES
('Tenant Admin', '{"all": true}'),
('Account Manager', '{"orders": ["view", "confirm"], "clients": ["view", "approve"]}'),
('Warehouse Controller', '{"orders": ["view", "process", "dispatch"]}'),
('Driver', '{"orders": ["view", "deliver"], "proof": ["upload"]}');
```

## 4. Provisioning Logic (The Hand)
The Provisioning Service will perform these steps:
1.  **Validate** subdomain uniqueness.
2.  **Generate** a unique `schema_name` (e.g., `tenant_01h2...`).
3.  **Execute** `CREATE SCHEMA "tenant_xxxx";`.
4.  **Execute** the DDL and DML scripts within the new schema scope.
5.  **Insert** the record into `public.tenants`.

## 5. Routing Logic (The Ink)
The Application Middleware will:
1.  Extract `subdomain` from the `Host` header.
2.  Query `public.tenants` to find the `schema_name`.
3.  Execute `SET search_path TO "tenant_xxxx", public;` for the connection.
# Gateway Specification: Step 2 (The Routing)
**Project:** SaaS B2B Multi-Tenant Platform
**Architect:** Winston

## 1. Tenant Resolver Middleware
This middleware is the "Gatekeeper." It intercepts every request to determine *which* data the user is trying to access.

### Logic Flow
1.  **Extract Subdomain:** Parse the `Host` header (e.g., `acme.b2b-app.com` -> `acme`).
2.  **Cache Lookup:** Check Redis/Memory for `tenant:acme`.
3.  **DB Lookup (Miss):** If not cached, query `SELECT schema_name, is_active FROM public.tenants WHERE subdomain = 'acme'`.
4.  **Validation:**
    *   If not found -> **404 Not Found**.
    *   If `is_active` is false -> **403 Forbidden** (Account Suspended).
5.  **Context Setting:** Attach `tenant_schema` to the Request Context.

### Pseudo-Code (Node.js/Express Style)
```javascript
async function tenantResolver(req, res, next) {
    const host = req.headers.host;
    const subdomain = host.split('.')[0]; // strictly validation required here

    // 1. Check Cache
    let tenant = await cache.get(`tenant:${subdomain}`);

    // 2. Check Database (Public Schema)
    if (!tenant) {
        tenant = await db.query('SELECT schema_name, is_active FROM public.tenants WHERE subdomain = $1', [subdomain]);
        if (tenant) {
            await cache.set(`tenant:${subdomain}`, tenant, '1h'); // Cache for 1 hour
        }
    }

    // 3. Validate
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    if (!tenant.is_active) return res.status(403).json({ error: 'Tenant account suspended' });

    // 4. Attach to Request
    req.tenantSchema = tenant.schema_name;
    next();
}
```

## 2. Database Connection Strategy
Since we are using **Connection Pooling** (e.g., pg-pool), we cannot "permanently" set the search path on a connection, or Tenant B might accidentally get a connection still pointing to Tenant A.

**Strategy: Transaction-Scoped Context**
Every database interaction must begin by setting the search path *within the transaction*.

```javascript
async function executeQuery(req, sql, params) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        // THE MAGIC: Switch context for this transaction only
        await client.query(`SET search_path TO "${req.tenantSchema}", public`);
        
        // Execute the actual business logic
        const result = await client.query(sql, params);
        
        await client.query('COMMIT');
        return result;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release(); // Returns to pool (search_path resets or is unsafe, hence always setting it on connect)
    }
}
```

## 3. Security Considerations
*   **Sanitization:** The `req.tenantSchema` MUST be strictly validated against the allow-list from the database to prevent SQL injection via the `SET search_path` command.
*   **Public Access:** Routes like `/health` or `/login` (global) must bypass this middleware or operate strictly on the `public` schema.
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
---
stepsCompleted: [1]
inputDocuments: ['b2b questions & inquiries.pdf', 'SaaS MultiTenant - B2B Commerce BRD.docx']
session_topic: 'Implementation Roadmap & Agent Architecture for SaaS B2B ERP'
session_goals: 'Define a logical, step-by-step execution plan for a data-driven multi-tenant architecture using schema-per-tenant isolation, including automated provisioning and migration.'
selected_approach: 'progressive-flow'
techniques_used: ['First Principles Thinking', 'Morphological Analysis', 'SCAMPER Method', 'Decision Tree Mapping']
stepsCompleted: [1, 2]
---

# Brainstorming Session Results

**Facilitator:** Ahmed
**Date:** 2026-01-13

## Session Overview

**Topic:** Implementation Roadmap & Agent Architecture for SaaS B2B ERP
**Goals:** Define a logical, step-by-step execution plan and identify the correct agentic structure to build the multi-tenant platform.

### Context Guidance

Based on the BRD, we are building a "SaaS Multi-Tenant Delivery Platform" with complex requirements including **Strict Data Isolation (Tenant_ID)**, **customizable Approval Chains**, and **Mobile Apps (Driver/Client)**. The user has specifically requested guidance on the "right logic" to build this step-by-step.

### Session Setup

The user has requested a guided approach to structure the project. We will focus on breaking down the monolith BRD into actionable phases (M1-M8) and mapping them to specific AI agents (e.g., Database Architect, Mobile Dev, Backend Logic) to handle the implementation.

## Technique Execution Results

**First Principles Thinking:**

- **Interactive Focus:** Rebuilding architecture from the "truth" of strict schema-per-tenant isolation.
- **Key Breakthroughs:**
    - **Isolation Truth:** "Tenant A must NEVER see Tenant B's data."
    - **Provisioning Truth:** "New tenant = New Schema (automatically)."
    - **Migration Truth:** "1 Migration Script -> N Schemas (simultaneously or batched)."
    - **Concept:** "Rubber Stamp" provisioning - One Codebase + One Template = Infinite Isolated Schemas.
- **User Creative Strengths:** Strong technical intuition for "rubber stamp" templating.
    - **Energy Level:** High technical focus.

### Architect's Report (Foundation for Phase 2)

The `codebase_investigator` confirmed the **Schema-Per-Tenant** approach is optimal for this BRD.
1.  **The Stamp (Template):** Must include **DDL (Structure)** AND **Seed Data (Fixed Roles/Workflows)**.
2.  **The Hand (Provisioner):** A **Separate Microservice** is best for security (isolated superuser permissions).
3.  **The Ink (Routing):** A **Shared `public` Schema** for tenant resolution (`subdomain` -> `schema`).

## Phase 2: Pattern Recognition
**Technique:** Morphological Analysis (Mapping Parameters)

- **The Pattern Challenge:** Mapping the Approval Chain (`Client` -> `AM` -> `Warehouse`) vs. `Tenant Admin Override`.
- **Key Decision:** Hardcoded Logic vs. Generic Workflow Engine?
    - **Context:** BRD Q&A says "Fixed flows and permissions."
    - **Dilemma:** Hardcoding is faster/simpler (MVP) but rigid. Engine is flexible but complex.
    - **Decision:** **Fixed State Machine** (Hardcoded) for MVP.
        - **Why:** Q&A confirms "fixed flows" are acceptable. Reduces complexity significantly.
        - **Strategy:** Build a rigid 3-step state machine now. Defer "Generic Engine" to M7+ or Phase 2.

## Phase 3: Idea Development
**Technique:** SCAMPER Method (Refining Agent Roles)

- **S (Substitute):** "Isolation Guard" instead of generic Backend Dev? (Focus: Security/Tenant_ID checks).
- **C (Combine):** "Sync Protocol Designer" (Mobile + API) for offline-first logic.
- **A (Adapt):** "Template Custodian" to manage the "Rubber Stamp" schema/data state.

### Agent Team Recommendation
- **Product Manager (John):** Define PRD & Approval Chains.
- **System Architect (Winston):** Owner of the Roadmap, Routing logic, and "Rubber Stamp" architecture.
- **Database Specialist:** (New/Specialized) Implements "Template Custodian" (DDL/Provisioning).
- **Mobile Specialist:** (New/Specialized) Implements "Sync Protocol" for Offline Driver App.
- **Security Auditor:** (Persona) Acts as "Isolation Guard" during reviews.

## Phase 4: Action Planning
**Technique:** Decision Tree Mapping (Step-by-Step Roadmap)

- **Logic:** Foundation -> Gateway -> Engine -> UI -> Mobile.
- **Step 1 (The Foundation):** "Rubber Stamp" Template + Provisioning Service. (M1)
- **Step 2 (The Gateway):** Subdomain resolution & Schema Switching Middleware. (M1)
- **Step 3 (The Engine):** Fixed State Machine & Seed Data implementation. (M3)
- **Step 4 (The Interface):** Web Dashboard for Tenant Admins. (M2)
- **Step 5 (The Extension):** Mobile App & Offline Sync Protocol. (M6)

## Technique Execution Results

**First Principles Thinking:**
- **Insight:** Strict Schema-Per-Tenant is the only path to "True" isolation.
- **Concept:** "Rubber Stamp" (Codebase + Template = Infinite Tenants).

**Morphological Analysis:**
- **Decision:** **Fixed State Machine** is superior to a Generic Engine for the MVP phase.

**SCAMPER Method:**
- **Roles:** Defined specialized agents (Database Specialist, Mobile Specialist) instead of generic devs.

**Decision Tree Mapping:**
- **Roadmap:** Defined the 5-step critical path that prioritizes Infrastructure over UI.

## Session Highlights

**User Creative Strengths:** Strong intuition for "Rubber Stamp" architecture and "Step-by-Step" logic.
**AI Facilitation Approach:** Used Progressive Flow to move from abstract truths to a concrete execution plan.
**Breakthrough Moments:**
- Realizing the "Provisioner" needs to be a separate service.
- Deciding to hardcode the workflow to save months of dev time.
- Structuring the team around "Personas" like the "Template Custodian."
**Energy Flow:** High technical engagement, focused on architectural correctness.

## Next Steps
1.  Initialize the project with the **System Architect (Winston)**.
2.  Create the **"Rubber Stamp" Template** (DDL).
3.  Build the **Provisioning Service**.
