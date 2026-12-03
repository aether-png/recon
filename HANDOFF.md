# Handoff

## Done: Stage 1 (Tier 0)

- Added strict Zod-validated rule frontmatter: `intent_patterns`, condition groups, and static questions for all six Northwind pages.
- Added pure deterministic Tier 0 matching in `packages/core/src/tier0.ts`.
- Tier 0 runs before every provider call; matching rules return `tier: "rules"` with `tier_detail`.
- Verdicts and log records now carry `tier` and `tier_detail`; provider and fallback paths are tagged `llm` and `fallback`.
- Responses for rule decisions use static rule questions.
- Added tests for predicates, intent matching, Maya Friday, Tuesday fit, billing freeze, no-intent, and zero provider calls.

## Verified

```powershell
./node_modules/.bin/vitest.cmd run
./node_modules/.bin/tsx.cmd eval/run.ts --mock
```

Results: 13/13 tests pass. Verbose output includes separate tests for each requested Tier 0 predicate, intent match, Maya Friday, Tuesday fit, billing freeze, no-intent null, and zero provider calls. Mock eval: 24 evaluated, 0 not evaluated, 100% verdict/action accuracy (offline mock only).

## Pre-check complete

- `packages/core/scripts/embed-check.ts` imported the installed package, downloaded/loaded `onnx-community/all-MiniLM-L6-v2-ONNX`, and wrote model files under `data/.cache`.
- Result: vector length `384`, cosine similarity `0.023224021945472663`, cold-load time `6667 ms`.
- Post-check verbose test run: 13/13 pass.
- Positive-pair sanity results: release `0.537`, data `0.415`, dependency `0.482`; unrelated pairs `0.023`, `0.033`, `0.063`. Threshold evidence is recorded in `DECISIONS.md`.

## Stage 2 groundwork complete

- Added 6 non-evaluation exemplars to every rule and strict exemplar validation (`6..10` per rule).
- Added placeholder `EMBEDDING_HIGH=0.45` and `EMBEDDING_LOW=0.12` constants. They are not wired into routing yet, so no behavior changed.
- Green checkpoint after metadata changes: 13/13 tests; mock eval 24/24.

## Stage 2 partial: Tier 1 core green

- Added `packages/core/src/embed.ts`: lazy Transformers.js loading, model cache directory, normalized vectors, cosine, exemplar-vector disk cache keyed by rule exemplars.
- Added `packages/core/src/tier1.ts`: max exemplar similarity; `< LOW` returns embedding `no_policy_covers`, `LOW..HIGH` returns `null` for fail-safe provider handling, and `>= HIGH` alone can return conflict/fit after deterministic conditions.
- `checkPlan` accepts optional `embedder` and `embeddingCacheDir`, routing `tier0 -> tier1 -> provider` when supplied. Existing callers do not yet supply it, preserving current behavior.
- Tests still pass: 13/13.
- Tier 1 tests added and verified: exact-HIGH conflict, below-HIGH provider route, below-LOW gap, model failure fallback, and exemplar cache-key invalidation. Verbose suite: 18/18 pass.
- Added explicit `Tier 1 safety > never produces conflict below HIGH`; verbose suite: 19/19 pass.
- Not done: MCP warm-up/10-second handling, `eval/dev.json`, tune script/table, eval tier metrics, Tier 1 stub tests, and wiring the embedder into runtime callers.

## Next: Stage 2

Implement lazy local embeddings and `eval/dev.json`. The installed types confirm `pipeline('feature-extraction', model, { cache_dir })`, mean pooling, and normalized output. Keep Tier 0 first and preserve its tests.

Done: added independent `eval/dev.json` with 20 cases. Next: tune only against this file.
Done: final checkpoint after Item 1 is green (19/19 tests).
Next: Items 2-6 remain; no tune table or updated results.json exists yet.

## Known issues

- Live Gemini remains quota-limited; no live-provider run is verified.
- Existing mock eval cache may contain pre-Tier-0 rows. It remains valid for mock correctness but does not show tier distribution until regenerated.
- `pnpm why` fails only inside Codex's restricted runtime with `ERR_SQLITE_ERROR`; direct import from `packages/core` works, so this is not a package-linking blocker.
