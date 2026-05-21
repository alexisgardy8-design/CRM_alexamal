# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

## Commands

```bash
# Dev
npm run dev          # Frontend (Vite :8080) + API (Express :3001) — both together
npm run dev:client   # Frontend only (Vite :8080)
npm run dev:server   # Express API only (tsx watch :3001)

# Build & test
npm run build        # Production build
npm run lint         # ESLint check
npm run test         # Run tests once (Vitest)
npm run test:watch   # Watch mode

# Database
docker compose up -d         # Start PostgreSQL on port 5433
npx prisma migrate dev       # Apply schema changes
npx prisma studio            # DB browser on port 5555
npm run seed                 # Seed DB from scripts/data/ CSVs
npm run seed:linkedin        # Seed from inputs/ LinkedIn (xlsx + CSVs)
```

Run a single test: `npx vitest run src/path/to/file.test.ts`

---

## What this app does

B2B prospecting CRM for Responsage — targeting CGP (wealth management advisors).
Core features: contact scoring, LinkedIn network mapping, outreach sequences.

---

## Architecture

### Data modes

| Mode | Config | Source |
|------|--------|--------|
| **Real DB** | `USE_MOCK=false` | 47 companies, 55 contacts via PostgreSQL (Docker :5433) |
| **Mock** | `USE_MOCK=true` | 5 CAC40 companies, 30 contacts from `scripts/data/` CSVs |

Score formula: seniority base (C-Suite=52, Director=42, Manager=34) + email (+15) + direct LinkedIn connection (+25).
`isWarm = true` if name appears in `inputs/Connections.csv`.

### Stack

- **Frontend:** Vite + React 18 + TypeScript + Tailwind CSS + Shadcn/ui
- **Backend:** Express 4 + Prisma 5 + PostgreSQL 16 (Docker)
- **Data fetching:** React Query (`@tanstack/react-query`)
- **State:** React Context (UI state only — no data in context)
- **Routing:** React Router v6

### Data flow

```
.env: USE_MOCK=true/false
  → server/datasource.ts (adapter pattern)
    ├─ false → PostgreSQL via Prisma (Docker :5433)
    └─ true  → CSV files via server/mockLoader.ts
  → Express API (server/ :3001)
    → Vite proxy /api/* → :3001
      → React Query (useQuery hooks)
        → Page components → UI components
```

### CRMContext

Holds **UI state only**: `selectedCompany`, `selectedContact`, `departmentFilter`, `searchQuery`, `scoringWeights`.
No data fetching here — all data comes from React Query.

---

## Routes & pages

| Route | Page file | Description |
|-------|-----------|-------------|
| `/` | `Dashboard.tsx` | Company overview — stats, triggers, outreach, top contacts |
| `/companies` | `Companies.tsx` | Company list + detail tabs (overview / triggers / sequence) |
| `/prospecting` | `Prospecting.tsx` | Contact list with dept filter, search, CSV export |
| `/network` | `NetworkMap.tsx` | D3 force graph — contact network for selected company |
| `/outreach` | `Outreach.tsx` | Outreach sequences — message preview + status tracking |
| `/analytics` | `Analytics.tsx` | Static analytics — margin, deals, regions, funnel (mock data) |
| `/calendar` | `Calendar.tsx` | Static calendar — monthly view + day agenda (mock data) |
| `/settings` | `Settings.tsx` | Scoring weights configuration |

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
| GET | `/api/me` | Current user profile (`UserProfile`) — requires auth cookie |
| POST | `/api/auth/login` | Login — body `{ email, password }`, sets httpOnly cookie |
| POST | `/api/auth/logout` | Logout — clears cookie |

---

## Key files

| File | Purpose |
|------|---------|
| `src/context/CRMContext.tsx` | UI state + `useCRM()` hook |
| `src/types/crm.ts` | All TypeScript types (`Company`, `Contact`, `TriggerEvent`, etc.) |
| `src/lib/api.ts` | Typed fetch client — wraps all API calls |
| `src/utils/scoring.ts` | Score calculation logic (0–100, 6 factors) |
| `src/pages/` | One file per route (see Routes table above) |
| `src/components/crm/` | Domain components: `ContactCard`, `ContactDetailPanel`, `NetworkGraph`, `EmailComposeModal`, `AddContactDialog` |
| `src/components/layout/` | `AppLayout` (topbar + company selector) + `AppSidebar` (nav) |
| `src/components/ui/` | Shadcn/ui primitives — edit rarely |
| `src/hooks/useCurrentUser.ts` | React Query hook — fetches `/api/me`, fallback if not logged in |
| `src/hooks/useAuth.ts` | Auth state hook — login/logout mutations + `isAuthenticated` |
| `src/pages/LoginPage.tsx` | Login page — outside AppLayout, Catppuccin design |
| `src/components/ProtectedRoute.tsx` | Route guard — redirects to `/login` if no valid session |
| `server/middleware/requireAuth.ts` | Express middleware — verifies JWT cookie on all API routes |
| `server/routes/auth.ts` | `/api/auth/login` + `/api/auth/logout` |
| `server/datasource.ts` | Adapter — switches between Prisma and mockLoader |
| `server/mockLoader.ts` | Reads mock CSVs from `scripts/data/`, caches on first call |
| `server/routes/` | Express route handlers |
| `prisma/schema.prisma` | Database schema |
| `scripts/seed.ts` | CSV → Zod validation → PostgreSQL upsert |
| `scripts/seed-from-linkedin.ts` | Parse LinkedIn inputs → generate contacts + connection scores |
| `scripts/data/companies.csv` | Source of truth for mock + DB seed — companies |
| `scripts/data/contacts.csv` | Source of truth for mock + DB seed — contacts |
| `scripts/data/triggers.csv` | Recent events mock (not seeded to DB) |
| `scripts/data/outreach.csv` | Outreach sequences mock (not seeded to DB) |
| `inputs/Connections.csv` | LinkedIn connections export (direct connection = isWarm) |
| `inputs/messages.csv` | LinkedIn messages export (count = connection strength) |
| `inputs/Linkedin Louis pour Amalric.xlsx` | CGP prospect list (sheet "Rangement raffiné") |
| `inputs/mapping.json` | CSV column → schema mapping (editable without touching code) |

