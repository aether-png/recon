# Recon

Recon is an MCP guardrail for Northwind workplace process. When someone asks their AI tool how to do something that Northwind has a rule about, the AI calls Recon first. Recon checks the request against readable rule pages, and code (not the LLM) decides whether to allow, nudge, ask, or block.

Built for the Recon Agent Harness take-home. I chose the Guardrails layer. Safety and Behaviour are described below but not built.

## Demo

![Friday block in Cursor](docs/friday-cursor.png)

Friday 15:00, simulated with the `RECON_NOW` server env var. Cursor called `check_plan`, and Recon returned REL-01 `block_until_signoff`. It was decided at Tier 0 with no LLM call.

![Friday decision in the UI](docs/friday-ui.png)

The same decision in the UI: context, raw verdict, tier, and the policy row that fired. Rows timestamped 11:42:30 are seeded demo data, not real decisions.

![Thursday allow in Cursor](docs/thursday-cursor.png)

A real Thursday, same question: Recon returned allow. The extra "still required" bullets were added by the Cursor model after it read the rule files, not by Recon.

![Thursday decision in the UI](docs/thursday-ui.png)

The Thursday decision in the UI: verdict `fits`, tier `rules`.

## Why it is built this way

The brief asks what it means to control an LLM rather than just prompt it. My answer: the LLM is the last resort, and code owns everything that must be reliable. Dates, rule conditions and the final action are plain code. I also only had a free Gemini tier (about 20 requests a day), so an LLM-first design was not workable.

## Architecture

```mermaid
flowchart LR
Request --> Context
Context --> Tier0
Tier0 --> Policy
Tier0 --> Tier1
Tier1 --> Policy
Tier1 --> Tier2
Tier2 --> Policy
Policy --> Response
Policy --> Log
Log --> API
API --> UI
```

Decisions use the cheapest tier first:

- **Tier 0, rules:** each rule page has intent patterns and date conditions in its frontmatter. Weekday, hour and month-end checks run in code, never in a model.
- **Tier 1, local embeddings:** a small local sentence model for paraphrases with no keywords. It can return a conflict only at or above a similarity threshold. Ambiguous cases go on to Tier 2 or to "ask".
- **Tier 2, LLM:** handles what remains. A provider error or quota failure produces verdict `unknown`, which the policy maps to "ask" (fails safe).

**Current state:** the MCP server runs Tier 0, then the LLM provider. Tier 1 is implemented in core and unit-tested with a stub embedder, but it is not wired into the MCP server and has not been measured end to end. The demo above ran Tier 0 only.

Code then applies a decision table using the rule's severity, its reversibility and the verdict confidence. The LLM never chooses the action.

MCP tools: `check_plan`, `record_override`, `list_rules`. `RECON_NOW` is a server environment variable used only for demos. It is deliberately not a tool argument, so a calling AI cannot dodge a time-based rule by choosing a safer date.

## Run

Requires Node 20+ and pnpm (`npm install -g pnpm`).

1. `pnpm install` (approve native builds for esbuild, onnxruntime-node and protobufjs if asked).
2. Copy `.env.example` to `.env`. Set `LLM_PROVIDER` to `mock`, `gemini` or `groq`, plus the matching key.
3. `pnpm test`
4. `pnpm seed` adds marked demo entries. Reruns skip if seeded entries already exist.
5. Start the services in separate terminals: `pnpm --filter @recon/mcp start`, `pnpm --filter @recon/api start`, `pnpm --filter @recon/ui dev`. Open the Vite URL.
6. `pnpm eval:mock` runs the mock provider and writes `eval/results.mock.json`. `pnpm eval` uses the configured real provider.

Cursor MCP config: the command is `<repo>/node_modules/.bin/tsx.cmd` and the argument is `<repo>/packages/mcp/src/start.ts`. Replace `<repo>` with your local absolute path. Set `LLM_PROVIDER` in the server `env`. My demo used `mock`, which is fine because Tier 0 decided both requests.

The UI uses plain React components. beui Pro is not integrated: I did not have installation documentation, and I did not fake it.

## What was verified

- 19 unit and integration tests pass: the policy table, Tier 0 rules, Tier 1 routing with a stub embedder, and the MCP `check_plan` call over the SDK.
- Cursor with a Grok model, one run per scenario. With `RECON_NOW=2026-12-11T15:00:00Z` the Friday request returned REL-01 `block_until_signoff`. On a real Thursday the same request returned allow. Both were Tier 0 decisions with no LLM call.
- Embedding sanity check on 6 pairs: paraphrases scored 0.42 to 0.54, unrelated pairs 0.02 to 0.06.
- A clean clone of the repo installs.

## What was not verified

- **No accuracy result.** `eval/results.mock.json` is a mock-provider run that only exercises the runner and says nothing about accuracy. A Gemini run hit HTTP 429 quota errors on every case and is not counted.
- **Tier 1 is not wired into the MCP server** and its thresholds are untuned placeholders. There is no tuning script and no per-tier eval metrics. `eval/dev.json` (20 cases) is drafted but unused.
- **Tier 2 was never run against a live model.**
- No cases were added to deliberately defeat Tier 0, and the MCP server has no embedder warm-up (the model's first load took about 6.7 s in my check).
- The stale-rule and gap views use seeded entries, not observed usage.
- Rule times are evaluated in UTC. A real deployment needs a per-company timezone.
- Fresh-clone test, seed and UI build were not independently verified.

## Design decisions

- The verdict schema narrows what the LLM can return. Policy code, not the model, picks the action.
- Six short pages do not need a vector database, so retrieval is keyword and tag matching.
- Gemini, Groq and mock providers share one `judge()` interface. Groq is implemented but was not used in the Cursor demo.
- Date and time logic is code because LLMs are unreliable at it.

## Novel ideas

- **Override as signal:** overrides are logged with reasons. A rule with several hits and a high override rate is flagged as possibly stale.
- **Gap detection:** requests that match no rule are logged as a backlog of docs Northwind may need to write.
- **Risk-based action:** the action depends on rule severity, reversibility and confidence, in a decision table in code.

## Safety and Behaviour (not built)

**Safety** would protect the system from malicious or sensitive input, including redaction of customer data before it reaches a model, and audit controls on the log.

**Behaviour** would define tone, escalation, and how Recon asks questions so that people learn the rule instead of just being told. Today the questions are static, per rule.

## Product thinking

The customer is an engineering lead at a 20 to 200 person company where everyone uses AI individually. MCP is the wedge: it works inside tools people already use, so adoption cost is low. The moat is the company-specific rule set plus the decision and override history. Metrics: catch rate, false-positive rate, override rate, uncovered requests.

## Known weaknesses

- A calling AI can skip the tool. The tool description was followed in one run per scenario, which is a sample of two. Server instructions or placing Recon in the request path would reduce skips.
- Rule pages sit in the workspace, so the client can read them directly (Cursor did on the Thursday run). A real deployment would keep rules outside the repo.
- The client rewrites Recon's output. On Thursday it added rule details after an allow. On Friday it relayed the clarifying questions as a checklist instead of asking them one at a time.
- Conflict reasons are generic ("production release policy applies").
- Rules need hand-written intent patterns and conditions. A next step is an LLM suggesting them, with human approval.
- Alert fatigue is not validated on real use. Overrides are logged per rule.

## Next

Tune the Tier 1 thresholds on the dev set and wire Tier 1 into the MCP server. Run the full eval split by tier, including cases that Tier 0 should miss. Evaluate Tier 2 with a larger quota. Add the Safety and Behaviour layers.
