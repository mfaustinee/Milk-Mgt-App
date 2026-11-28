# DairyFlow Kenya — Codex handoff

## Source snapshot
- Application: DairyFlow Kenya
- Source system: Lovable project `abd80894-cfc6-4af7-ac2f-06adb1cfe03d`
- Exact source commit imported: `d7209abd2cc9826374329c8cd267c975a126848a`
- GitHub repository: `mfaustinee/Milk-Mgt-App`
- Snapshot imported on 2026-11-28. Original source history is not imported; this is a file snapshot commit series preserving the original source SHA in this handoff.
- The GitHub repository is now the source of truth for future development. Make changes here, not in Lovable.
- `.env` and the binary favicon were deliberately excluded. No credentials should be committed.

## Application stack
- TanStack Start, React 19, TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui.
- Bun lockfile (`bun.lock`) and Bun configuration included.
- Supabase is the primary database and authentication provider.
- Existing Supabase project ref: `pomkqphxbtbdfjpwytfo` (Dairy Management Platform, ap-south-1).
- Cloudflare Workers is the intended hosting/runtime target. The app has not been deployed.
- No Firebase, Lovable Cloud database, or Cloudflare D1 as the primary database.

## Existing database foundation
The external Supabase project already has foundational tables: `profiles`, `businesses`, `business_activities`, `outlets`, `memberships`, `user_outlets`, and `audit_log`. RLS is enabled and forced on all seven tables, with narrow grants and policies. A `create_business` RPC exists. The database had zero business/test/production rows at the last verification.
Do not reset, recreate, or casually modify this database. Inspect its current schema, migrations, policies, grants and functions before proposing changes. Never place a service-role key in browser code.

## What is implemented (must be independently verified)
- Authentication routes and Supabase client integration.
- Tenant context and business membership loading.
- Business setup backed by `create_business`.
- Outlet management backed by Supabase, including archive/status behaviour.
- Foundational tenant/domain types, tests, and routing.
This does not mean production readiness or end-to-end auth verification. Run the app and test these paths.

## Known incomplete / unsafe-to-assume areas
- Users & Roles route still uses a demo/local store. It does not create real users or send invitations. Keep this clearly non-operational until a secure invitation/acceptance workflow and server-side membership/outlet assignment authorization have been designed, migrated and tested.
- Other operational dairy modules are not yet implemented; many are placeholders.
- `README.md` and `ARCHITECTURE.md` were stale in the source snapshot and need to be reconciled against code and the actual live Supabase state before being treated as authoritative.
- The application has not been built, regression-tested or deployed as part of this migration.
- The binary favicon was not exported through the available source-file interface. Re-add it from the original project if needed; do not invent a replacement or let that block source verification.

## First tasks for Codex
1. Read `AGENTS.md`, this file, `README.md`, and `ARCHITECTURE.md`.
2. Confirm GitHub `main` contains the complete source tree and compare it against the Lovable source commit/path list. Do not edit until this comparison is complete.
3. Inspect actual package scripts and Bun lockfile. Install dependencies using the supported package manager without regenerating or deleting lockfiles unnecessarily.
4. Run lint, tests, typecheck (if configured), and production build. Record exact commands, outputs and failures. Do not claim success without execution.
5. Review auth/session lifecycle, cache clearing on sign-out/user switch, tenant authorization, profile writes, business setup, outlet operations and RLS assumptions. Add/repair tests before behavioural changes.
6. Reconcile stale README and architecture docs with the live implementation and database.
7. Work in focused feature branches and small reviewable commits. No production deployment until release gates pass.

## Non-negotiable product and security constraints
- Multi-tenant isolation must be enforced server-side and by Supabase RLS. Never trust browser-supplied business or outlet IDs for authorization.
- Roles come from server-controlled membership records, never user-editable metadata. Platform Administrator is never assignable by a business.
- Business users access only their own business and assigned outlets.
- Do not broaden grants, disable RLS, or expose service-role credentials to make the UI work.
- Prefer SECURITY INVOKER. Any SECURITY DEFINER helper must be private, use a fixed empty search_path, schema-qualify references, validate `auth.uid()`, and have narrow execute grants.
- No routine platform-admin access to private tenant financial/operational records.
- Posted transactions are reversed/adjusted, never deleted. Outlets with history are archived.
- Keep full double-entry accounting in the architecture from the beginning; accrual basis default, optional cash-basis reports.
- Dedicated petty cash module; do not add imprest requests, advances, surrender or imprest reports.
- Occasional purchases without permanent supplier accounts; requisition/approval optional per business.
- Support standard recipes and authorized batch-specific formulation changes with immutable historical batch snapshots.
- Preserve multi-business/multi-outlet, central collection, direct-to-outlet and hybrid milk workflows.
- Never deploy, run destructive SQL, or modify live production records as part of ordinary coding work.
