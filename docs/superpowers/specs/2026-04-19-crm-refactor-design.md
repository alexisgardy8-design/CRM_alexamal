# CRM — Refactorisation globale : Design Spec

**Date :** 2026-04-19  
**Stack :** Vite + React 18 + TypeScript + TailwindCSS + Shadcn UI  
**Décisions clés :** tRPC (backend) · Prisma (ORM) · PostgreSQL 16 (Docker) · Glassmorphism subtil (UI)

---

## Phase 1 — Architecture, imports et UI

### 1.1 Correction de la structure des fichiers

**Problème :** Le `@` alias Vite pointe vers `src/`, mais tout le code est dans `src/component/`. Les imports dans `App.tsx` et les pages utilisent déjà les chemins cibles corrects (`@/components/`, `@/context/`, `@/data/`, etc.) — ils ne résolvent pas parce que les dossiers n'existent pas aux bons emplacements.

**Fix :** Réorganisation structurelle sans réécriture de logique.

Structure cible sous `src/` :

```
src/
  main.tsx
  index.css
  App.tsx
  vite-env.d.ts
  components/
    ui/               ← shadcn (inchangé)
    layout/           ← AppLayout.tsx, AppSidebar.tsx
    crm/              ← ContactCard, ContactDetailPanel, AddContactDialog, NetworkGraph
  context/
    CRMContext.tsx
  data/
    mockData.ts       ← temporaire jusqu'à Phase 2
  types/
    crm.ts
  hooks/
    use-toast.ts
  lib/
    utils.ts
  utils/
    scoring.ts
  pages/
    Dashboard.tsx
    Prospecting.tsx
    NetworkMap.tsx
    SavedLists.tsx
    Settings.tsx
    Database.tsx
    NotFound.tsx
```

**Règle :** Aucun import ne doit être modifié — la correspondance dossier/alias est déjà correcte dans les fichiers sources. Seuls les fichiers sont déplacés.

**Vérification :** `npm run build` passe sans erreur après le déplacement.

---

### 1.2 Design UI — Glassmorphism subtil

**Direction :** Fond clair (blanc/gris très clair), cartes semi-transparentes avec blur, dégradés discrets, ombres douces. Référence visuelle : Stripe Dashboard / Linear.

**Règles Tailwind à appliquer systématiquement :**

| Élément | Classes |
|---|---|
| Cartes principales | `bg-white/70 backdrop-blur-sm border border-white/40 shadow-sm` |
| Header company | Dégradé `from-indigo-600 via-violet-600 to-purple-700` |
| Stat cards | `bg-white/60 backdrop-blur-sm` avec icône colorée |
| Sidebar | `bg-white/80 backdrop-blur border-r border-white/30` |
| Score bars | Animation CSS `width` au mount |
| ContactCards | `hover:-translate-y-0.5 hover:shadow-md transition-all duration-200` |
| Badges département | Couleur spécifique par département (inchangé) |
| Boutons primaires | `bg-gradient-to-r from-indigo-600 to-violet-600` |

**Micro-animations :**
- `animate-fade-in` sur les listes de contacts (déjà présent, à étendre)
- Hover lift (`-translate-y-0.5`) sur toutes les cartes cliquables
- Score bar animée avec `transition-[width] duration-700 ease-out`
- Sidebar collapse avec `transition-all`

**Pages prioritaires :** Dashboard, Prospecting. Les autres pages reçoivent les composants mis à jour.

---

### 1.3 Optimisation React Query

