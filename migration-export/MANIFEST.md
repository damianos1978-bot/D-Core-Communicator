# D-Core Construction AI Comms OS — Migration Manifest
**Date:** 2026-06-29
**Source Commit:** ccad77aa9d07c6fb0957f6451692610ec0d657e9
**Status:** EXTRACTED_AND_ARCHIVED | MIGRATION_COMPLETED

## Package Contents

### dcore-os/ — DCORE Operating System
- `db-schema/` — 7 Drizzle ORM tables: leads, conversations, messages, appointments, quotes, tasks, settings
- `api-routes/` — 8 Express route files (leads, conversations, appointments, quotes, tasks, analytics, settings, index)
- `api-spec/` — OpenAPI 3.1 spec (1061 lines, 40+ endpoints) + Orval codegen config
- `pages/` — 10 React pages: dashboard, leads kanban, conversations, appointments, quotes, tasks, analytics, settings, lead-detail, not-found
- `ui-components/` — 40 shadcn/ui components
- `hooks/` — use-mobile, use-toast
- `lib/` — utils, pino logger
- `App.tsx` — main router + sidebar layout
- `index.css` — design tokens

### d-core-construction-website/
- `brand-assets/theme.css` — full CSS token set (dark industrial, amber primary, 0-radius)
- `ui-components/` — 40 shadcn/ui components
- `content/services.md` — services list + company data

### migration-package/
- Architecture reference notes

## Brand Tokens (D-Core)
- Background: `hsl(0 0% 5%)` — near-black
- Primary: `hsl(35 100% 50%)` — construction amber
- Border: `hsl(0 0% 15%)` — dark steel
- Font: Inter, uppercase tracking-widest
- Radius: 0rem (sharp, industrial)

## Services
1. Loft Conversions
2. Extensions
3. Kitchen Refurbishments
4. Whole House Refurbishments

## Contact
- Phone: +447538001562
- Area: West London / Middlesex / 20-mile radius UB5 4SN
