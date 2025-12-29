# Supabase Local Development Setup

Complete guide for running the HRMS application with Supabase locally using Docker.

## Prerequisites

Ensure you have the following installed:

1. **Docker Desktop** (v20.10+)
   - [Download Docker Desktop](https://www.docker.com/products/docker-desktop)
   - Verify: `docker --version`

2. **Docker Compose** (v2.0+)
   - Included with Docker Desktop
   - Verify: `docker-compose --version`

3. **Supabase CLI** (v1.50+)
   ```bash
   # macOS
   brew install supabase/tap/supabase

   # Windows (PowerShell)
   scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
   scoop install supabase

   # Linux
   brew install supabase/tap/supabase
   ```
   - Verify: `supabase --version`

4. **Node.js** (v18+)
   - Verify: `node --version`

## Quick Start

### 1. First-Time Setup

```bash
# Clone the repository (if not already done)
cd demo-app

# Install dependencies
pnpm install

# Copy environment variables (already configured)
# .env.local already exists with local development keys
```

### 2. Start Supabase Services

**Option A: Using Docker Compose (Recommended)**
```bash
npm run db:start
```

**Option B: Using Supabase CLI**
```bash
npm run supabase:start
```

This will start all Supabase services:
- PostgreSQL Database (port 54322)
- Supabase Studio (port 54323)
- Kong API Gateway (port 54321)
- GoTrue Auth (internal)
- PostgREST API (internal)
- Realtime Server (internal)
- Storage API (internal)
- Inbucket Email Testing (port 54324)

### 3. Initialize Database

```bash
# Run migrations and seed data
npm run db:reset
```

This will:
- Create all 8 database tables (users, departments, designations, leave_requests, leave_balances, attendance, holidays, company_settings)
- Seed 11 test users
- Seed 14 holidays for 2025
- Seed 30 days of attendance records
- Seed leave balances for all employees

### 4. Verify Setup

```bash
# Check service status
npm run db:status

# Open Supabase Studio
npm run db:studio
```

**Expected Output:**
```
         API URL: http://localhost:54321
     GraphQL URL: http://localhost:54321/graphql/v1
  S3 Storage URL: http://localhost:54321/storage/v1/s3
          DB URL: postgresql://postgres:postgres@localhost:54322/postgres
      Studio URL: http://localhost:54323
    Inbucket URL: http://localhost:54324
      JWT secret: super-secret-jwt-token-with-at-least-32-characters-long
        anon key: eyJhbGc...
service_role key: eyJhbGc...
```

### 5. Start Next.js App

```bash
npm run dev
```

Visit: http://localhost:3000

## Available Scripts

### Database Management

| Script | Description |
|--------|-------------|
| `npm run db:start` | Start all Supabase services with Docker Compose |
| `npm run db:stop` | Stop all Docker containers |
| `npm run db:restart` | Restart all services |
| `npm run db:reset` | Reset database: drop all tables, run migrations, and seed data |
| `npm run db:migrate` | Apply pending migrations only |
| `npm run db:seed` | Run seed.sql only (resets DB first) |
| `npm run db:status` | Show status of all Supabase services |
| `npm run db:logs` | View PostgreSQL logs (live tail) |
| `npm run db:logs:all` | View all service logs |
| `npm run db:studio` | Open Supabase Studio in browser |
| `npm run db:diff` | Generate migration from schema changes |

### Supabase CLI Commands

| Script | Description |
|--------|-------------|
| `npm run supabase:start` | Start Supabase using CLI (alternative to Docker Compose) |
| `npm run supabase:stop` | Stop Supabase CLI services |
| `npm run supabase:link` | Link to remote Supabase project |

## Access Points

### Local Development URLs

- **Next.js App**: http://localhost:3000
- **Supabase API**: http://localhost:54321
- **Supabase Studio**: http://localhost:54323
  - Database browser
  - Table editor
  - SQL editor
  - API docs
- **PostgreSQL**: localhost:54322
  - User: `postgres`
  - Password: `postgres`
  - Database: `postgres`
- **Inbucket (Email Testing)**: http://localhost:54324
  - View test emails sent by the application

### Database Connection Strings

```bash
# PostgreSQL Direct Connection
postgresql://postgres:postgres@localhost:54322/postgres

# Supabase Connection (via Kong Gateway)
http://localhost:54321
```

## Test Credentials

All test users have the password: **`password123`**

### Admin Access
- Email: `admin@company.com`
- Role: ADMIN
- Full system access

### HR Manager Access
- Email: `hr.manager@company.com`
- Role: HR
- Employee management, attendance, leave approvals

### Employee Access
- Email: `john.doe@company.com` (or any from seed data)
- Role: EMPLOYEE
- Personal dashboard, leave requests, attendance

## Database Schema

### Tables (8 total)

1. **users** - Employee records with authentication
2. **departments** - Company departments (6 pre-seeded)
3. **designations** - Job titles (13 pre-seeded)
4. **leave_requests** - Leave applications with approval workflow
5. **leave_balances** - Annual leave allocations per employee
6. **attendance** - Daily check-in/check-out records with geolocation
7. **holidays** - Company holidays (14 for 2025)
8. **company_settings** - JSONB configuration (working hours, leave policy)

### Key Features

- **UUID Primary Keys** on all tables
- **Automatic Timestamps** (`created_at`, `updated_at`)
- **Foreign Key Constraints** with cascading deletes
- **Strategic Indexes** for performance
- **Enums** for user roles, leave types, leave status, holiday types
- **JSONB Storage** for flexible settings
- **Geolocation Fields** for location-based attendance
- **Sandwich Leave Support** - Holidays between leave dates count as leave

## Common Tasks

### View Database Tables

```bash
# Option 1: Supabase Studio (GUI)
npm run db:studio
# Navigate to Table Editor

# Option 2: PostgreSQL CLI
docker exec -it supabase-db psql -U postgres -d postgres
# Then run SQL queries
\dt  # List all tables
SELECT * FROM users LIMIT 5;
```

### Create a New Migration

```bash
# Make manual changes in Supabase Studio or SQL

# Generate migration from changes
npm run db:diff -- -f your_migration_name

# Review generated migration in supabase/migrations/
# Apply migration
npm run db:migrate
```

### Reset to Clean State

```bash
# Complete reset (WARNING: destroys all data)
npm run db:reset

# This will:
# 1. Drop all tables
# 2. Run all migrations from supabase/migrations/
# 3. Run seed.sql
```

### Backup Database

```bash
# Dump database to file
docker exec supabase-db pg_dump -U postgres postgres > backup_$(date +%Y%m%d).sql

# Restore from backup
docker exec -i supabase-db psql -U postgres postgres < backup_20250129.sql
```

### View Seed Data

```bash
# Seed file location
cat supabase/seed.sql

# Modify seed data
# Edit supabase/seed.sql
# Then run: npm run db:reset
```

## Environment Variables

### Local Development (.env.local)

The `.env.local` file contains:
- Database connection URLs (port 54322)
- Supabase API URLs (port 54321)
- JWT secrets (local dev keys - NOT for production)
- API keys (anon and service role)
- NextAuth configuration

**Important**: The keys in `.env.local` are standard Supabase local development keys and are safe to use locally. **NEVER** use these in production.

### Production Setup

For production deployment:
1. Create a project at [supabase.com](https://supabase.com)
2. Get production API keys from Supabase Dashboard
3. Update `.env.production` with production keys
4. Link project: `npm run supabase:link`

## Troubleshooting

### Services Won't Start

```bash
# Check if ports are already in use
lsof -i :54321  # API port
lsof -i :54322  # DB port
lsof -i :54323  # Studio port

# Stop conflicting services or change ports in docker-compose.yml

# Reset Docker
npm run db:stop
docker system prune -a
npm run db:start
```

### Database Connection Failed

```bash
# Check if database is running
docker ps | grep supabase-db

# Check database logs
npm run db:logs

# Verify connection
docker exec -it supabase-db psql -U postgres -d postgres
```

### Migrations Not Applying

```bash
# Check migration status
npm run db:status

# View migration files
ls -la supabase/migrations/

# Force reset
npm run db:stop
rm -rf supabase/volumes/
npm run db:start
npm run db:reset
```

### Studio Not Opening

```bash
# Check if Studio is running
docker ps | grep supabase-studio

# Manual open
open http://localhost:54323

# Check Studio logs
docker logs supabase-studio
```

### Email Testing Not Working

```bash
# Check Inbucket
open http://localhost:54324

# All emails sent by the app appear here
# No actual emails are sent in local development
```

## Architecture

### Service Communication

```
┌─────────────────────────────────────────────────────────┐
│  Next.js App (localhost:3000)                           │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│  Kong API Gateway (localhost:54321)                     │
│  Routes: /auth, /rest, /realtime, /storage, /functions │
└────────┬───────────────┬──────────────┬────────────────┘
         │               │              │
    ┌────▼────┐    ┌────▼────┐   ┌────▼────┐
    │ GoTrue  │    │PostgREST│   │ Storage │
    │  Auth   │    │REST API │   │   API   │
    └────┬────┘    └────┬────┘   └────┬────┘
         │              │             │
         └──────────────┴─────────────┘
                        │
                   ┌────▼────────┐
                   │ PostgreSQL  │
                   │   Database  │
                   │  (port 54322)
                   └─────────────┘
```

### Data Flow

1. **Client** makes request to Next.js app
2. **Next.js** calls Supabase client (`@supabase/supabase-js`)
3. **Supabase Client** sends request to Kong (localhost:54321)
4. **Kong** routes to appropriate service (auth, rest, storage, etc.)
5. **Service** processes request and queries PostgreSQL
6. **Response** flows back through Kong to client

## File Structure

```
demo-app/
├── docker-compose.yml         # Docker services configuration
├── .env.local                 # Local environment variables (gitignored)
├── .env.example              # Environment template
├── supabase/
│   ├── config.toml           # Supabase project configuration
│   ├── kong.yml              # API gateway routing rules
│   ├── seed.sql              # Database seed data
│   ├── migrations/           # Database migrations (timestamped)
│   │   └── 20251229125007_create_hrms_schema.sql
│   ├── volumes/              # Docker volumes (gitignored)
│   │   ├── db/               # PostgreSQL data
│   │   └── storage/          # File storage
│   ├── .branches/            # Supabase CLI (gitignored)
│   ├── .temp/                # Temporary files (gitignored)
│   └── README.md             # This file
```

## Additional Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Docker Compose Docs](https://docs.docker.com/compose/)

## Support

For issues or questions:
1. Check this README
2. Review Supabase logs: `npm run db:logs:all`
3. Consult Supabase documentation
4. Check project issues on GitHub

---

**Last Updated**: 2025-12-29
**Supabase Version**: Latest
**PostgreSQL Version**: 17
