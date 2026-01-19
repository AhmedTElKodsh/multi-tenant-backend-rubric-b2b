# SaaS Multi-Tenant B2B Commerce Platform

> A production-ready, schema-per-tenant B2B delivery platform with strict data isolation, mobile-first dashboards, and real-time notifications.

[![Status](https://img.shields.io/badge/Status-MVP%20Complete-green)]()
[![Architecture](https://img.shields.io/badge/Architecture-Multi--Tenant-blue)]()
[![Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20Node.js%20%7C%20PostgreSQL-orange)]()

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Technology Stack](#technology-stack)
- [Documentation](#documentation)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🎯 Overview

This platform enables B2B distributors to manage multi-tenant operations with **strict data isolation**, **customizable workflows**, and **mobile-first interfaces**. Each tenant operates in an isolated PostgreSQL schema, ensuring complete data security while sharing infrastructure.

### What Problem Does This Solve?

Traditional B2B platforms struggle with:

- **Data Leakage**: Shared tables with tenant_id columns are prone to developer errors
- **Customization**: Hard to customize workflows per tenant without code changes
- **Mobile Access**: Account managers need on-the-go order approval capabilities
- **Scalability**: Adding new tenants requires manual provisioning and configuration

### Our Solution

- **Schema-Per-Tenant**: Physical database isolation (no shared tables)
- **"Rubber Stamp" Provisioning**: Automated tenant creation from templates
- **Transaction-Scoped Context**: `SET LOCAL search_path` prevents data pollution
- **Mobile-First Dashboard**: Responsive design optimized for field operations
- **Real-Time Notifications**: WebSocket-based updates for order status changes

---

## ✨ Key Features

### 🏢 Multi-Tenancy

- **Strict Isolation**: Each tenant has a dedicated PostgreSQL schema
- **Automated Provisioning**: New tenants created in seconds from templates
- **Subdomain Routing**: `tenant1.app.com`, `tenant2.app.com`
- **Custom Branding**: Per-tenant logos, colors, and themes

### 📦 Order Management

- **Fixed State Machine**: `Placed → Confirmed → Processing → Dispatched → Delivered`
- **Role-Based Transitions**: Account Managers confirm, Warehouse processes, Drivers deliver
- **Inventory Management**: Automatic stock decrements on order confirmation
- **Credit Limit Checks**: Validates client credit before order placement

### 📱 Mobile-First Dashboard

- **Responsive Design**: Cards on mobile, tables on desktop
- **Touch-Optimized**: 48px minimum touch targets
- **Offline-Ready**: Mock mode for testing without backend
- **Real-Time Updates**: React Query with automatic refetching

### 🔔 Notification System

- **Multi-Channel**: Push, Email, SMS, Slack, In-App
- **Real-Time**: WebSocket connections for instant updates
- **User Preferences**: Configurable notification channels per user
- **Priority-Based**: Critical alerts use multiple channels

---

## 🏗️ Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                            │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  Web Dashboard   │         │   Mobile App     │         │
│  │    (Next.js)     │         │ (React Native)   │         │
│  └──────────────────┘         └──────────────────┘         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     GATEWAY LAYER                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Subdomain Resolver → JWT Auth → Rate Limiter       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Backend API │  │ Notification │  │ Provisioning │     │
│  │  (Express)   │  │   Service    │  │   Service    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  PostgreSQL (Multi-Schema)                           │  │
│  │  ┌────────┐  ┌──────────┐  ┌──────────┐            │  │
│  │  │ public │  │ tenant_1 │  │ tenant_2 │  ...       │  │
│  │  └────────┘  └──────────┘  └──────────┘            │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐                       │
│  │    Redis     │  │      S3      │                       │
│  │   (Cache)    │  │  (Storage)   │                       │
│  └──────────────┘  └──────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Isolation Strategy

**Schema-Per-Tenant Architecture:**

- `public` schema: Tenant registry and routing table
- `tenant_acme` schema: Acme Corp's isolated data
- `tenant_beta` schema: Beta Industries' isolated data

**Transaction-Scoped Context Switching:**

```javascript
// Every request sets the search path within a transaction
await client.query("BEGIN");
await client.query(`SET LOCAL search_path TO "${tenantSchema}", public`);
// Execute business logic
await client.query("COMMIT"); // Context automatically resets
```

**Why This Approach?**

- ✅ Physical isolation prevents data leaks
- ✅ `SET LOCAL` auto-resets on transaction end
- ✅ No risk of connection pool pollution
- ✅ Easier compliance audits (GDPR, SOC2)

---

## 📁 Project Structure

```
.
├── apps/                                    # Application code
│   ├── dashboard/                           # Account Manager Dashboard (Next.js)
│   │   ├── src/
│   │   │   ├── app/                         # Next.js App Router pages
│   │   │   ├── components/                  # React components
│   │   │   ├── hooks/                       # Custom React hooks
│   │   │   ├── lib/                         # Utilities and API client
│   │   │   └── types/                       # TypeScript definitions
│   │   ├── middleware.ts                    # Subdomain routing
│   │   └── package.json
│   │
│   ├── backend/                             # Main Backend API (Express)
│   │   ├── src/
│   │   │   ├── api/                         # API routes
│   │   │   │   ├── routes/                  # Route handlers
│   │   │   │   └── middleware/              # Express middleware
│   │   │   ├── services/                    # Business logic
│   │   │   │   ├── OrderService.ts          # Order state machine
│   │   │   │   ├── ProvisioningService.ts   # Tenant provisioning
│   │   │   │   └── InventoryService.ts      # Stock management
│   │   │   ├── db.ts                        # Database connection
│   │   │   └── index.ts                     # Server entry point
│   │   └── package.json
│   │
│   └── notification-service/                # Notification Microservice
│       ├── src/
│       │   ├── routes/                      # Notification endpoints
│       │   ├── services/                    # Notification logic
│       │   ├── models/                      # Database models
│       │   └── index.js                     # WebSocket server
│       └── package.json
│
├── database/                                # Database management
│   ├── migrations/                          # SQL migration files
│   └── seeds/                               # Seed data scripts
│
├── scripts/                                 # Utility scripts
│   ├── init_db.ts                           # Database initialization
│   ├── provision_test.ts                    # Tenant provisioning test
│   └── seed_local.ts                        # Local development seeding
│
├── docs/                                    # Documentation
│   ├── architecture/                        # Architecture documents
│   │   ├── TECHNICAL_BIBLE.md               # Implementation log
│   │   ├── ARCHITECTURAL_RUBRIC.md          # Design philosophy
│   │   └── data-flow-diagrams/              # Visual diagrams
│   ├── workflows/                           # Workflow specifications
│   │   ├── order-lifecycle.md               # Order state machine
│   │   ├── provisioning.md                  # Tenant provisioning
│   │   └── notification-flow.md             # Notification system
│   ├── setup/                               # Setup guides
│   │   ├── GETTING_STARTED.md               # Quick start guide
│   │   ├── LOCAL_SETUP.md                   # Local development
│   │   └── DEPLOYMENT.md                    # Production deployment
│   └── api/                                 # API documentation
│       ├── orders.md                        # Orders API
│       ├── clients.md                       # Clients API
│       └── auth.md                          # Authentication API
│
├── .ai-agents/                              # AI Agent Configurations
│   ├── bmad/                                # BMAD framework agents
│   │   ├── core/                            # Core agents
│   │   ├── bmm/                             # Build & Manage Module
│   │   ├── bmb/                             # Builder Module
│   │   └── cis/                             # Creative Innovation Suite
│   └── platform-specific/                   # Platform-specific configs
│       ├── cursor/                          # Cursor IDE
│       ├── claude/                          # Claude Desktop
│       ├── windsurf/                        # Windsurf
│       └── gemini/                          # Google Gemini
│
├── .github/                                 # GitHub configuration
│   ├── workflows/                           # CI/CD pipelines
│   └── agents/                              # GitHub agent configs
│
├── .env.example                             # Environment variables template
├── package.json                             # Root package.json (workspace)
├── tsconfig.json                            # TypeScript configuration
├── README.md                                # This file
└── NAVIGATION.md                            # Project navigation guide
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v18+ (LTS recommended)
- **PostgreSQL**: v14+ with Supabase or local instance
- **npm** or **yarn**: Package manager
- **Git**: Version control

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd B2B

# Install dependencies for all workspaces
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
npm run db:init

# Seed sample data
npm run db:seed
```

### Running Locally

```bash
# Terminal 1: Start backend API
cd apps/backend
npm run dev
# Backend runs on http://localhost:3000

# Terminal 2: Start notification service
cd apps/notification-service
npm run dev
# Notification service runs on http://localhost:3001

# Terminal 3: Start dashboard
cd apps/dashboard
npm run dev
# Dashboard runs on http://localhost:3002
```

### Testing the Dashboard

**Option 1: Direct URL (No subdomain setup)**

```
http://localhost:3002/_sites/tenant1
```

**Option 2: Subdomain Routing (Requires hosts file)**

```bash
# Add to /etc/hosts (Mac/Linux) or C:\Windows\System32\drivers\etc\hosts (Windows)
127.0.0.1  tenant1.localhost
127.0.0.1  tenant2.localhost

# Access at:
http://tenant1.localhost:3002
```

**Login Credentials (Mock Mode):**

```
Email: manager@tenant.com
Password: password123
```

---

## 🛠️ Technology Stack

### Frontend

- **Next.js 16**: React framework with App Router
- **React 19**: UI library
- **Tailwind CSS 4**: Utility-first styling
- **React Query**: Server state management
- **Axios**: HTTP client
- **Lucide React**: Icon library

### Backend

- **Node.js**: Runtime environment
- **Express 5**: Web framework
- **TypeScript**: Type-safe JavaScript
- **PostgreSQL**: Multi-schema database
- **JWT**: Authentication tokens
- **Zod**: Schema validation

### Notification Service

- **WebSocket (ws)**: Real-time connections
- **Nodemailer**: Email notifications
- **Firebase Admin**: Push notifications
- **Redis**: Message queue and caching

### DevOps

- **Docker**: Containerization
- **GitHub Actions**: CI/CD pipelines
- **Vercel**: Frontend hosting (recommended)
- **Supabase**: Managed PostgreSQL

---

## 📚 Documentation

### Essential Reading

1. **[GETTING_STARTED.md](docs/setup/GETTING_STARTED.md)** - Complete setup guide
2. **[NAVIGATION.md](NAVIGATION.md)** - How to navigate this codebase
3. **[TECHNICAL_BIBLE.md](docs/architecture/TECHNICAL_BIBLE.md)** - Implementation history
4. **[ARCHITECTURAL_RUBRIC.md](docs/architecture/ARCHITECTURAL_RUBRIC.md)** - Design philosophy

### API Documentation

- **[Orders API](docs/api/orders.md)** - Order management endpoints
- **[Clients API](docs/api/clients.md)** - Client management endpoints
- **[Auth API](docs/api/auth.md)** - Authentication endpoints
- **[Notifications API](docs/api/notifications.md)** - Notification endpoints

### Workflow Guides

- **[Order Lifecycle](docs/workflows/order-lifecycle.md)** - State machine transitions
- **[Tenant Provisioning](docs/workflows/provisioning.md)** - Automated tenant creation
- **[Notification Flow](docs/workflows/notification-flow.md)** - Multi-channel notifications

---

## 💻 Development

### Project Commands

```bash
# Root workspace commands
npm run build          # Build all applications
npm run dev            # Start all services in development
npm run test           # Run all tests
npm run lint           # Lint all code

# Database commands
npm run db:init        # Initialize database schemas
npm run db:seed        # Seed sample data
npm run db:migrate     # Run migrations
npm run db:reset       # Reset database (caution!)

# Individual app commands
cd apps/dashboard && npm run dev      # Dashboard only
cd apps/backend && npm run dev        # Backend only
cd apps/notification-service && npm run dev  # Notifications only
```

### Development Workflow

1. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and test locally**

   ```bash
   npm run dev
   npm run test
   ```

3. **Commit with conventional commits**

   ```bash
   git commit -m "feat: add order cancellation feature"
   ```

4. **Push and create pull request**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for Next.js and Node.js
- **Prettier**: Automatic formatting on save
- **Conventional Commits**: Required for all commits

---

## 🚢 Deployment

### Production Checklist

- [ ] Set environment variables in production
- [ ] Configure database connection pooling
- [ ] Enable HTTPS/SSL certificates
- [ ] Set up CDN for static assets
- [ ] Configure CORS for allowed origins
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Test subdomain routing
- [ ] Verify notification channels

### Deployment Options

**Option 1: Vercel (Recommended for Dashboard)**

```bash
cd apps/dashboard
vercel --prod
```

**Option 2: Docker Compose (Full Stack)**

```bash
docker-compose up -d
```

**Option 3: Manual Deployment**

```bash
# Build applications
npm run build

# Start production servers
cd apps/backend && npm start
cd apps/notification-service && npm start
cd apps/dashboard && npm start
```

### Environment Variables

See `.env.example` for required variables:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for JWT signing
- `REDIS_URL`: Redis connection string
- `SMTP_*`: Email configuration
- `FIREBASE_*`: Push notification credentials

---

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

### Development Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation
- Ensure all tests pass

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 🙏 Acknowledgments

Built with the **BMAD (Build, Manage, Automate, Deploy)** framework using AI-assisted development workflows.

**Key Contributors:**

- System Architect: Winston (AI Agent)
- Product Manager: John (AI Agent)
- BMad Master: Orchestration Agent

---

## 📞 Support

For questions or issues:

- Create an issue in the repository
- Contact the development team
- Check the documentation in `/docs`

---

**Last Updated:** January 19, 2026
**Version:** 1.0.0 (MVP Complete)
**Status:** ✅ Production Ready
"# multi-tenant-backend-rubric-b2b" 
