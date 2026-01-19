# Getting Started Guide

> Complete setup guide for the SaaS Multi-Tenant B2B Commerce Platform

---

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

- **Node.js** v18+ (LTS recommended)
  - Download: https://nodejs.org/
  - Verify: `node --version`

- **PostgreSQL** v14+
  - Option 1: Local installation (https://www.postgresql.org/download/)
  - Option 2: Supabase (https://supabase.com) - Recommended for beginners
  - Verify: `psql --version`

- **npm** or **yarn**
  - Comes with Node.js
  - Verify: `npm --version`

- **Git**
  - Download: https://git-scm.com/
  - Verify: `git --version`

### Optional Tools

- **Redis** (for caching and notifications)
  - Windows: https://github.com/microsoftarchive/redis/releases
  - Mac: `brew install redis`
  - Linux: `sudo apt-get install redis-server`

- **Docker** (for containerized deployment)
  - Download: https://www.docker.com/products/docker-desktop

---

## Installation Steps

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <repository-url>
cd B2B

# Verify you're in the right directory
dir  # Windows
ls   # Mac/Linux
```

You should see folders like `apps/`, `database/`, `scripts/`, etc.

### Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install dashboard dependencies
cd apps\dashboard
npm install
cd ..\..

# Install backend dependencies
cd apps\backend
npm install
cd ..\..

# Install notification service dependencies
cd apps\notification-service
npm install
cd ..\..
```

**Note**: This may take 5-10 minutes depending on your internet speed.

### Step 3: Set Up Environment Variables

```bash
# Copy the example environment file
copy .env.example .env  # Windows
cp .env.example .env    # Mac/Linux

# Edit the .env file with your settings
notepad .env  # Windows
nano .env     # Mac/Linux
```

**Required Environment Variables:**

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/b2b_platform
SUPABASE_URL=https://your-project.supabase.co  # If using Supabase
SUPABASE_ANON_KEY=your-anon-key                # If using Supabase

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Redis Configuration (Optional)
REDIS_URL=redis://localhost:6379

# Email Configuration (Optional for MVP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Firebase Configuration (Optional for push notifications)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

**Dashboard Environment Variables:**

Create `apps/dashboard/.env.local`:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_APP_URL=http://localhost:3002

# Mock Mode (for testing without backend)
NEXT_PUBLIC_USE_MOCK=false
```

### Step 4: Initialize the Database

#### Option A: Using Supabase (Recommended for Beginners)

1. Create a Supabase project at https://supabase.com
2. Copy your connection string from Project Settings → Database
3. Update `DATABASE_URL` in `.env`
4. Run initialization:

```bash
npm run db:init
```

#### Option B: Using Local PostgreSQL

1. Create a database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE b2b_platform;

# Exit
\q
```

2. Update `DATABASE_URL` in `.env`
3. Run initialization:

```bash
npm run db:init
```

### Step 5: Seed Sample Data

```bash
# Seed the database with sample tenants, users, and orders
npm run db:seed
```

This creates:

- 2 sample tenants (tenant1, tenant2)
- Sample users (Account Managers, Warehouse staff)
- Sample clients
- Sample products
- Sample orders

### Step 6: Start the Development Servers

Open **three terminal windows**:

**Terminal 1: Backend API**

```bash
cd apps\backend
npm run dev
```

Backend runs on http://localhost:3000

**Terminal 2: Notification Service**

```bash
cd apps\notification-service
npm run dev
```

Notification service runs on http://localhost:3001

**Terminal 3: Dashboard**

```bash
cd apps\dashboard
npm run dev
```

Dashboard runs on http://localhost:3002

---

## Verification

### Test the Backend API

```bash
# Health check
curl http://localhost:3000/health

# Should return: {"status":"ok"}
```

### Test the Dashboard

1. Open your browser
2. Navigate to http://localhost:3002/login
3. Enter credentials:
   - Email: `manager@tenant.com`
   - Password: `password123`
4. You should see the dashboard home page

### Test Subdomain Routing (Optional)

**Windows:**

1. Open Notepad as Administrator
2. Open `C:\Windows\System32\drivers\etc\hosts`
3. Add these lines:
   ```
   127.0.0.1  tenant1.localhost
   127.0.0.1  tenant2.localhost
   ```
4. Save and close
5. Visit http://tenant1.localhost:3002

**Mac/Linux:**

```bash
sudo nano /etc/hosts

# Add these lines:
127.0.0.1  tenant1.localhost
127.0.0.1  tenant2.localhost

# Save and exit (Ctrl+X, Y, Enter)
```

---

## Common Issues

### Issue: "Cannot connect to database"

**Solution:**

1. Verify PostgreSQL is running
2. Check `DATABASE_URL` in `.env`
3. Test connection: `psql $DATABASE_URL`

### Issue: "Port already in use"

**Solution:**

```bash
# Find process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <process-id> /F

# Find process using port 3000 (Mac/Linux)
lsof -i :3000
kill -9 <process-id>
```

### Issue: "Module not found"

**Solution:**

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json  # Mac/Linux
rmdir /s node_modules & del package-lock.json  # Windows
npm install
```

### Issue: "TypeScript compilation errors"

**Solution:**

```bash
# Rebuild TypeScript
npm run build

# If still failing, check tsconfig.json
```

### Issue: "Dashboard shows blank page"

**Solution:**

1. Check browser console for errors (F12)
2. Verify backend is running on port 3000
3. Check `NEXT_PUBLIC_API_BASE_URL` in `apps/dashboard/.env.local`

---

## Next Steps

Now that you have the platform running:

1. **Explore the Dashboard**
   - View pending orders
   - Approve/reject orders
   - Check client summaries

2. **Test the API**
   - Use Postman or curl to test endpoints
   - See [docs/api/](../api/) for API documentation

3. **Read the Architecture**
   - [TECHNICAL_BIBLE.md](../architecture/TECHNICAL_BIBLE.md) - Implementation history
   - [ARCHITECTURAL_RUBRIC.md](../architecture/ARCHITECTURAL_RUBRIC.md) - Design philosophy

4. **Make Your First Change**
   - Follow [NAVIGATION.md](../../NAVIGATION.md) to find files
   - Make a small change and test it

---

## Development Workflow

### Daily Development

```bash
# Start all services
npm run dev

# In separate terminals:
cd apps/backend && npm run dev
cd apps/notification-service && npm run dev
cd apps/dashboard && npm run dev
```

### Making Changes

1. Create a feature branch

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Test locally

   ```bash
   npm run test
   npm run lint
   ```

4. Commit with conventional commits

   ```bash
   git commit -m "feat: add order cancellation feature"
   ```

5. Push and create pull request
   ```bash
   git push origin feature/your-feature-name
   ```

---

## Useful Commands

```bash
# Root workspace
npm run build          # Build all applications
npm run dev            # Start all services
npm run test           # Run all tests
npm run lint           # Lint all code

# Database
npm run db:init        # Initialize database
npm run db:seed        # Seed sample data
npm run db:migrate     # Run migrations
npm run db:reset       # Reset database (caution!)

# Individual apps
cd apps/dashboard && npm run dev      # Dashboard only
cd apps/backend && npm run dev        # Backend only
cd apps/notification-service && npm run dev  # Notifications only
```

---

## Getting Help

- **Documentation**: Check `/docs` folder
- **Navigation**: See [NAVIGATION.md](../../NAVIGATION.md)
- **Issues**: Create an issue in the repository
- **Code Comments**: Most files have inline documentation

---

**Congratulations!** 🎉 You now have a fully functional multi-tenant B2B platform running locally.

**Next**: Read [NAVIGATION.md](../../NAVIGATION.md) to learn how to navigate the codebase.

---

**Last Updated**: January 19, 2026
