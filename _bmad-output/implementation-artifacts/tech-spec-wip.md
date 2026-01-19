---
title: 'Account Manager Dashboard'
slug: 'account-manager-dashboard'
created: '2026-01-14'
status: 'in-progress'
stepsCompleted: [1]
tech_stack: []
files_to_modify: []
code_patterns: []
test_patterns: []
---

# Tech-Spec: Account Manager Dashboard

**Created:** 2026-01-14

## Overview

### Problem Statement

Account Managers (AMs) need a mobile-first dashboard for the Tenant Stamp platform to close deals faster during client meetings. Currently, AMs lack immediate access to pending orders, client summaries, and quick action capabilities while on-site with clients, resulting in delays between order placement ("Placed") and confirmation ("Confirmed"). Research shows AMs are the primary revenue-driving user persona, requiring a focused, high-velocity interface optimized for field use.

### Solution

Build a standalone Next.js frontend application (App Router) that provides a mobile-first, Account Manager-focused dashboard. The dashboard will integrate with the existing Express/Node.js backend via REST API calls, implementing pending order management, client summaries, order approval/rejection workflows, and subdomain-based tenant routing. React Query will handle data fetching with polling for real-time updates. Authentication will use JWT tokens (mocked for MVP). The design follows card-based layouts on mobile and table layouts on desktop.

### Scope

**In Scope:**
- Dashboard home page displaying pending orders in card-based layout (mobile) / table layout (desktop)
- Order detail page with approve/reject actions for Account Manager role
- Client summary page showing account status, order history, and key metrics
- Subdomain routing via Next.js middleware (rewriting `subdomain.domain.com/path` to `/_sites/subdomain/path`)
- JWT authentication with middleware token validation (mock auth for MVP)
- Mobile-first responsive design with large touch targets (44px minimum)
- Integration with existing Express backend APIs (Orders, Clients, Notifications)
- Real-time status updates via React Query polling (auto-refresh every 30 seconds)
- Tailwind CSS styling with CSS variables for tenant branding customization

**Out of Scope:**
- Warehouse Manager dashboard (Phase 2)
- Admin settings and configuration panels
- Buyer-facing interfaces
- WebSocket or Server-Sent Events real-time updates (Phase 2)
- Offline read-only mode (future iteration)
- Advanced analytics and reporting
- Slack/Teams notification integration (Phase 3)

## Context for Development

### Codebase Patterns

**Existing Backend Architecture:**
- **Express/Node.js Backend**: RESTful API with TypeScript
- **Database**: PostgreSQL with schema-per-tenant multi-tenant architecture
- **OrderService** (`src/services/OrderService.ts`): Implements rigid state machine with role-based permissions
  - Account Manager role can transition: Placed → Confirmed, Placed → Canceled
  - Valid transitions enforced via `VALID_TRANSITIONS` map
  - `createOrder()` method validates stock and credit limits
  - `transitionStatus()` method handles state changes with side effects (inventory adjustment)
- **TenantResolver** (`src/middleware/tenantResolver.ts`): Express middleware for subdomain resolution
  - Parses subdomain from host header
  - In-memory caching for tenant metadata
  - Injects `req.tenantSchema` for downstream DB operations
  - Returns 404 for unregistered tenants, 403 for suspended tenants

**Frontend Technology Stack:**
- **Framework**: Next.js 14+ with App Router (app directory structure)
- **Styling**: Tailwind CSS with CSS variables for tenant branding
- **State Management**: React Query (@tanstack/react-query) for server state
- **HTTP Client**: Axios for API calls to Express backend
- **Authentication**: JWT tokens stored in cookies/HttpOnly
- **TypeScript**: Full TypeScript coverage for type safety

