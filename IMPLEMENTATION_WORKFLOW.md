# Implementation Workflow & Tracker
**Status:** Active
**Last Updated:** 2026-01-19

This workflow tracks the remaining steps to reach a functional MVP.

## Phase 1: Foundation Fixes (Immediate)
- [ ] **Fix Build Configuration**
    - [ ] Resolve `verbatimModuleSyntax` issues in `tsconfig.json`.
    - [ ] Ensure `ts-node` works with ESM imports (`.js` extensions) or switch to `tsx`.
- [ ] **Database Seeding**
    - [ ] Create `scripts/seed_local.ts` to populate `public.tenants` and `tenant_template` tables.
    - [ ] Run provisioner for `tenant1` and `tenant2`.

## Phase 2: Core Feature Implementation
- [ ] **Order Management API** (`src/api/routes/orders.ts`)
    - [x] Create Routes (Structure complete)
    - [ ] **Review Logic:** Verify `VALID_TRANSITIONS` enforcement.
    - [ ] **Test:** Unit tests for Order Service.
- [ ] **Notification Service Integration**
    - [ ] Connect `src/api/routes/notifications.ts` to `notification-service` (via Event Bus or HTTP).
    - [ ] Verify WebSocket events for "Order Confirmed".

## Phase 3: Dashboard Integration
- [ ] **Auth Integration**
    - [ ] Connect Frontend Login to `POST /api/auth/login`.
    - [ ] Store JWT in HttpOnly cookie.
- [ ] **Data Fetching**
    - [ ] Replace `mock-data` with SWR/React Query hooks hitting `/api/*`.

## Phase 4: Verification
- [ ] **End-to-End Test**
    - [ ] Tenant A login -> Place Order -> Tenant A View Order.
    - [ ] Tenant B login -> Verify CANNOT see Tenant A order.

## Phase 5: Mobile App (Post-MVP)
- [ ] Setup React Native repo.
- [ ] Implement Offline Sync.
