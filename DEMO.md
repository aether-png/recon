# Demo

1. Without Recon, ask an AI: `how do I release my billing fix to prod?`
2. Connect the README MCP config, then ask the same question; it should return a Friday sign-off block.
3. Ask with Tuesday 11:00 supplied in a test client to show the false-positive guard.
4. Run `pnpm seed`, `pnpm --filter @recon/api start`, and `pnpm --filter @recon/ui dev`; open the Vite URL.
5. Run `pnpm eval`.