**Design System Principles:**
- **Mobile-First**: Design for mobile (<768px) first, enhance for desktop
- **Touch Targets**: Minimum 48px height, 44px width for interactive elements
- **Typography**: Base font size 16px+ for readability
- **Spacing**: 16px margins, 8px padding
- **Color System**: Primary Blue (#007BFF), Urgent Red (#DC3545), Success Green (#28A745)
- **Card Layout**: Single column, full-width cards on mobile
- **Table Layout**: Responsive tables on desktop with horizontal scroll on mobile

### Files to Reference

| File | Purpose |
| ---- | ------- |
| `D:\AI\Gentech\B2B\ux-design-document.md` | UX design principles, mobile responsiveness guidelines, interaction patterns |
| `D:\AI\Gentech\B2B\dashboard-home.excalidraw` | Wireframe for dashboard home screen (pending orders widget, client summary widget, quick actions) |
| `D:\AI\Gentech\B2B\order-detail.excalidraw` | Wireframe for order detail view (approve/reject buttons, order history, status progression) |
| `D:\AI\Gentech\B2B\client-summary.excalidraw` | Wireframe for client summary page (account info, order history, key metrics) |
| `D:\AI\Gentech\B2B\_bmad-output\planning_artifacts\prd.md` | Product Requirements Document with user stories and acceptance criteria |
| `D:\AI\Gentech\B2B\_bmad-output\planning_artifacts\research\tenant-stamp-platform-validation-research-2026-01-14.md` | Research validation confirming AM as primary user, mobile-first design priority |
| `D:\AI\Gentech\B2B\src\services\OrderService.ts` | Backend OrderService API contract (methods, request/response shapes, error handling) |
| `D:\AI\Gentech\B2B\src\middleware\tenantResolver.ts` | Backend tenant resolution logic (subdomain parsing, caching, validation) |
| `D:\AI\Gentech\B2B\src\db.ts` | Database connection utility for understanding tenant context switching |

### Technical Decisions

**1. Backend API Integration Strategy**
- **Decision**: Next.js frontend calls existing Express APIs directly via Axios
- **Rationale**: Dashboard is frontend-only; existing backend services are production-ready
- **Implementation**: Create API client wrapper (e.g., `lib/api-client.ts`) with base URL configuration, request/response interceptors for auth headers and error handling

**2. Subdomain Routing Architecture**
- **Decision**: Next.js handles subdomain routing independently using middleware rewriting
- **Implementation Pattern**:
  - Middleware in `middleware.ts` extracts subdomain from request host
  - Rewrite URLs: `subdomain.domain.com/path` → `/_sites/subdomain/path`
  - App Router structure: `app/_sites/[subdomain]/page.tsx` for tenant-specific pages
  - Subdomain passed to API calls as header or query parameter
- **Rationale**: Independent deployment from Express backend; follows Next.js multi-tenant patterns

**3. Authentication Approach**
- **Decision**: Implement JWT authentication with middleware token validation (mock auth for MVP)
- **Implementation Pattern**:
  - Backend: Create `/api/auth/login` endpoint returning JWT token (mock: accept any credentials, return token with role)
  - Frontend: Auth provider (Context) stores token in cookies (HttpOnly for security)
  - Middleware: Validate JWT token, redirect to login if invalid
  - Role-based access: Token payload includes user role (Account Manager)
- **MVP Simplification**: Mock login accepts email/password, returns hardcoded JWT for testing
- **Rationale**: TSEC-003 critical issue identified; MVP needs functional auth system but can defer production-grade security

**4. Real-time Updates Strategy**
- **Decision**: React Query polling for MVP simplicity
- **Implementation Pattern**:
  - Configure `refetchInterval: 30000` (30 seconds) for order status queries
  - Use `useQuery` hooks with enabled flag for conditional fetching
  - Implement manual refresh via "Pull to Refresh" gesture or button
- **Future (Phase 2)**: WebSocket or Server-Sent Events for live updates
- **Rationale**: Simpler implementation, sufficient for AM workflow (4-hour average Placed → Confirmed window)

**5. State Management Strategy**
- **Decision**: React Query for server state, React Context for client state
- **Implementation Pattern**:
  - Server state: Orders, clients, notifications (managed by React Query)
  - Client state: Auth token, user role, current tenant (managed by Context)
  - Local state: Form inputs, UI toggles (managed by useState)
- **Rationale**: React Query provides caching, refetching, synchronization out-of-the-box; Context sufficient for minimal client state

**6. Component Architecture**
- **Decision**: Atomic design pattern with reusable components
- **Implementation Pattern**:
  - `components/ui/`: Base UI components (Button, Card, Table, Badge)
  - `components/dashboard/`: Dashboard-specific components (PendingOrderCard, ClientSummaryWidget, OrderDetailPanel)
  - `components/layout/`: Layout components (Header, Navigation, MobileBottomNav)
  - `app/_sites/[subdomain]/`: Page components (page.tsx for each route)
- **Rationale**: Reusability, maintainability, clear separation of concerns

**7. Branding Engine**
- **Decision**: CSS variables for tenant customization
- **Implementation Pattern**:
  - Define CSS custom properties for colors, fonts, spacing
  - Fetch tenant branding config from backend (`/api/tenant/branding`)
  - Apply variables to `<body>` or root element
  - Tailwind utility classes reference CSS variables (e.g., `bg-primary`)
- **Rationale**: Clean separation of branding logic; zero-build rebranding via API

**8. Mobile-First Design Implementation**
- **Decision**: Progressive enhancement from mobile to desktop
- **Implementation Pattern**:
  - Base styles for mobile (<768px)
  - `md:` breakpoint for desktop (≥768px)
  - Use Tailwind's responsive prefixes: `w-full md:w-auto`, `flex-col md:flex-row`
  - Test on mobile viewport first; desktop as enhancement
- **Rationale**: AMs are primary users and work in the field; mobile experience is critical

## Implementation Plan

### Tasks

*(Tasks will be populated in Step 3 after investigation)*

### Acceptance Criteria

*(Acceptance criteria will be populated in Step 3 after investigation)*

## Additional Context

### Dependencies

**Frontend Dependencies (to be installed):**
- `next`: React framework with App Router
- `react`, `react-dom`: React library
- `@tanstack/react-query`: Data fetching and caching
- `axios`: HTTP client for API calls
- `tailwindcss`, `autoprefixer`, `postcss`: CSS framework
- `clsx`, `tailwind-merge`: Utility class management
- `lucide-react`: Icon library
- `date-fns`: Date formatting
- `jsonwebtoken`: JWT validation (middleware)
- `js-cookie`: Cookie management (client-side)
- `@types/*`: TypeScript type definitions

**Backend Dependencies (existing):**
- Express server running on port 3000 (or configured port)
- PostgreSQL database with schema-per-tenant architecture
- OrderService API endpoints:
  - `GET /api/orders` - List orders (with filters: status=Placed)
  - `GET /api/orders/:id` - Get order details
  - `POST /api/orders` - Create new order
  - `PATCH /api/orders/:id/status` - Transition order status
- Client Service API endpoints (to be verified):
  - `GET /api/clients` - List clients
  - `GET /api/clients/:id` - Get client details
- Notification Service API endpoints (to be verified):
  - `GET /api/notifications` - List notifications
  - `PATCH /api/notifications/:id/read` - Mark notification as read

**External Services:**
- Notification Service running on port 3001 (for push notifications - Phase 2)

### Testing Strategy

**Unit Testing:**
- Component testing with React Testing Library
- Test rendering, user interactions, accessibility
- Mock API responses with MSW (Mock Service Worker)

**Integration Testing:**
- Test API client integration with mock backend
- Test subdomain routing middleware
- Test authentication flow

**E2E Testing:**
- Playwright for end-to-end scenarios
- Test mobile and desktop viewports
- Test authentication, order approval, client summary navigation

**Manual Testing:**
- Mobile device testing (iOS Safari, Chrome Mobile, Samsung Internet)
- Desktop browser testing (Chrome, Firefox, Safari, Edge)
- Subdomain routing with multiple tenants

### Notes

**Architecture Notes:**
- This dashboard is a **frontend-only Next.js application** that calls the existing Express backend
- Subdomain routing is handled independently by Next.js middleware, not by Express tenantResolver
- Authentication is mocked for MVP; production-grade security is deferred (TSEC-003 tracking)
- React Query polling provides sufficient real-time updates for MVP (< 4-hour order processing window)

**Known Issues/Risks:**
- No existing authentication system in backend (TSEC-003 critical issue)
- Requires additional backend API endpoints (Client Service, Notification Service) to be verified/created
- Subdomain routing implementation needs coordination with DNS configuration

**Success Metrics (from PRD):**
- Dashboard home loads in < 2 seconds on mobile 3G connection
- Average order processing time (Placed → Confirmed) < 4 hours
- Mobile adoption rate: > 80% of AMs use dashboard daily
- 95% of order approvals completed within dashboard

**Research Validation:**
- Account Manager is confirmed as primary dashboard user (medium-high confidence)
- Mobile-first design with card-based layouts is validated
- Push + In-App notifications recommended (Phase 2)
- Schema-per-tenant architecture optimal for 10-1,000 tenants
