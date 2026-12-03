# Decisions

- Recon is an isolated `recon/` workspace because the parent folder contains unrelated projects.
- beui Pro was not installed or documented in this environment. The UI uses plain React components behind its own screen-level markup; no beui APIs are faked.
- Gemini and Groq use their documented HTTP shapes directly to avoid adding unverified SDK APIs.
- The mock judge intentionally favors deterministic offline testing; its known semantic limits are exposed by eval results.
- `RECON_NOW` is an environment-only demo override. It is deliberately not an MCP tool argument, so a calling AI cannot bypass a time-based rule by selecting a safer date.
- The embedding smoke check lives in `packages/core/scripts/` because `@huggingface/transformers` is declared in `@recon/core`; pnpm's strict package resolution then works without adding a root dependency.
- MiniLM sanity check: three paraphrase pairs scored 0.537, 0.415, and 0.482; unrelated pairs scored 0.023, 0.033, and 0.063. A placeholder HIGH threshold of 0.60 is too strict. Stage 2 tuning must select thresholds on `eval/dev.json`, not these values alone.
