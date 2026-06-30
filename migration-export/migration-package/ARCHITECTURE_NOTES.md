# Architecture Reference — D-Core OS

## Stack
- React + Vite + Wouter (routing)
- TanStack Query (data fetching)
- Tailwind CSS v4 + shadcn/ui
- Recharts (analytics charts)
- Express 5 (API server)
- Drizzle ORM + PostgreSQL
- Zod v4 (validation)
- Orval (OpenAPI → TypeScript codegen)
- Pino (logging)

## Key Patterns
1. Contract-first: define OpenAPI → run codegen → use generated hooks
2. All API calls go through custom-fetch (proxy-aware, base-path safe)
3. DB numeric fields → convert to Number() in route responses
4. Logger: use req.log in routes, singleton logger elsewhere (no console.log)
5. Vite: BASE_URL from env, host 0.0.0.0, allowedHosts: true

## Codegen Commands
  pnpm --filter @workspace/api-spec run codegen
  pnpm --filter @workspace/db run push

## Port Convention
- API server: PORT env var (default 8080, proxied at /api)
- Frontend: PORT env var (assigned by Replit workflow)
