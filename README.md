# DairyFlow Kenya

Multi-tenant operations and accounting SaaS for Kenyan dairy businesses (milk bars, collection centres, cooling plants, distributors, mini dairies, processors). KES, Africa/Nairobi, metric units.

> **Status:** foundation only. All data you enter is **local demo data** stored in your browser. No database is connected yet.

## Run locally
```bash
bun install
bun run dev      # http://localhost:8080
bun run test     # vitest
bun run build
```

## Environment variables (names only — never commit values)
| Name | Where | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | server secret | External Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | server secret | Anon/publishable key |
| `VITE_SUPABASE_URL` | browser | Supabase URL for the client |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | browser | Publishable key for the client |

No service-role key is required. One would be added only for a specific, documented trusted server operation.

Secrets are set in Lovable → Project Settings → Secrets (or your host's secret store). Never prefix a secret with `VITE_`.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for design, tenant isolation, and pending connection steps.