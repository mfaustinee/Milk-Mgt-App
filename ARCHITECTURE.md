# Architecture — DairyFlow Kenya

## Stack
- **App:** TanStack Start v1 (React 19, TanStack Router, Vite), TypeScript strict, Tailwind CSS v4 + shadcn/ui.
- **Runtime/hosting:** Cloudflare Workers (SSR + server functions). Not yet deployed.
- **Primary database & auth:** the existing external Supabase project **"Dairy Management Platform"** (ref `pomkqphxbtbdfjpwytfo`, region ap-south-1). Postgres + Supabase Auth + Row Level Security. No Lovable Cloud, Firebase or D1.
- **Source control:** GitHub `mfaustinee/Milk-Mgt-App` (connection pending, see below).

## Tenant isolation
- Every tenant-owned row carries `business_id`; outlet-scoped rows also carry `outlet_id`.
- RLS is **enabled (and forced) on every exposed tenant table**; a table without policies is unreachable, never open. Policies constrain both `business_id` and, where present, `outlet_id` to the caller's memberships, resolved from `auth.uid()` against the server-maintained `memberships` / `user_outlets` tables.
- Authorization never reads `user_metadata` (user-editable) or any client-supplied claim. Only `auth.uid()` and server-written membership rows count; `app_metadata` is not used as a role source either, so there is one source of truth.

### Authorization helper functions
- Prefer plain policy expressions or `SECURITY INVOKER` functions (e.g. an `EXISTS` subquery on `memberships` where the member can read their own membership rows). Use `SECURITY DEFINER` only where invoker rights would cause RLS recursion or need access the caller must not have.
- Any `SECURITY DEFINER` helper (candidates: `is_business_member(business_id)`, `has_outlet_access(outlet_id)`, `has_role(business_id, role)`):
  - lives in a **private, non-exposed schema** (e.g. `app_private`), never `public`; that schema is not in the API's exposed schemas and `USAGE` is granted only to roles that need it;
  - declares a fixed `SET search_path = ''` and schema-qualifies every reference;
  - checks `auth.uid()` explicitly inside the body (returns false when null) and only ever answers about the calling user — it takes no user id parameter;
  - is `STABLE`, returns only a boolean, and owned by a dedicated non-superuser role where possible;
  - has `EXECUTE` revoked from `PUBLIC` and `anon`, and granted narrowly (normally only `authenticated`).
- Every function is reviewed before merge for RLS bypass: what rows it can read/write with definer rights, whether any input can widen that, and whether it can leak existence of other tenants' data.
- Roles live in a separate `memberships` table (never on a profile row). Platform Administrator is a platform-level grant, not tenant-assignable.
- Server functions never trust client-supplied `business_id`/`outlet_id`: they resolve the caller from the verified Supabase JWT, then check membership server-side; RLS is the second wall.
- **No service-role key by default.** Normal app operations run as the signed-in user so RLS applies. A service-role key is added only if a specific trusted server-side operation is identified that cannot run under user RLS; it would then be documented here, kept in server-only code (`*.server.ts`), and never reach the browser.

## Module boundaries (planned order)
1. Business setup & outlets 2. Users/roles 3. Suppliers + Milk reception & quality 4. Inventory, production (versioned recipes, batch snapshots) & transfers 5. Sales/POS (cash & M-Pesa; **no customer credit**) 6. Purchases (walk-in suppliers allowed; optional approval) & expenses 7. Petty cash (dedicated float; **no imprest**) & accounting 8. Dashboards/reports & audit trail 9. Offline PWA & sync.

Each module owns its tables and `src/lib/<module>/*.functions.ts`; modules talk to finance only through a **posting service** that writes balanced journal entries.

## Accounting
- Double-entry from day one: `accounts`, `journal_entries`, `journal_lines` (sum debits = sum credits, enforced by a constraint trigger).
- Accrual basis default; cash-basis reports derived from settlement data.
- Posted records are immutable: corrections are reversal/adjusting entries. Price, product and recipe snapshots are stored on each transaction line.
- Append-only `audit_log` (insert-only via trigger; no update/delete grants).

## Offline & sync
- PWA with an IndexedDB outbox per device. Each operation has a client-generated UUID → idempotent upsert on the server.
- Server is the source of truth; local data is a working queue, never presented as shared.
- Conflicts (e.g. edits to the same master record) are detected by row version and surfaced to the user for explicit resolution; posted transactions never merge silently.
- Service worker only on the published app, never in preview.

## Current state
- UI shell, dashboard, setup, outlets, users & roles screens, module placeholders.
- All data is **local demo state** in browser localStorage (`src/lib/demo-store.tsx`), clearly labelled; it is not migrated.

## Pending connections
### External Supabase (needed before any database work)
Set in Lovable → Project Settings → Secrets (server-side):
- `SUPABASE_URL` = `https://pomkqphxbtbdfjpwytfo.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` (anon/publishable key — safe for browser too)
Browser config: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
Supabase Auth: add the preview and future production URLs to Auth → URL configuration (redirect URLs).

### GitHub
Connect via Lovable Project Settings → Git. Note: Lovable's Git sync creates a **new** repository; it cannot link an existing one. Options: let it create a new repo, or delete/rename the empty `Milk-Mgt-App` first and use that name.

### Cloudflare
No resources created yet. The app builds for Cloudflare Workers; deployment target to be decided (Lovable publish vs own Cloudflare account).

## Proposed first migration (for review — NOT run)
1. `businesses` (id, name, kra_pin, county, phone, currency default 'KES', timezone default 'Africa/Nairobi', created_at)
2. `business_activities` (business_id, activity enum)
3. `outlets` (id, business_id, name, location, activity, status enum active|inactive|archived; no hard delete with history — enforced by FK `ON DELETE RESTRICT` from transactions)
4. `profiles` (user_id → auth.users, full_name, phone)
5. `app_role` enum + `memberships` (user_id, business_id, role) + `user_outlets` (user_id, outlet_id; trigger ensures outlet.business_id matches membership)
6. `platform_admins` (user_id)
7. `app_private` schema (not exposed) holding any authorization helpers, following the rules in *Authorization helper functions* (`SECURITY INVOKER` preferred; `SECURITY DEFINER` only where justified, fixed `search_path`, explicit `auth.uid()` check, `EXECUTE` granted only to `authenticated`)
8. `ENABLE` + `FORCE ROW LEVEL SECURITY` and policies on every exposed table, scoped by `business_id` / `outlet_id` via memberships; explicit GRANTs; `audit_log` (append-only) with triggers on the above.