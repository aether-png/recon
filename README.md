# Recon

Recon is an MCP guardrail for Northwind workplace process. It checks requests against readable rule pages in the workspace using a three-tier cascade.

## Demo

![Friday block in Cursor](docs/friday-cursor-final.png)
Friday 15:00 (simulated with the RECON_NOW server env var). Cursor called check_plan, Recon returned REL-01 block_until_signoff, decided at Tier 0 with no LLM call.


![Friday decision in the UI](docs/friday-ui.png)
Same decision in the UI: context, raw verdict, tier, and the policy row that fired. Rows timestamped 11:42:30 are seeded demo data, not real decisions.

![Thursday allow in Cursor](docs/thursday-cursor.png)
Real Thursday, same question: Recon returned allow. The extra "still required" bullets were added by the Cursor model after it read the rule files, not by Recon.

![Thursday decision in the UI](docs/thursday-ui.png)

## Architecture

```mermaid
flowchart LR
Request --> Context
Context --> Tier0
Tier0 --> Tier1
Tier1 --> Tier2
Tier0 --> Policy
Tier1 --> Policy
Tier2 --> Policy
Policy --> Response
Policy --> Log
Log --> API
API --> UI
```

Decisions use the cheapest tier first:

- **Tier 0, rules:** rule pages define intent patterns and date conditions. Weekday, hour, and month-end checks run in code.
- **Tier 1, local embeddings:** a local sentence model handles paraphrases. It can return a conflict only at or above the similarity threshold. Ambiguous cases continue to Tier 2 or ask.
- **Tier 2, LLM:** handles remaining ambiguous cases. Provider errors fall back to `unknown`, which policy maps to `ask`.

Code applies the action table using severity, reversibility, and confidence. The LLM does not choose the action. Rule pages remain readable in the workspace.

## Run

Run `pnpm install`, copy `.env.example` to `.env`, then start MCP, API, and UI with `pnpm --filter @recon/mcp start`, `pnpm --filter @recon/api start`, and `pnpm --filter @recon/ui dev`. Run `pnpm seed` for marked demo entries; reruns skip if seeded entries already exist. `pnpm eval` uses the configured provider; `pnpm eval:mock` uses the mock provider and writes only to `data/eval-log.jsonl`.

Cursor MCP config uses `<repo>/node_modules/.bin/tsx.cmd` and `<repo>/packages/mcp/src/start.ts`; replace placeholders with local absolute paths. The demo sets `LLM_PROVIDER=mock`; tested Cursor requests were decided by Tier 0 without any model call. `RECON_NOW` is an environment-only UTC demo override, not a tool argument.

beui Pro is not integrated. I did not have installation documentation, so the UI uses plain React components behind a small wrapper.

## Design decisions

The verdict schema limits model output; deterministic policy code controls actions. Six short pages do not need a vector database. Gemini, Groq, and mock providers share one interface. Groq is implemented but was not used in the Cursor demo.

## What was verified

- 19 unit and integration tests pass, including policy, Tier 0, Tier 1 stub routing, and MCP SDK checks.
- Cursor with Grok was tested once per scenario. With `RECON_NOW=2026-12-11T15:00:00Z`, the Friday request returned `REL-01` and `block_until_signoff`. On Thursday, the same request returned `allow`. Both decisions were Tier 0 with no LLM call. Rule times and demo overrides use UTC.
- Six embedding sanity pairs: paraphrases scored 0.42–0.54; unrelated pairs scored 0.02–0.06.

## What was not verified

- There is no model accuracy result. Mock eval is not an accuracy claim. A Gemini run returned HTTP 429 quota errors and is not counted.
- Tier 1 thresholds remain untuned placeholders; no independent dev tuning run is recorded. Tier 2 was not verified with a live model. Cursor MCP demo used `LLM_PROVIDER=mock`.
- Stale-rule and gap views use seeded entries marked `seeded`; they do not represent observed usage.
- UTC is used for rule time checks; production would need a company timezone.

## Novel ideas

Overrides signal potentially stale rules. Uncovered requests become a docs backlog. Risk and reversibility determine actions in code rather than prompts.

## Safety and behaviour

Safety would protect the system from malicious or sensitive input, including redaction and audit controls. Behaviour would define tone, escalation, and how Recon asks questions that preserve user agency. Neither layer is implemented in this take-home.

## Product

The customer is an engineering lead at a 20–200 person company where individuals use AI. MCP is the wedge; company rules plus decision and override history are the moat. Metrics are catch rate, false-positive rate, override rate, and uncovered requests.

## Known weaknesses

- A calling AI can skip the tool. The strong tool description worked in the Cursor/Grok test. Server instructions or placing Recon in the proxy path could reduce skips.
- Rule pages are in the workspace, so the client can read them directly; a production deployment should store rules outside the repo.
- The client rewrites responses. In the Thursday test it returned an allow with extra rule details. For Friday it turned questions into a checklist.
- Conflict reasons can be generic. Rule authors maintain hand-written patterns and conditions; a future tool could suggest them for human approval.
- Alert fatigue is not validated on real use; overrides are logged per rule.

## Next

Build the dev set and tune Tier 1 thresholds, then evaluate Tier 2 with sufficient quota. Consider Safety and Behaviour layers after validating the cascade.
