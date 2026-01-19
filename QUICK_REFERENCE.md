# Quick Reference Card

> **One-page cheat sheet for common tasks**

---

## 🚀 Start Development

```bash
# Terminal 1: Backend
cd apps\backend && npm run dev

# Terminal 2: Notifications
cd apps\notification-service && npm run dev

# Terminal 3: Dashboard
cd apps\dashboard && npm run dev
```

**URLs:**

- Backend API: http://localhost:3000
- Notifications: http://localhost:3001
- Dashboard: http://localhost:3002

---

## 🔐 Login Credentials

```
Email: manager@tenant.com
Password: password123
```

---

## 📁 Where to Find Things

| What                | Where                            |
| ------------------- | -------------------------------- |
| Dashboard pages     | `apps/dashboard/src/app/`        |
| React components    | `apps/dashboard/src/components/` |
| API routes          | `apps/backend/src/api/routes/`   |
| Business logic      | `apps/backend/src/services/`     |
| Database migrations | `database/migrations/`           |
| Documentation       | `docs/`                          |

---

## 🔧 Common Commands

```bash
# Database
npm run db:init        # Initialize database
npm run db:seed        # Add sample data
npm run db:migrate     # Run migrations

# Development
npm run dev            # Start all services
npm run build          # Build all apps
npm run test           # Run tests
npm run lint           # Lint code

# Individual Apps
cd apps/dashboard && npm run dev
cd apps/backend && npm run dev
cd apps/notification-service && npm run dev
```

---

## 🐛 Quick Fixes

### Backend won't start

```bash
cd apps\backend
npm install
npm run build
```

### Dashboard shows blank page

1. Check backend is running (port 3000)
2. Check `.env.local` has correct API URL
3. Clear browser cache (Ctrl+Shift+R)

### Database connection failed

1. Check PostgreSQL is running
2. Verify `DATABASE_URL` in `.env`
3. Test: `psql $DATABASE_URL`

### Port already in use

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F

# Mac/Linux
lsof -i :3000
kill -9 <pid>
```

---

## 📡 API Endpoints

```bash
# Health check
GET http://localhost:3000/health

# Authentication
POST http://localhost:3000/api/auth/login
Body: {"email":"manager@tenant.com","password":"password123"}

# Orders
GET http://localhost:3000/orders
GET http://localhost:3000/orders/:id
POST http://localhost:3000/orders
PATCH http://localhost:3000/orders/:id/status

# Clients
GET http://localhost:3000/clients
GET http://localhost:3000/clients/:id

# Notifications
GET http://localhost:3001/notifications
POST http://localhost:3001/notifications
```

---

## 🗂️ Project Structure

```
apps/
├── dashboard/          # Next.js frontend
├── backend/            # Express API
└── notification-service/  # Notifications

database/
├── migrations/         # SQL migrations
└── seeds/             # Sample data

docs/
├── architecture/      # Design docs
├── workflows/         # Process docs
├── setup/            # Setup guides
└── api/              # API docs

scripts/              # Utility scripts
.ai-agents/           # AI configs
```

---

## 🎯 Key Concepts

**Schema-Per-Tenant**

- Each tenant = isolated PostgreSQL schema
- `public` schema = tenant registry
- `tenant_xxx` = tenant data

**Order States**

```
Placed → Confirmed → Processing → Dispatched → Delivered
                ↓
            Canceled
```

**Subdomain Routing**

- `tenant1.app.com` → `tenant_1` schema
- Middleware extracts subdomain
- Sets database context per request

---

## 📚 Documentation

- **Setup**: [docs/setup/GETTING_STARTED.md](docs/setup/GETTING_STARTED.md)
- **Navigation**: [NAVIGATION.md](NAVIGATION.md)
- **Architecture**: [docs/architecture/TECHNICAL_BIBLE.md](docs/architecture/TECHNICAL_BIBLE.md)
- **API Docs**: [docs/api/](docs/api/)

---

## 🆘 Getting Help

1. Check [NAVIGATION.md](NAVIGATION.md)
2. Search [docs/](docs/) folder
3. Read inline code comments
4. Create an issue

---

**Print this page and keep it handy!** 📄

---

**Last Updated**: January 19, 2026
