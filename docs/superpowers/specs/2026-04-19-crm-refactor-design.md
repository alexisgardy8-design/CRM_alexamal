# CRM Refactoring — Design Spec
Date: 2026-04-19  
Stack: Vite · React 18 · TypeScript · TailwindCSS · Shadcn UI · Express · Prisma · PostgreSQL

---

## Contexte

Application CRM B2B (Responsage Prospector) pour identifier et prospecter des contacts dans de grandes entreprises françaises. Le projet est actuellement 100% frontend avec des données statiques (`mockData.ts`). Trois phases de refactorisation sont prévues.

---

## Phase 1 — Correction de l'architecture, imports et design

### 1.1 Structure des fichiers

**Problème actuel :** code dans `src/component/` (singulier), tous les imports utilisent `@/components` (pluriel) → tout est cassé. `main.tsx` est dans `src/component/` au lieu de `src/`. La page `Database` est importée dans `App.tsx` mais le fichier n'existe pas.

**Structure cible :**

```
src/
├── main.tsx
├── index.css
├── App.tsx
├── App.css
├── vite-env.d.ts
├── components/
│   ├── ui/               ← Shadcn (inchangés)
│   ├── crm/              ← renommé depuis CRM/ (lowercase)
│   │   ├── ContactCard.tsx
│   │   ├── ContactDetailPanel.tsx
│   │   ├── AddContactDialog.tsx
│   │   └── NetworkGraph.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   └── AppSidebar.tsx
│   └── NavLink.tsx
├── context/
│   └── CRMContext.tsx
├── data/
│   └── mockData.ts       ← temporaire, remplacé en Phase 2
├── hooks/
│   └── use-toast.ts
├── lib/
│   └── utils.ts
├── pages/
│   ├── Dashboard.tsx
│   ├── Prospecting.tsx
│   ├── Database.tsx      ← à créer (manquant)
│   ├── NetworkMap.tsx    ← renommé depuis networkMap.tsx
│   ├── SavedLists.tsx
│   ├── Settings.tsx
│   └── NotFound.tsx
├── types/
│   └── crm.ts
├── utils/
│   └── scoring.ts
└── test/
    ├── setup.ts
    └── example.test.ts
```

**Règles :**
- `vite.config.ts` : alias `@` → `./src` (déjà correct, inchangé)
- `components.json` : mettre à jour `tailwind.css` → `src/index.css`
- Tous les imports cassés sont corrigés après le renommage

### 1.2 Système de design Dark-first

**Palette HSL (variables CSS dans `index.css`) :**

| Rôle | Couleur | Usage |
|---|---|---|
| `--background` | slate-950 `#0a0f1e` | Fond global |
| `--card` | slate-900 `#0f172a` | Cards, panels |
| `--border` | slate-800 `#1e293b` | Séparateurs |
| `--foreground` | slate-100 | Titres, valeurs |
| `--muted-foreground` | slate-400 | Labels, sous-titres |
| `--primary` | indigo-500 `#6366f1` | CTA, sélection active |
| `--primary/10` | indigo-400/10 | Halos, hover states |
| `--warm` | amber-400 | Contacts chauds |
| `--success` | emerald-400 | Scores élevés (≥ 80) |
| `--danger` | rose-500 | Scores faibles (< 40) |

**Composants améliorés :**

- **Sidebar** : fond `slate-950`, item actif avec bordure gauche indigo + glow subtil (`shadow-[0_0_12px_rgba(99,102,241,0.15)]`)
- **Cards** : `slate-900` + border `slate-800`, hover → `border-indigo-500/30` + légère élévation
- **Company Header (Dashboard)** : gradient `indigo-900 → slate-900`, logo glassmorphism (`bg-white/5 backdrop-blur`)
- **Stats Row** : icônes colorées sur `slate-800`, valeurs clés en `text-indigo-400`
- **ContactCard** : anneau SVG pour le score (vert/orange/rouge), badge département en pill coloré
- **Micro-animations** : `transition-all duration-200` partout, `animate-pulse` sur indicateurs chauds, `animate-fade-in` sur les listes

### 1.3 Architecture React

- **React Query** : déjà présent, configuré avec `staleTime: 5min`, `retry: 1`, `refetchOnWindowFocus: false`
- **CRMContext** : conservé pour l'état UI (company sélectionnée, contact sélectionné, filtres, weights)
- **Optimisation re-renders** : `useMemo` sur les listes filtrées, `useCallback` sur les handlers — vérification et complétion

---

## Phase 2 — Persistance des données

### 2.1 Architecture monorepo

```
/
├── src/                    ← frontend Vite
├── server/
│   ├── index.ts            ← Express app (port 3001)
│   ├── routes/
│   │   ├── companies.ts
│   │   ├── contacts.ts
│   │   ├── connections.ts
│   │   ├── triggers.ts
│   │   └── outreach.ts
│   └── tsconfig.json
├── prisma/
│   └── schema.prisma       ← à la racine pour que `prisma` CLI le trouve
├── shared/
│   └── types/
│       └── crm.ts          ← source unique des types (front + back)
├── scripts/
│   └── seed.ts
├── docker-compose.yml
├── .env
└── package.json
```

### 2.2 Docker Compose