React Query est installé mais inactif. En Phase 1, on configure correctement le `QueryClient` sans activer les hooks (les données restent dans `mockData.ts` jusqu'à Phase 2) :

```ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

---

## Phase 2 — Persistance : tRPC + Prisma + PostgreSQL

### 2.1 Docker

`docker-compose.yml` à la racine du projet :

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: crm
      POSTGRES_PASSWORD: crm_secret
      POSTGRES_DB: crm_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U crm -d crm_db"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

`.env` à la racine :
```
DATABASE_URL="postgresql://crm:crm_secret@localhost:5432/crm_db"
```

`.env` est ajouté au `.gitignore`.

---

### 2.2 Schéma Prisma

Fichier : `prisma/schema.prisma`

Entités et relations (fidèles aux types TypeScript `src/types/crm.ts`) :

**Enums PostgreSQL :**
- `Department` : HR, Legal, RSE, C_Suite, Management, Other
- `SeniorityLevel` : C_Suite, VP, Director, Manager, Staff
- `OutreachChannel` : LinkedIn, Email, Phone
- `Relevance` : High, Medium, Low
- `ConnectionType` : reports_to, works_with, committee
- `TriggerEventType` : hire, initiative, press, legal, report

**Models :**
- `Company` — id (String), name, sector, headcount, revenueBand, logoPlaceholder, departments (Department[])
- `Contact` — id (String), firstName, lastName, jobTitle, department, email, linkedinUrl, seniorityLevel, relevance, score (Float), isWarm (Boolean), warmConnection?, photoUrl?, companyId (FK → Company)
- `TriggerEvent` — id, companyId (FK → Company), date, title, description, type
- `Connection` — id auto-incrémenté, sourceId (FK → Contact), targetId (FK → Contact), type
- `OutreachSuggestion` — id auto-incrémenté, contactId (FK → Contact), channel, subject, message, priority (Int)

Contrainte d'unicité : `@@unique([sourceId, targetId])` sur Connection.

---

### 2.3 Architecture tRPC

**Serveur :** Express sur port `3001` avec `@trpc/server/adapters/express`.

```
server/
  index.ts          ← Express app + tRPC middleware + CORS
  trpc.ts           ← initTRPC, router, procedure de base
  db.ts             ← singleton PrismaClient
  routers/
    companies.ts    ← list, getById
    contacts.ts     ← list (filterable par companyId, dept), create, upsert
    triggerEvents.ts ← listByCompany
    connections.ts  ← listByCompany
    outreach.ts     ← listByCompany
  _app.ts           ← merge all routers → appRouter
```

**Proxy Vite (dev)** dans `vite.config.ts` :
```ts
server: {
  proxy: {
    '/trpc': 'http://localhost:3001',
  }
}
```

**Client tRPC (frontend)** : `src/lib/trpc.ts`
```ts
export const trpc = createTRPCReact<AppRouter>();
```

`App.tsx` enveloppé dans `<trpc.Provider>` + `<QueryClientProvider>`.

**Scripts `package.json` à ajouter :**
```json
"dev:server": "tsx watch server/index.ts",
"dev:all": "concurrently \"npm run dev\" \"npm run dev:server\""
```

**Migration des pages :** Les appels directs à `mockData.ts` sont remplacés par des hooks tRPC :
- `getContactsByCompany(id)` → `trpc.contacts.list.useQuery({ companyId: id })`
- `getTriggerEventsByCompany(id)` → `trpc.triggerEvents.listByCompany.useQuery({ companyId: id })`
- etc.

Le fichier `mockData.ts` est supprimé après migration complète.

---

## Phase 3 — Ingestion CSV avec Zod + Seeding

### 3.1 Structure du script

```
scripts/
  seed.ts                   ← entry point, orchestration
  parsers/
    contacts.parser.ts      ← lecture + parse CSV contacts
    companies.parser.ts     ← lecture + parse CSV companies
  schemas/
    contact.schema.ts       ← Zod schema Contact
    company.schema.ts       ← Zod schema Company
  types.ts                  ← types partagés du script
```

**Dépendances à ajouter :** `csv-parse`, `tsx` (dev)

---

### 3.2 Schémas Zod

Les schémas Zod dans `scripts/schemas/` reprennent les types `crm.ts` avec transformations :

- `email` → `z.string().email()`
- `score` → `z.coerce.number().min(0).max(100)`
- `department` → `z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other'])`
- `isWarm` → `z.coerce.boolean()` (gère `"true"/"false"/"1"/"0"`)
- Champs optionnels (`photoUrl`, `warmConnection`) → `.optional().nullable()`

Chaque ligne CSV est validée individuellement. Les lignes invalides sont collectées dans un tableau d'erreurs et rapportées sans interrompre le traitement.

---

### 3.3 Logique d'upsert et rapport final

**Stratégie :** Upsert par `id` (clé naturelle des CSV). Traitement par batches de 100 lignes via `Promise.all`.

```ts
await prisma.contact.upsert({
  where: { id: row.id },
  create: row,
  update: row,
});
```

**Rapport de fin d'exécution :**
```
✓ Companies : 5 insérées, 0 mises à jour
✓ Contacts  : 142 insérés, 8 mis à jour, 3 ignorés (erreurs)
✗ Erreurs   :
  - Ligne 12 (contacts.csv) : email invalide "not-an-email"
  - Ligne 47 (contacts.csv) : score hors limites "150"
```

**Commande d'exécution :**
```bash
npx tsx scripts/seed.ts --companies=data/companies.csv --contacts=data/contacts.csv
```

---

## Ordre d'implémentation

1. **Phase 1.1** — Déplacer les fichiers, vérifier que `npm run build` passe
2. **Phase 1.2** — UI glassmorphism (Dashboard, Prospecting en priorité)
3. **Phase 1.3** — Configurer QueryClient defaults
4. **Phase 2.1** — docker-compose + .env + Prisma init + schema + migrate
5. **Phase 2.2** — Serveur tRPC (Express) avec tous les routers
6. **Phase 2.3** — Client tRPC frontend, migration des pages, suppression de mockData
7. **Phase 3** — Scripts CSV (schemas Zod, parsers, seed)

---

## Contraintes et décisions

- Le serveur tRPC tourne sur un processus Node séparé (pas de SSR/Next.js)
- Prisma est utilisé côté serveur uniquement (jamais importé dans le code React)
- Les types du router tRPC sont partagés via `import type` — pas de duplication
- `.env` n'est jamais commité
- `mockData.ts` est supprimé définitivement à la fin de Phase 2 (pas de coexistence longue durée)
- Le script seed utilise les IDs des CSV comme clés naturelles pour les upserts
