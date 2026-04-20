# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Dev
npm run dev          # Frontend Vite on port 8080
npm run dev:server   # Express API on port 3001 (tsx watch)
npm run dev:all      # Both concurrently

# Build & test
npm run build        # Production build
npm run lint         # ESLint check
npm run test         # Run tests once (Vitest)
npm run test:watch   # Watch mode

# Database
docker compose up -d         # Start PostgreSQL on port 5433
npx prisma migrate dev       # Apply schema changes
npx prisma studio            # DB browser on port 5555
npm run seed                 # Seed from CSV files (scripts/data/)
```

Run a single test: `npx vitest run src/path/to/file.test.ts`

## Architecture

B2B sales intelligence CRM — contact scoring, network mapping, and outreach for large French enterprises (CAC40).

### Stack

- **Frontend:** Vite + React 18 + TypeScript + Tailwind CSS + Shadcn/ui
- **Backend:** Express 4 + Prisma 5 + PostgreSQL 16 (Docker)
- **Data fetching:** React Query (`@tanstack/react-query`)
- **State:** React Context (UI state only — no data in context)
- **Routing:** React Router v6

### Data flow

```
PostgreSQL (Docker :5433)
  → Express API (server/ :3001)
    → Vite proxy /api/* → :3001
      → React Query hooks (useQuery)
        → Page components
          → UI components
```

### CRMContext

Holds **UI state only**: `selectedCompany`, `selectedContact`, `departmentFilter`, `searchQuery`, `scoringWeights`. No data fetching. Data comes exclusively from React Query.

### API endpoints

| Method | Route | Returns |
|--------|-------|---------|
| GET | `/api/companies` | All companies |
| GET | `/api/companies/:id` | Single company |
| GET | `/api/companies/:id/contacts` | Contacts sorted by score desc |
| GET | `/api/companies/:id/triggers` | Trigger events sorted by date desc |
| GET | `/api/companies/:id/connections` | Connections for company contacts |
| GET | `/api/companies/:id/outreach` | Outreach suggestions sorted by priority |
| POST | `/api/contacts` | Create a contact |

## Key files

| File | Purpose |
|------|---------|
| `src/context/CRMContext.tsx` | UI state + `useCRM()` hook |
| `src/types/crm.ts` | All TypeScript types |
| `src/lib/api.ts` | Typed fetch client (wraps all API calls) |
| `src/utils/scoring.ts` | Score calculation logic (0–100, 6 factors) |
| `src/pages/` | One file per route |
| `src/components/crm/` | Domain components (ContactCard, NetworkGraph, etc.) |
| `src/components/ui/` | Shadcn/ui primitives — edit rarely |
| `server/db.ts` | Prisma singleton |
| `server/routes/` | Express route handlers |
| `prisma/schema.prisma` | Database schema |
| `scripts/seed.ts` | CSV → Zod validation → PostgreSQL upsert |
| `scripts/data/` | Reference CSV files (companies + contacts) |

## Design system

Dark-first theme (slate-950 + indigo-500). CSS variables in `src/index.css`.

Custom Tailwind tokens: `warm`, `score-high/medium/low`, dept colors (`dept-hr/legal/rse/csuite/management`).

Custom utilities: `.gradient-primary`, `.gradient-accent`, `.shadow-card`, `.shadow-card-hover`, `.shadow-glow-indigo`, `.animate-fade-in`.

## TypeScript config

`tsconfig.app.json` runs loose mode (`strict: false`, `noImplicitAny: false`). Intentional for rapid prototyping.

## Testing

Vitest + jsdom + `@testing-library/jest-dom`. Setup: `src/test/setup.ts`. Tests match `src/**/*.{test,spec}.{ts,tsx}`.

## Environment

`.env` at root (never commit):
```
DATABASE_URL="postgresql://crm:crm_secret@localhost:5433/crm_db"
PORT=3001
```
