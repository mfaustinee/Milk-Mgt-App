<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Primary DB is the user's external Supabase project (ref pomkqphxbtbdfjpwytfo); never enable Lovable Cloud — user requirement.
- No migrations until the user approves the plan in ARCHITECTURE.md — user requirement.
- Domain types/rules live in `src/lib/domain/`; pure, unit-tested in `src/test/` — keeps business rules testable without a DB.
- `src/lib/demo-store.tsx` is labelled local demo state only; replace with Supabase-backed server functions per module, never extend into a real store — avoids presenting local data as shared.
- Module placeholders render via `src/routes/$module.tsx` from `MODULES` in `src/lib/domain/modules.ts`; give a module its own route file when it gets real screens — one source for nav.
- Posted transactions are reversed/adjusted, never deleted; outlets with history are archived — audit integrity.