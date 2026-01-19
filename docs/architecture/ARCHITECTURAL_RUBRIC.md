# SaaS Multi-Tenant B2B Architecture: The Rubric
**Status:** Living Document
**Version:** 1.0.0
**Author:** BMad Master (Agent)

---

## 1. The Philosophy: "The Glass Walls"
The core philosophy of this architecture is **Strict Isolation with Shared Efficiency**. 
*   **"Glass Walls":** Tenants operate in transparent silos. They can see everything in their world, but nothing in their neighbor's. The System Admin sees through all walls.
*   **"The Rubber Stamp":** We do not build tenants; we *imprint* them. Every tenant is an identical clone of a master template, ensuring consistency and ease of maintenance.

---

## 2. The Logic: Architectural Pillars

### A. Data Isolation Strategy (The Database)
**Decision:** **Schema-Per-Tenant** (PostgreSQL)
*   **Why?** B2B clients require strict data guarantees. Row-level security (RLS) is prone to developer error (missing a `WHERE` clause = data leak). Schemas provide a physical namespace barrier.
*   **Mechanism:** 
    *   `public` schema = Registry (Tenants, Subdomains).
    *   `tenant_acme` schema = Data (Orders, Users, Products).
*   **The "Rubber Stamp" (Provisioning):**
    *   A `template_schema` (or DDL script) serves as the DNA.
    *   Provisioning = `CREATE SCHEMA` + `Run DDL` + `Seed Data`.

### B. Request Context Strategy (The Gateway)
**Decision:** **Transaction-Scoped Context Switching**
*   **Logic:** We never set tenancy globally or on a connection pool level. We set it *inside* the transaction block of a specific request.
*   **Safety:** `SET LOCAL search_path` ensures that even if a connection is returned to the pool dirty, the next request cannot access the previous tenant's data because the transaction commit/rollback clears the state.

### C. Workflow Strategy (The Engine)
**Decision:** **Rigid State Machine (MVP) -> Configurable Engine (Future)**
*   **Current Logic:** Hardcoded transitions (`Placed` -> `Confirmed`).
*   **Critique:** High stability, low flexibility.
*   **Future Logic:** "Transition Table" in DB allowing tenants to enable/disable steps (e.g., skip `Processing` step).

---

## 3. Visual Architecture (Mind Maps & Flows)

### A. The Request Lifecycle (Sequence Diagram)
```mermaid
sequenceDiagram
    participant User
    participant Middleware (Gateway)
    participant App (Controller)
    participant DB (Connection Pool)

    User->>Middleware: GET /orders (Host: acme.app.com)
    Middleware->>DB: SELECT schema FROM tenants WHERE subdomain='acme'
    DB-->>Middleware: Returns 'tenant_acme'
    Middleware->>App: Forward Request (Context: tenant_acme)
    
    App->>DB: BEGIN TRANSACTION
    App->>DB: SET LOCAL search_path TO 'tenant_acme', public
    App->>DB: SELECT * FROM orders
    DB-->>App: Returns Acme's Orders ONLY
    App->>DB: COMMIT (Context Cleared)
    App-->>User: JSON Response
```

### B. The Provisioning Flow ("The Rubber Stamp")
```mermaid
graph LR
    A[New Sign-Up] --> B(Provisioning Service);
    B --> C{Subdomain Valid?};
    C -- No --> D[Error];
    C -- Yes --> E[Generate Schema Name];
    E --> F[CREATE SCHEMA tenant_xyz];
    F --> G[Run DDL (Tables)];
    G --> H[Seed Data (Roles/Flags)];
    H --> I[Register in Public.Tenants];
    I --> J[Ready];
```

### C. System Components Mind Map
```text
ROOT: SaaS Platform
│
├── INFRASTRUCTURE
│   ├── PostgreSQL (Multi-Schema)
│   ├── Redis (Tenant Resolution Cache)
│   └── S3 (Proof of Delivery Storage)
│
├── GATEWAY LAYER
│   ├── Subdomain Resolver (Host Header Analysis)
│   ├── JWT Auth (Tenant-Aware Tokens)
│   └── Rate Limiter (Per-Tenant Quotas)
│
├── DATA LAYER
│   ├── Provisioner (The "Hand" - Creates Schemas)
│   ├── Migrator (The "Maintenance" - Updates All Schemas)
│   └── Connection Pooler (The "Pipe" - Transaction Scoped)
│
└── CLIENT LAYER
    ├── Dashboard (Next.js - Dynamic Branding)
    └── Mobile App (React Native - Offline Sync)
```

---

## 4. Re-Evaluation & Brainstorming (The Review)

### Critique of Current Implementation (`TECHNICAL_BIBLE.md`)
1.  **Strength:** The **Isolation Logic** (Step 2) is world-class. Using `SET LOCAL` is the most secure way to handle schema switching in Node.js/Postgres.
2.  **Weakness:** The **State Machine** (Step 3) is brittle.
    *   *Risk:* If a client needs a "Quotation" step before "Placed", the code must change.
    *   *Correction:* We should eventually move `VALID_TRANSITIONS` from a `const` object in TypeScript to a database table `tenant_template.workflow_config`.
3.  **Gap:** **Cross-Tenant Analytics**.
    *   *Observation:* With isolated schemas, running a query like "Total GMV across all tenants" is hard.
    *   *Solution:* We need a "Data Lake" approach or a separate "Analytics Service" that listens to events and aggregates them into a central `analytics` schema.

### Strategic Recommendations
1.  **Immediate:** Stick to the Hardcoded State Machine for MVP delivery (speed > flexibility).
2.  **Short-term:** Implement "Feature Flags" in the `public.tenants` table to toggle features (e.g., `has_loyalty`, `has_complex_workflow`) without changing code.
3.  **Long-term:** Build a "Workflow Editor" UI that modifies the `workflow_config` table.

---

## 5. Summary
The current trajectory defined in `TECHNICAL_BIBLE.md` is **Architecturally Sound** for the Data and Security layers. The logic prioritizes safety (isolation) over flexibility, which is the correct trade-off for an MVP B2B platform. The only major area for "Rethinking" is the rigidity of the Order Workflow, which should be abstracted in Phase 2.
