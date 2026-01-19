# Project Navigation Guide

> **Quick Reference**: How to find anything in this codebase

---

## 🎯 I Want To...

### Get Started

- **Set up locally** → [docs/setup/GETTING_STARTED.md](docs/setup/GETTING_STARTED.md)
- **Understand the architecture** → [docs/architecture/TECHNICAL_BIBLE.md](docs/architecture/TECHNICAL_BIBLE.md)
- **See what's been built** → [PROGRESS-REPORT.md](PROGRESS-REPORT.md)
- **Deploy to production** → [docs/setup/DEPLOYMENT.md](docs/setup/DEPLOYMENT.md)

### Work on Features

- **Add a new API endpoint** → `apps/backend/src/api/routes/`
- **Modify the dashboard** → `apps/dashboard/src/app/`
- **Change notification logic** → `apps/notification-service/src/services/`
- **Update database schema** → `database/migrations/`

### Understand the System

- **How multi-tenancy works** → [docs/architecture/ARCHITECTURAL_RUBRIC.md](docs/architecture/ARCHITECTURAL_RUBRIC.md)
- **Order state machine** → [docs/workflows/order-lifecycle.md](docs/workflows/order-lifecycle.md)
- **Tenant provisioning** → [docs/workflows/provisioning.md](docs/workflows/provisioning.md)
- **Notification flow** → [docs/workflows/notification-flow.md](docs/workflows/notification-flow.md)

### Debug Issues

- **Backend not starting** → Check `apps/backend/package.json` and `.env`
- **Dashboard shows 404** → See [apps/dashboard/LOCAL_SETUP_GUIDE.md](apps/dashboard/LOCAL_SETUP_GUIDE.md)
- **Database errors** → Check `DATABASE_URL` in `.env`
- **Subdomain routing fails** → Configure hosts file (see Quick Start)

---

## 📂 Directory Guide

### `/apps` - Application Code

**Where the actual applications live**

```
apps/
├── dashboard/              # Next.js frontend for Account Managers
│   ├── src/app/           # Pages (App Router)
│   ├── src/components/    # React components
│   ├── src/hooks/         # Custom hooks (useOrders, useClients)
│   ├── src/lib/           # API client, auth context, utilities
│   └── middleware.ts      # Subdomain routing logic
│
├── backend/               # Express API server
│   ├── src/api/routes/   # API endpoints (orders, clients, auth)
│   ├── src/services/     # Business logic (OrderService, ProvisioningService)
│   ├── src/middleware/   # Express middleware (tenantResolver, auth)
│   └── src/db.ts         # Database connection and context switching
│
└── notification-service/  # Microservice for notifications
    ├── src/routes/       # Notification endpoints
    ├── src/services/     # Notification logic (email, push, SMS)
    └── src/index.js      # WebSocket server
```

**When to edit:**

- Adding features → Edit the relevant app
- Fixing bugs → Find the component/service responsible
- Changing UI → `apps/dashboard/src/`
- Changing API → `apps/backend/src/api/`

---

### `/database` - Database Management

**Schema definitions, migrations, and seed data**

```
database/
├── migrations/           # SQL migration files (timestamped)
│   ├── 001_create_public_schema.sql
│   ├── 002_create_tenant_template.sql
│   └── 003_add_notifications.sql
│
└── seeds/               # Sample data for development
    ├── tenants.sql      # Sample tenants
    ├── users.sql        # Sample users
    └── orders.sql       # Sample orders
```

**When to edit:**

- Adding tables → Create new migration in `migrations/`
- Changing schema → Create migration (never edit old ones!)
- Adding test data → Edit files in `seeds/`

---

### `/scripts` - Utility Scripts

**Automation scripts for common tasks**

```
scripts/
├── init_db.ts           # Initialize database (run once)
├── provision_test.ts    # Test tenant provisioning
└── seed_local.ts        # Seed local development data
```

**When to run:**

- First time setup → `npm run db:init`
- Need test data → `npm run db:seed`
- Testing provisioning → `tsx scripts/provision_test.ts`

---

### `/docs` - Documentation

**All project documentation organized by category**

