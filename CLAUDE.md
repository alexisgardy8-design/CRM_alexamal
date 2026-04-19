# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server on port 8080
npm run build      # Production build
npm run lint       # ESLint check
npm run test       # Run tests once (Vitest)
npm run test:watch # Watch mode
```

Run a single test file: `npx vitest run src/path/to/file.test.ts`

## Architecture

This is a B2B sales intelligence CRM — contact scoring, network mapping, and outreach suggestion for large French enterprises (CAC40).

**Data flow:** `mockData.ts` → `CRMContext` → pages → components. There is no backend; all data is static mock data in `src/component/data/mockData.ts`.

**State management:** Single React Context (`CRMContext.tsx`) holds selected company, selected contact, department filter, search query, all contacts, and scoring weights. Access via `useCRM()` hook. No Redux/Zustand.

**Routing:** React Router v6 with 6 flat routes (no nesting): Dashboard, Prospecting, NetworkMap, SavedLists, Settings, NotFound. All wrapped in `AppLayout` + `CRMProvider`.

**Scoring system:** `utils/scoring.ts` computes a 0–100 weighted score per contact from 6 factors (title relevance, seniority, department match, internal connection, company size, trigger event). Weights are stored in context and tunable from the Settings page. Score colors map via `getScoreColor()` to Tailwind classes (`score-high`, `score-medium`, `score-low`).

**UI layer:** shadcn/ui (Radix primitives) + Tailwind CSS. Custom Tailwind tokens defined in `tailwind.config.ts` for scoring colors (`score-high/medium/low`) and warm connections (`warm`). Component library lives in `src/component/ui/`.

**Network graph:** `NetworkGraph.tsx` uses D3 force simulation to render contact relationships. Connections have types: `reports_to`, `works_with`, `committee`.

## Key files

| File | Purpose |
|------|---------|
| `src/component/CRMContext.tsx` | Global state + `useCRM()` hook |
| `src/component/types/crm.ts` | All TypeScript types (Contact, Company, TriggerEvent, etc.) |
| `src/component/utils/scoring.ts` | Score calculation logic |
| `src/component/data/mockData.ts` | All mock companies, contacts, connections, trigger events |
| `src/component/pages/` | One file per route |
| `src/component/CRM/` | Domain-specific components (ContactCard, NetworkGraph, etc.) |
| `src/component/ui/` | shadcn/ui primitives — edit rarely |

## TypeScript config

`tsconfig.app.json` runs in loose mode (`strict: false`, `noImplicitAny: false`). This is intentional for rapid prototyping — do not tighten it without discussing first.

## Testing

Vitest + jsdom + `@testing-library/jest-dom`. Setup file: `src/component/test/setup.ts` (polyfills `matchMedia`). Tests live alongside source files matching `src/**/*.{test,spec}.{ts,tsx}`. Current coverage is minimal (one smoke test).
