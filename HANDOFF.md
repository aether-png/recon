# Handoff

## State
- 19 tests pass (core and MCP SDK integration).
- Tier 0 (rules and date conditions) is implemented, tested, and runs in the MCP server.
- Tier 1 (local embeddings) is implemented in packages/core and unit-tested with a stub embedder. It is NOT wired into the MCP server. Thresholds are untuned placeholders.
- Tier 2 (LLM) exists behind the swappable provider interface (Gemini, Groq, mock). It has never run against a live model: the free Gemini tier returned HTTP 429.
- Verified end to end in Cursor with a Grok model, one run per scenario: Friday 15:00 (via RECON_NOW) returned REL-01 block_until_signoff; a real Thursday returned allow. Both were Tier 0, with no LLM call.
- A clean clone of the repo installs.

## Not done
- Tuning script, and per-tier eval metrics.
- Extra eval cases that Tier 0 should miss.
- MCP warm-up for the embedder, and wiring Tier 1 into the MCP server.
- Real accuracy numbers. eval/results.mock.json is a mock run only.
- Fresh-clone test, seed and UI build.

## Commands
- pnpm test
- pnpm eval:mock
- pnpm seed
- pnpm --filter @recon/api start
- pnpm --filter @recon/ui dev

## Known issues
- Live Gemini is quota-limited, so no live-provider run is verified.
- pnpm may fail inside Codex's restricted runtime with ERR_SQLITE_ERROR. Use --store-dir .pnpm-store there. It is not a repo problem.
