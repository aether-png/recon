# Decisions

- Recon is an isolated recon/ workspace because the parent folder contains unrelated projects.
- beui Pro was not installed or documented in this environment. The UI uses plain React components; no beui APIs are faked.
- Gemini and Groq use their documented HTTP shapes directly, to avoid adding unverified SDK APIs.
- The mock judge exists for deterministic offline testing. Mock eval scores 100% and shows nothing about semantic accuracy.
- RECON_NOW is an environment-only demo override. It is deliberately not an MCP tool argument, so a calling AI cannot bypass a time-based rule by selecting a safer date.
- The embedding smoke check lives in packages/core/scripts/ because @huggingface/transformers is declared in @recon/core. pnpm's strict resolution then works without a root dependency.
- Embedding sanity check (MiniLM): three paraphrase pairs scored 0.537, 0.415 and 0.482. Three unrelated pairs scored 0.023, 0.033 and 0.063. A HIGH threshold of 0.60 is too strict for these pairs.
- The configured thresholds (EMBEDDING_HIGH=0.45, EMBEDDING_LOW=0.12) are untuned placeholders. They must be chosen on eval/dev.json, which has not been done.
- Failure policy: provider errors, quota failures and invalid output produce verdict unknown, which the policy maps to ask. They are never cached and never logged to the main decision log.
- Rule times use UTC. A production version needs a per-company timezone setting.