---

## Editing mock data (no code needed)

Edit CSVs in `scripts/data/` directly. Restart server after — `mockLoader.ts` caches on first call.

| CSV | Key columns |
|-----|-------------|
| `companies.csv` | `id, name, sector, headcount, revenueBand, logoPlaceholder, departments` (separator `\|`) |
| `contacts.csv` | `id, firstName, lastName, jobTitle, department, email, linkedinUrl, seniorityLevel, relevance, score, isWarm, companyId, warmConnection` |
| `triggers.csv` | `id, companyId, date, title, description, type` (type: hire/initiative/press/legal/report) |
| `outreach.csv` | `contactId, channel, subject, message, priority` (channel: LinkedIn/Email/Phone) |

---

## Environment

`.env` at root (never commit):
```
DATABASE_URL="postgresql://crm:crm_secret@localhost:5433/crm_db"
PORT=3001
USE_MOCK=false        # true = CSV mock, false = PostgreSQL
LOGIN_EMAIL="..."     # identifiant de connexion
LOGIN_PASSWORD="..."  # mot de passe
JWT_SECRET="..."      # secret long et aléatoire pour signer les tokens
```

### Auth

- Cookie httpOnly (`token`) — JWT signé, expire après 8h
- Toutes les routes `/api/*` requièrent le cookie sauf `/api/auth/login`
- Frontend : `ProtectedRoute` redirige vers `/login` si cookie absent/expiré

---

## Design system

**Theme:** Catppuccin Latte — light background, soft contrast. All colors defined as CSS vars in `src/index.css`.

### CSS variables

| Var | Value | Use |
|-----|-------|-----|
| `--bg` | `#eff1f5` | Page background |
| `--bg2` | `#ffffff` | Cards, panels, sidebar |
| `--bg3` | `#e6e9ef` | Hover states, input backgrounds |
| `--bg4` | `#ccd0da` | Progress bars, deep UI elements |
| `--brd` | `rgba(0,0,0,0.09)` | Default border |
| `--brd-hover` | `rgba(0,0,0,0.18)` | Hover border |
| `--tx` | `#4c4f69` | Primary text |
| `--tx2` | `#6c6f85` | Secondary text |
| `--tx3` | `#9ca0b0` | Muted / placeholder text |
| `--brand` | `#1e66f5` | Accent blue (CTAs, active states, brand) |
| `--c-green` | `#40a02b` | Success, high score |
| `--c-amber` | `#df8e1d` | Warning, warm contacts |
| `--c-red` | `#d20f39` | Error, low score |

### Fonts

- **DM Sans** — body text, labels, buttons (13–15px)
- **DM Mono** — all numbers, emails, dates, IDs, badges, uppercase labels

**Rule:** anything that's data (a number, a date, an email, a score, a percentage) → `font-mono`.

### Component conventions

- `border-radius`: 8px standard, 10px for cards, 6px for tags, 20px for filter chips
- `transition-all` 120ms on interactive elements
- Entry animations: `.animate-fade-in` with stagger via `animationDelay: ${i * 40}ms`
- No heavy `box-shadow` — depth via borders + background levels
- No aggressive gradients
- No colored `border-left` — use a colored dot or badge instead
- Borders: always `1px solid var(--brd)`, hover: `var(--brd-hover)`
- Active nav / selected item: `background: color-mix(in srgb, var(--brand) 12%, transparent)`, `color: var(--brand)`

### Layout

- **Sidebar:** 220px fixed, `bg2` background, plain `<aside>` (not Shadcn Sidebar)
- **Topbar:** 60px, `bg2` background, company selector dropdown + sector badge
- **Main:** `flex-1`, `overflow-auto`, `p-6`, `bg` background

### Chart colors (hardcoded hex — used in D3/SVG)

```
HR / Blue:        #4A90D9    Legal / Purple:  #9B59B6
RSE / Green:      #2ECC71    C-Suite / Orange: #E67E22
Management / Yellow: #F1C40F   Other / Gray:   #95A5A6
```

---

## TypeScript config

`tsconfig.app.json` runs loose mode (`strict: false`, `noImplicitAny: false`). Intentional for rapid prototyping.

## Testing

Vitest + jsdom + `@testing-library/jest-dom`. Setup: `src/test/setup.ts`. Tests match `src/**/*.{test,spec}.{ts,tsx}`.
