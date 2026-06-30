# Extraction Report
**Date:** 2026-06-29
**Project:** D-Core Construction AI Comms OS

## Items Transferred → DCORE Operating System

| # | Item | Type |
|---|---|---|
| 1 | Kanban pipeline board (7 stages) | Page |
| 2 | Lead detail view | Page |
| 3 | WhatsApp-style inbox | Page |
| 4 | Appointments module | Page |
| 5 | Quotes module | Page |
| 6 | Tasks module | Page |
| 7 | Analytics dashboard (Recharts) | Page |
| 8 | Settings panel | Page |
| 9 | Command Centre dashboard | Page |
| 10 | Sidebar navigation layout | Component |
| 11 | DB schema: leads | Schema |
| 12 | DB schema: conversations + messages | Schema |
| 13 | DB schema: appointments | Schema |
| 14 | DB schema: quotes | Schema |
| 15 | DB schema: tasks | Schema |
| 16 | DB schema: settings | Schema |
| 17 | API routes: leads (CRUD + qualify) | Route |
| 18 | API routes: conversations + messages | Route |
| 19 | API routes: appointments | Route |
| 20 | API routes: quotes | Route |
| 21 | API routes: tasks | Route |
| 22 | API routes: analytics | Route |
| 23 | API routes: settings | Route |
| 24 | OpenAPI 3.1 spec (40+ endpoints) | Spec |
| 25 | Orval codegen config | Config |
| 26 | 40x shadcn/ui components | UI Lib |
| 27 | Recharts wrapper (chart.tsx) | Component |
| 28 | Pino logger singleton | Lib |
| 29 | Custom fetch (proxy-aware) | Lib |
| 30 | use-mobile hook | Hook |
| 31 | use-toast hook | Hook |
| 32 | App.tsx router + layout | Core |
| 33 | index.css design tokens | Styles |

## Items Transferred → D-Core Construction Website

| # | Item | Type |
|---|---|---|
| 34 | theme.css — dark industrial token set | Brand |
| 35 | Primary colour: amber hsl(35 100% 50%) | Brand |
| 36 | Font: Inter / uppercase / tracking-widest | Brand |
| 37 | Border-radius: 0rem (sharp industrial) | Brand |
| 38 | Logo lockup: D-CORE / CONSTRUCTION OS | Brand |
| 39 | Services list: Loft / Extensions / Kitchen / Whole House | Content |
| 40 | Company data: phone, postcode, service area | Content |
| 41 | 40x shadcn/ui components | UI Lib |

## Items Requiring Owner Action (NOT transferred — need external setup)

| Item | Reason |
|---|---|
| AI qualify endpoint | Needs OpenAI/Claude API key + real logic |
| WhatsApp channel | Needs Meta Business API credentials |
| Voice channel | Needs Twilio or WebRTC integration |
| Seed data (8 leads) | Fictional — replace with real client data before go-live |

## Totals
- **Transferred to DCORE OS:** 33 items
- **Transferred to Website:** 8 items
- **Owner action required:** 4 items
- **Total extracted:** 41 items
