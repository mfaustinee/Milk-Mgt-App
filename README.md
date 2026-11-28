# DairyFlow Kenya

A multi-tenant dairy business management platform for Kenyan dairy operators. The current codebase is an early application foundation, not a production-ready ERP.

## Current technical stack
- TanStack Start, React 19, TypeScript and Vite 8
- Tailwind CSS v4 and shadcn/ui components
- Supabase for authentication and PostgreSQL
- Bun lockfile and scripts
- Cloudflare Workers is the intended deployment target; no production deployment has been made.

## Current implementation status
The current source includes authentication routes, tenant context, Supabase integration, business setup, outlet management, shared UI components and foundational tests. The Users & Roles screen is still a demo/local implementation and does not create real invitations or memberships. Most operational dairy modules remain planned or placeholder work.

The existing Supabase project is external to Lovable:
- Project ref: `pomkqphxbtbdfjpwytfo`
- Project name: Dairy Management Platform
- Region: ap-south-1

The live database has a foundational tenant schema. Do not reset or recreate it. Read `CODEX_HANDOFF.md` and `ARCHITECTURE.md` before changing code or database objects.

## Local development

Prerequisites: a supported Node.js runtime and Bun version compatible with the committed `bun.lock`.

```bash
bun install --frozen-lockfile
bun run dev
```

Available scripts (from `package.json`):

```bash
bun run lint
bun run test
bun run build
bun run preview
```

There is no dedicated `typecheck` script currently. Use `bunx tsc --noEmit` as a separate check if appropriate, and report its actual result. Do not claim a check passed unless it was run.

## Supabase configuration and secrets

The generated browser client currently contains the existing Supabase project URL and publishable key in `src/integrations/supabase/client.ts`. A publishable key is intended for client use; access control must still be enforced by RLS.

The server-only client in `src/integrations/supabase/client.server.ts` reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key bypasses RLS and must never be exposed to the browser, committed, or copied into any `VITE_*` variable. Review every use of `supabaseAdmin` before enabling server-side privileged operations.

Use local environment files for development and keep them out of Git. `.env.example` is names-only guidance, not a credentials file. Never commit `.env`, `.dev.vars`, tokens, keys, or production secrets.

## Development rules

- GitHub is the source of truth. Develop in feature branches and commit focused changes.
- Enforce tenant isolation server-side and through RLS.
- Do not weaken database grants or RLS to make a screen work.
- Do not deploy or run destructive SQL without a reviewed, explicit release plan.
- Follow all requirements in `AGENTS.md` and `CODEX_HANDOFF.md`.

## Status

No production deployment has been made. The initial source migration from Lovable to GitHub is a source snapshot; it does not include secrets or a copy of the live Supabase database. The live database remains in the existing Supabase project.
