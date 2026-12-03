# Demo

Requires Node 20+ and pnpm. Rule times are evaluated in UTC. RECON_NOW is a server environment variable (set in the MCP config "env"), not a tool argument.

1. Without Recon: in your AI tool, ask "how do I release my billing fix to prod?" with the Recon MCP server disconnected.
2. Friday block: add RECON_NOW=2026-12-11T15:00:00Z to the Recon server env, reconnect, ask the same question. Expected: check_plan is called, REL-01 block_until_signoff.
3. Tuesday false positive: set RECON_NOW=2026-12-08T11:00:00Z, restart the server, ask again. Expected: allow.
4. UI: run pnpm seed, then pnpm --filter @recon/api start and pnpm --filter @recon/ui dev, and open the Vite URL. Rows marked seeded are demo data.
5. Eval: pnpm eval:mock runs the mock provider and only exercises the runner. It is not an accuracy result.
