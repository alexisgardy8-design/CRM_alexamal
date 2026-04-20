# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Dev
npm run dev          # Frontend (Vite :8080) + API (Express :3001) — les deux ensemble
npm run dev:client   # Frontend seul (Vite :8080)
npm run dev:server   # Express API seul (tsx watch :3001)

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
npm run seed:linkedin        # Seed depuis inputs/ LinkedIn (xlsx + CSVs)
```

Run a single test: `npx vitest run src/path/to/file.test.ts`

## Architecture

CRM de prospection B2B pour Responsage — ciblage de CGP (conseillers en gestion de patrimoine) avec scoring de connexion LinkedIn, network mapping et séquences outreach.

### Données en base (mode DB)

- **47 sociétés** CGP (Xelis Family Office, Laplace, Optia Conseil, UFF, Cyrus Herez…)
- **55 contacts** issus du xlsx Louis/Amalric
- Score calculé : base séniorité (C-Suite=52, Director=42, Manager=34) + email présent (+15) + connexion LinkedIn directe (+25)
- `isWarm = true` si le nom apparaît dans `inputs/Connections.csv`

### Mode mock (USE_MOCK=true)

- **5 entreprises CAC40** fictives (AXA, LVMH, TotalEnergies, Sanofi, BNP Paribas)
- **30 contacts** factices avec scores, LinkedIn URLs, connexions warm
- Données chargées depuis les CSV dans `scripts/data/` via `server/mockLoader.ts`
- Triggers events et séquences outreach inclus
- Aucune connexion DB requise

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
    ├─ USE_MOCK=false → PostgreSQL via Prisma (Docker :5433)
    └─ USE_MOCK=true  → CSV files via server/mockLoader.ts
  → Express API (server/ :3001)
    → Vite proxy /api/* → :3001
      → React Query hooks (useQuery)
        → Page components → UI components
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
| GET | `/api/me` | Current user profile (`UserProfile`) |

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
| `server/datasource.ts` | Adapter pattern — switche entre Prisma et mockLoader |
| `server/mockLoader.ts` | Lit les CSV mock depuis `scripts/data/` |
| `server/routes/me.ts` | Expose `UserProfile` depuis datasource |
| `server/routes/` | Express route handlers |
| `src/hooks/useCurrentUser.ts` | React Query hook — fetches `/api/me`, fallback si non connecté |
| `prisma/schema.prisma` | Database schema |
| `scripts/seed.ts` | CSV → Zod validation → PostgreSQL upsert |
| `scripts/seed-from-linkedin.ts` | Parse inputs/ LinkedIn → génère contacts + score connexion |
| `scripts/data/companies.csv` | Source de vérité mock (et seed DB) — entreprises |
| `scripts/data/contacts.csv` | Source de vérité mock (et seed DB) — contacts |
| `scripts/data/triggers.csv` | Événements récents mock (non seedés en DB) |
| `scripts/data/outreach.csv` | Séquences outreach mock (non seedées en DB) |
| `inputs/Connections.csv` | Export LinkedIn connections (connexion directe = isWarm) |
| `inputs/messages.csv` | Export messages LinkedIn (count = force de connexion) |
| `inputs/Linkedin Louis pour Amalric.xlsx` | Liste prospects CGP (sheet "Rangement raffiné") |
| `inputs/mapping.json` | Mapping colonnes CSV → schéma (éditable sans toucher au code) |

## Mock data — édition sans code

Pour modifier les données mock, éditer directement les CSV dans `scripts/data/` :

| CSV | Colonnes clés |
|-----|--------------|
| `companies.csv` | `id, name, sector, headcount, revenueBand, logoPlaceholder, departments` (séparateur `\|`) |
| `contacts.csv` | `id, firstName, lastName, jobTitle, department, email, linkedinUrl, seniorityLevel, relevance, score, isWarm, companyId, warmConnection` |
| `triggers.csv` | `id, companyId, date, title, description, type` (type: hire/initiative/press/legal/report) |
| `outreach.csv` | `contactId, channel, subject, message, priority` (channel: LinkedIn/Email/Phone) |

Le `mockLoader.ts` met en cache les données au premier appel — redémarrer le serveur après modification des CSV.

## Environment

`.env` at root (never commit):
```
DATABASE_URL="postgresql://crm:crm_secret@localhost:5433/crm_db"
PORT=3001
USE_MOCK=false   # true = CSV mock, false = PostgreSQL
```

## Design system

Charcoal warm dark. Palette définie dans `src/index.css` via CSS vars, exposée dans `tailwind.config.ts`.

**Fonts :** DM Sans (body, 13–15px) + DM Mono (toutes données numériques, emails, dates, badges, labels uppercase).

**CSS vars clés :** `--bg` `--bg2` `--bg3` `--bg4` (fonds), `--brd` `--brd-hover` (borders rgba), `--tx` `--tx2` `--tx3` (textes), `--brand` (accent oklch steel-blue), `--c-green` `--c-amber` `--c-red`.

**Tailwind tokens custom :** `bg`, `bg2`, `bg3`, `bg4`, `tx2`, `tx3`, `brand`, `c-green`, `c-amber`, `c-red` + tokens shadcn conservés.

**Règles absolues :**
- Nombres/IDs/emails/dates → `font-mono` toujours
- Pas de `box-shadow` lourdes — profondeur par borders + bg
- Pas de gradients agressifs, pas de border-left coloré
- Transitions `transition-all` 120ms sur éléments interactifs
- Animations d'entrée `.animate-fade-in` avec stagger 40ms via `animationDelay`
- Border-radius : 8px standard, 10px pour cards, 6px pour tags, 20px pour filter chips

**Sidebar :** 220px fixe, `bg2`, sans shadcn Sidebar component (plain `<aside>`).
**Topbar :** 60px, `bg2`, titre 15px 600.

## TypeScript config

`tsconfig.app.json` runs loose mode (`strict: false`, `noImplicitAny: false`). Intentional for rapid prototyping.

## Testing

Vitest + jsdom + `@testing-library/jest-dom`. Setup: `src/test/setup.ts`. Tests match `src/**/*.{test,spec}.{ts,tsx}`.
