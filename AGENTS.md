# DairyFlow Kenya — Codex instructions

The GitHub repository is the source of truth. Develop directly in this repository; Lovable is no longer the primary coding environment.

## Mandatory before work
- Read `CODEX_HANDOFF.md`, `README.md`, and `ARCHITECTURE.md`.
- Verify the current source tree and live Supabase state. Some docs may be stale.
- Preserve existing UI, routes, data flows and security boundaries unless a specific change requires otherwise.

## Stack and backend
- TanStack Start + React + TypeScript + Vite + Tailwind.
- Supabase project ref `pomkqphxbtbdfjpwytfo` is the existing primary database/auth provider.
- Do not introduce Firebase, Lovable Cloud database, or D1 as primary storage.
- Never commit secrets. Use ignored local env files and keep `.env.example` names-only.
- Never expose a Supabase service-role key to client code.

## Security
- Enforce tenant isolation server-side and through RLS. Never trust browser-supplied business/outlet identifiers.
- Roles are server-controlled membership records, not user metadata.
- Never grant business administrators platform-administrator rights.
- Do not weaken RLS or broad table grants to make UI features work.
- Prefer SECURITY INVOKER. SECURITY DEFINER helpers require private schema, fixed empty search_path, qualified references, explicit auth.uid() checks and narrow execute grants.
- No routine platform-admin access to private tenant financial or operational records.
- Posted transactions are reversed/adjusted, not deleted. Historical outlets are archived.

## Product decisions that must not regress
- Independent multi-tenant businesses; multiple named outlets; users assigned only to outlets within their business.
- Central collection, direct delivery to outlets, and hybrid milk flows.
- Full double-entry accounting architecture; accrual default; optional cash-basis reports.
- Petty cash is included. Imprest workflows are excluded.
- Purchases can be recorded without permanent supplier accounts; requisition/approval is optional per business.
- Standard recipes and authorized batch-specific adjustments, with immutable batch history.
- Do not treat the Users & Roles demo screen as a real invitation/membership system.

## Engineering discipline
- Use feature branches and focused commits.
- Add tests for changes, especially authorization, tenant isolation and accounting transactions.
- Run and report exact lint, test, typecheck and production-build results.
- Never claim a build, test, security check or deployment unless it actually ran.
- Do not run destructive SQL or deploy without an explicit reviewed release plan.
