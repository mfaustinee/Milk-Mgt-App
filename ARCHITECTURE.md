# DairyFlow Kenya — architecture and current state

## 1. Product direction

DairyFlow Kenya is intended to be a multi-tenant SaaS platform for independent dairy businesses in Kenya. It must support different dairy business models, multiple named outlets, and central collection, direct-to-outlet delivery and hybrid milk flows.

The complete product scope is documented in the Product Blueprint and Technical Master Specification PDFs previously supplied to the project owner. This repository contains only the initial application foundation.

## 2. Current technology architecture

- **Web application:** TanStack Start, React 19, TypeScript, Vite 8, Tailwind CSS v4.
- **Primary database and authentication:** the existing external Supabase project, ref `pomkqphxbtbdfjpwytfo`.
- **Hosting target:** Cloudflare Workers; not yet deployed.
- **Source control:** GitHub repository `mfaustinee/Milk-Mgt-App`.
- **Package management:** Bun; `bun.lock` is committed.

No Firebase, Lovable Cloud database or Cloudflare D1 is the primary database.

## 3. Live Supabase foundation (previously verified)

The existing Supabase database contains the foundational tables:
- `profiles`
- `businesses`
- `business_activities`
- `outlets`
- `memberships`
- `user_outlets`
- `audit_log`

RLS was enabled and forced on all seven tables. Policies and narrow grants were applied, audit triggers were created, and a `create_business` RPC was verified. The last recorded verification found zero business, test or production rows. This is a historical verification snapshot; inspect the live project before relying on it.

**Important migration gap:** the source snapshot includes `supabase/config.toml`, but does not include the SQL migration files that produced the live foundation. Codex must inspect the live Supabase migration history and schema, recover or reconstruct a checked-in baseline migration safely, and avoid replaying existing DDL against the live database. Do not reset the project.

## 4. Current application implementation

Included in the source:
- Supabase browser and server client wrappers.
- Authentication routes and middleware.
- Tenant context and membership/business loading.
- Business setup using the `create_business` RPC.
- Outlet management using Supabase-backed operations.
- Foundational domain types, rules, routing and tests.
- Shared UI component library.

Needs verification or implementation:
- Full signup/login/password-reset/session lifecycle and production auth testing.
- Cache clearing on sign-out and account/business switching.
- Complete server-side authorization and RLS alignment for every data operation.
- Users & Roles: currently demo/local only; no real invitations or membership creation.
- Secure invitation acceptance, expiry/revocation, outlet assignment, role changes and audit trail.
- Dairy operations, inventory, purchasing, POS, accounting, petty cash, production and reporting modules.
- Offline-first synchronization and device authorization.
- Production monitoring, backups, recovery, CI and deployment configuration.

## 5. Privileged server client warning

`src/integrations/supabase/client.server.ts` creates a server-side client using `SUPABASE_SERVICE_ROLE_KEY`. This key bypasses RLS. The module must remain server-only; do not import it into browser-reachable modules, route components, or client bundles. Review all `supabaseAdmin` call sites, and prefer authenticated user-scoped clients and narrow database functions wherever possible. Do not add service-role access merely to bypass current authorization restrictions.

The browser client currently has the project URL and Supabase publishable key in its generated source. Publishable keys are not secrets; RLS is the security boundary.

## 6. Tenant security model

- The authenticated identity and server-controlled membership determine the tenant.
- Business/outlet IDs supplied by the browser are selectors, not proof of authorization.
- Business users must never cross tenant boundaries.
- Roles must not be read from user-editable metadata.
- Platform Administrator is never assignable by business administrators.
- RLS, narrow grants and explicit server-side authorization must agree.
- Prefer SECURITY INVOKER. Any SECURITY DEFINER function needs a private schema, fixed empty search_path, qualified references, explicit auth.uid() checks and narrow execute grants.
- No routine platform-admin access to tenant financial or operational records.

## 7. Product rules that must be preserved

- Multiple independent businesses, one or multiple named outlets per business.
- Outlet membership assignments are confined to one business.
- Support central collection, direct deliveries and hybrid distribution.
- Full double-entry accounting architecture from the beginning; accrual default and optional cash-basis reports.
- Dedicated petty cash module; do not introduce imprest requests, advances, surrender or imprest reports.
- Purchases without permanent supplier accounts; optional requisition and approval workflow.
- Standard recipes plus authorized batch-specific changes with historical recipe and quantity snapshots.
- Posted transactions are reversed/adjusted, not deleted; outlets with history are archived.

## 8. Delivery status and next engineering gates

No production deployment has been made. The source migration to GitHub is a snapshot, not a claim that the app builds or is production-ready.

Before feature development:
1. Verify every source file against the original Lovable commit.
2. Install from the committed lockfile.
3. Run lint, tests, typecheck and production build; capture exact output.
4. Inspect auth/session and tenant authorization paths.
5. Inspect live Supabase schema, policies, grants, functions and migration history.
6. Add tests for tenant isolation and critical transaction boundaries.
7. Create versioned migrations and CI checks.
8. Only then begin the next implementation phase and prepare a separately reviewed deployment.