```
docs/
├── architecture/                    # System design documents
│   ├── TECHNICAL_BIBLE.md          # Implementation history
│   ├── ARCHITECTURAL_RUBRIC.md     # Design philosophy
│   └── data-flow-diagrams/         # Visual diagrams
│
├── workflows/                       # Process documentation
│   ├── order-lifecycle.md          # Order state machine
│   ├── provisioning.md             # Tenant creation process
│   └── notification-flow.md        # Notification system
│
├── setup/                          # Setup and deployment guides
│   ├── GETTING_STARTED.md          # Complete setup guide
│   ├── LOCAL_SETUP.md              # Local development
│   └── DEPLOYMENT.md               # Production deployment
│
└── api/                            # API documentation
    ├── orders.md                   # Orders API reference
    ├── clients.md                  # Clients API reference
    ├── auth.md                     # Authentication API
    └── notifications.md            # Notifications API
```

**When to read:**

- Understanding architecture → `architecture/`
- Learning workflows → `workflows/`
- Setting up → `setup/`
- Using APIs → `api/`

---

### `/.ai-agents` - AI Agent Configurations

**AI assistant configurations for various platforms**

```
.ai-agents/
├── bmad/                           # BMAD framework agents
│   ├── core/                       # Core orchestration agents
│   ├── bmm/                        # Build & Manage Module
│   ├── bmb/                        # Builder Module (scaffolding)
│   └── cis/                        # Creative Innovation Suite
│
└── platform-specific/              # Platform-specific configs
    ├── cursor/                     # Cursor IDE
    ├── claude/                     # Claude Desktop
    ├── windsurf/                   # Windsurf
    └── gemini/                     # Google Gemini
```

**When to use:**

- Working with AI assistants → Load relevant agent config
- Creating new workflows → Use BMAD framework
- Platform-specific features → Check platform folder

---

## 🔍 Finding Specific Things

### API Endpoints

| Endpoint                   | File                                                    | Purpose             |
| -------------------------- | ------------------------------------------------------- | ------------------- |
| `POST /api/auth/login`     | `apps/backend/src/api/routes/auth.ts`                   | User authentication |
| `GET /orders`              | `apps/backend/src/api/routes/orders.ts`                 | List orders         |
| `PATCH /orders/:id/status` | `apps/backend/src/api/routes/orders.ts`                 | Update order status |
| `GET /clients/:id`         | `apps/backend/src/api/routes/clients.ts`                | Get client details  |
| `POST /notifications`      | `apps/notification-service/src/routes/notifications.js` | Send notification   |

### React Components

| Component             | File                                                              | Purpose             |
| --------------------- | ----------------------------------------------------------------- | ------------------- |
| `PendingOrderCard`    | `apps/dashboard/src/components/dashboard/PendingOrderCard.tsx`    | Order card display  |
| `ClientSummaryWidget` | `apps/dashboard/src/components/dashboard/ClientSummaryWidget.tsx` | Client stats widget |
| `MobileNav`           | `apps/dashboard/src/components/layout/MobileNav.tsx`              | Mobile navigation   |
| `Card`                | `apps/dashboard/src/components/ui/Card.tsx`                       | Base card component |
| `Badge`               | `apps/dashboard/src/components/ui/Badge.tsx`                      | Status badge        |

### Services (Business Logic)

| Service               | File                                                            | Purpose                     |
| --------------------- | --------------------------------------------------------------- | --------------------------- |
| `OrderService`        | `apps/backend/src/services/OrderService.ts`                     | Order state machine         |
| `ProvisioningService` | `apps/backend/src/services/ProvisioningService.ts`              | Tenant provisioning         |
| `InventoryService`    | `apps/backend/src/services/InventoryService.ts`                 | Stock management            |
| `NotificationService` | `apps/notification-service/src/services/notificationService.js` | Multi-channel notifications |

### Configuration Files

| File                            | Purpose                                   |
| ------------------------------- | ----------------------------------------- |
| `.env`                          | Environment variables (database, secrets) |
| `tsconfig.json`                 | TypeScript configuration                  |
| `package.json`                  | Root workspace configuration              |
| `apps/dashboard/next.config.ts` | Next.js configuration                     |
| `apps/backend/src/db.ts`        | Database connection settings              |

---

## 🚦 Common Workflows

### Adding a New Feature

1. **Plan** → Document in `docs/workflows/`
2. **Backend** → Add route in `apps/backend/src/api/routes/`
3. **Service** → Add logic in `apps/backend/src/services/`
4. **Frontend** → Add page/component in `apps/dashboard/src/`
5. **Test** → Run locally and verify
6. **Document** → Update API docs in `docs/api/`