```yaml
services:
  db:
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

### 2.3 Variables d'environnement (`.env`)

```
DATABASE_URL="postgresql://crm:crm_secret@localhost:5432/crm_db"
PORT=3001
```

`.env` ajouté au `.gitignore`.

### 2.4 Schéma Prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Company {
  id               String         @id
  name             String
  sector           String
  headcount        Int
  revenueBand      String
  logoPlaceholder  String
  departments      String[]
  contacts         Contact[]
  triggers         TriggerEvent[]
}

model Contact {
  id             String   @id
  firstName      String
  lastName       String
  jobTitle       String
  department     String
  email          String   @unique
  linkedinUrl    String
  seniorityLevel String
  relevance      String
  score          Int
  isWarm         Boolean
  warmConnection String?
  photoUrl       String?
  company        Company  @relation(fields: [companyId], references: [id])
  companyId      String
}

model TriggerEvent {
  id          String   @id
  date        DateTime
  title       String
  description String
  type        String
  company     Company  @relation(fields: [companyId], references: [id])
  companyId   String
}

model Connection {
  id       String @id @default(cuid())
  sourceId String
  targetId String
  type     String

  @@unique([sourceId, targetId])
}

model OutreachSuggestion {
  id        String @id @default(cuid())
  contactId String
  channel   String
  subject   String
  message   String
  priority  Int
}
```

### 2.5 API REST Express

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/companies` | Liste toutes les entreprises |
| GET | `/api/companies/:id/contacts` | Contacts d'une entreprise |
| GET | `/api/companies/:id/triggers` | Événements déclencheurs |
| GET | `/api/companies/:id/connections` | Graphe de connexions |
| GET | `/api/companies/:id/outreach` | Suggestions de prospection |
| POST | `/api/contacts` | Ajouter un contact |

**Proxy Vite (dev)** dans `vite.config.ts` : `/api/*` → `http://localhost:3001` → pas de CORS

**Scripts `package.json` à ajouter :**
```json
"dev:server": "tsx watch server/index.ts",
"dev:all": "concurrently \"npm run dev\" \"npm run dev:server\""
```

**Migration React Query :** remplacement des imports `mockData` par des hooks `useQuery` appelant l'API REST. `CRMContext` ne contient plus de données, seulement l'état UI.

---

## Phase 3 — Ingestion CSV

### 3.1 Script `scripts/seed.ts`

**Invocation :** `npx tsx scripts/seed.ts --companies=data/companies.csv --contacts=data/contacts.csv`

**Pipeline :**
1. Parse CSV (`csv-parse` en mode sync)
2. Validation ligne par ligne (Zod)
3. Log des erreurs avec numéro de ligne + message
4. Upsert par batch de 100 (Prisma `upsert` sur `email` pour contacts, `id` pour companies)
5. Résumé final : `X insérés, Y mis à jour, Z erreurs`

### 3.2 Schémas Zod

```ts
const ContactRowSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  jobTitle: z.string().min(1),
  department: z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other']),
  email: z.string().email(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  seniorityLevel: z.enum(['C-Suite', 'VP', 'Director', 'Manager', 'Staff']),
  relevance: z.enum(['High', 'Medium', 'Low']),
  score: z.coerce.number().int().min(0).max(100),
  isWarm: z.coerce.boolean(),
  companyId: z.string().min(1),
  warmConnection: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal('')),
})

const CompanyRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  sector: z.string().min(1),
  headcount: z.coerce.number().int().positive(),
  revenueBand: z.string().min(1),
  logoPlaceholder: z.string().min(1),
})
```

### 3.3 Comportement

- Lignes invalides → loguées (ligne + champ + raison), skippées (le script continue)
- Doublons sur `email` (contacts) ou `id` (companies) → `upsert`
- Transactions par batch de 100 lignes
- `mockData.ts` converti en CSV de référence fourni dans `scripts/data/` pour le seeding initial

### 3.4 Dépendances ajoutées

```json
"dependencies": { "csv-parse": "^5.x", "express": "^4.x", "@prisma/client": "^5.x" },
"devDependencies": { "tsx": "^4.x", "prisma": "^5.x", "concurrently": "^9.x", "@types/express": "^4.x" }
```

---

## Ordre d'implémentation

1. **Phase 1.1** — Déplacer les fichiers, corriger les imports, créer `Database.tsx`, vérifier `npm run build`
2. **Phase 1.2** — Design dark-first (Dashboard, Prospecting en priorité)
3. **Phase 1.3** — Configurer QueryClient defaults, vérifier useMemo/useCallback
4. **Phase 2.1** — `docker-compose.yml` + `.env` + Prisma init + schéma + `prisma migrate dev`
5. **Phase 2.2** — Serveur Express avec toutes les routes REST
6. **Phase 2.3** — Migration des pages vers React Query + fetch API, suppression de `mockData.ts`
7. **Phase 3** — Script CSV : schémas Zod, parsing, upsert, rapport

---

## Décisions clés

| Décision | Choix | Raison |
|---|---|---|
| Backend | Express + Prisma | Simple, bien documenté, génère depuis les types TS |
| Design | Dark-first slate-950 + indigo | Premium SaaS B2B, réduit fatigue écran |
| CSV | CLI uniquement (`tsx scripts/seed.ts`) | Seeding initial, pas un flux métier récurrent |
| Monorepo | `/server` + `/src` dans un repo | Partage des types, proxy Vite, pas de CORS |
| Types | `/shared/types/crm.ts` | Source unique de vérité pour front et back |
| Prisma | Côté serveur uniquement | Jamais importé dans le code React |
| mockData.ts | Supprimé en fin de Phase 2 | Pas de coexistence longue durée |