### Fixing a Bug

1. **Reproduce** → Follow steps in issue
2. **Locate** → Use this guide to find relevant files
3. **Fix** → Make minimal changes
4. **Test** → Verify fix works
5. **Commit** → Use conventional commit message

### Adding a New Tenant

1. **Run provisioner** → `POST /api/provision` with tenant details
2. **Verify schema** → Check PostgreSQL for new schema
3. **Test access** → Visit `https://newtenant.app.com`
4. **Seed data** → Add sample data if needed

### Deploying Changes

1. **Test locally** → `npm run dev` and verify
2. **Build** → `npm run build`
3. **Run tests** → `npm run test`
4. **Deploy** → Follow [docs/setup/DEPLOYMENT.md](docs/setup/DEPLOYMENT.md)
5. **Verify** → Check production environment

---

## 🆘 Troubleshooting

### "Cannot find module" errors

- **Cause**: Missing dependencies
- **Fix**: Run `npm install` in the relevant app folder

### "Database connection failed"

- **Cause**: Wrong `DATABASE_URL` or database not running
- **Fix**: Check `.env` and verify PostgreSQL is running

### "Subdomain routing not working"

- **Cause**: Hosts file not configured
- **Fix**: See [apps/dashboard/LOCAL_SETUP_GUIDE.md](apps/dashboard/LOCAL_SETUP_GUIDE.md)

### "TypeScript errors"

- **Cause**: Type mismatches or missing types
- **Fix**: Check `tsconfig.json` and run `npm run build`

### "Dashboard shows blank page"

- **Cause**: Backend API not running or wrong URL
- **Fix**: Start backend with `npm run dev` in `apps/backend/`

---

## 📖 Learning Path

### For New Developers

1. **Day 1**: Read [README.md](README.md) and [GETTING_STARTED.md](docs/setup/GETTING_STARTED.md)
2. **Day 2**: Study [TECHNICAL_BIBLE.md](docs/architecture/TECHNICAL_BIBLE.md)
3. **Day 3**: Explore `apps/dashboard/` and run locally
4. **Day 4**: Explore `apps/backend/` and understand API
5. **Day 5**: Make a small change and test it

### For Architects

1. Read [ARCHITECTURAL_RUBRIC.md](docs/architecture/ARCHITECTURAL_RUBRIC.md)
2. Study schema-per-tenant implementation in `apps/backend/src/db.ts`
3. Review state machine in `apps/backend/src/services/OrderService.ts`
4. Understand provisioning in `apps/backend/src/services/ProvisioningService.ts`

### For Frontend Developers

1. Start with `apps/dashboard/README.md`
2. Study component structure in `apps/dashboard/src/components/`
3. Learn API integration in `apps/dashboard/src/hooks/use-api.ts`
4. Understand routing in `apps/dashboard/middleware.ts`

### For Backend Developers

1. Start with `apps/backend/src/index.ts`
2. Study tenant resolution in `apps/backend/src/middleware/tenantResolver.ts`
3. Learn database context switching in `apps/backend/src/db.ts`
4. Review business logic in `apps/backend/src/services/`

---

## 🎓 Key Concepts

### Schema-Per-Tenant

- Each tenant has isolated PostgreSQL schema
- `public` schema stores tenant registry
- `tenant_xxx` schemas store tenant data
- **File**: `apps/backend/src/db.ts`

### Transaction-Scoped Context

- `SET LOCAL search_path` within transactions
- Prevents connection pool pollution
- Auto-resets on commit/rollback
- **File**: `apps/backend/src/db.ts` (runInTenantContext)

### Order State Machine

- Fixed transitions: Placed → Confirmed → Processing → Dispatched → Delivered
- Role-based permissions for each transition
- Inventory decrements on Confirmed
- **File**: `apps/backend/src/services/OrderService.ts`

### Subdomain Routing

- Middleware extracts subdomain from Host header
- Resolves to tenant schema via `public.tenants` table
- Attaches tenant context to request
- **File**: `apps/dashboard/middleware.ts` (frontend), `apps/backend/src/middleware/tenantResolver.ts` (backend)

---

## 📞 Getting Help

- **Documentation**: Check `/docs` folder first
- **Code Comments**: Most files have inline documentation
- **README Files**: Each app has its own README
- **This Guide**: Use Ctrl+F to search for keywords

---

**Last Updated**: January 19, 2026
**Maintained By**: Development Team
