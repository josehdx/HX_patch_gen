# Helix Stadium Native Patch AI

A local Next.js 15 web application that generates, inspects, and refines **Line 6 Helix Stadium Native** `.hsp` presets using **Google Gemini**, **Anthropic Claude**, **OpenAI**, or **Local LLMs (Ollama / LM Studio)** backed by a 764-model parameter-verified catalog.

## Features
- **Multi-Provider & Local LLM Support**: Switch seamlessly between Google Gemini, Anthropic Claude, OpenAI, or local tool-calling models on Ollama (`:11434`) and LM Studio (`:1234` / `:1235`).
- **Natural-Language Preset Generation**: Describe any guitar tone, artist rig, multi-Split/Merge parallel chain, or 3-bus Kill-Dry Wet/Dry/Wet (`W/D/W`) setup and download a valid `.hsp` file (`"rpshnosj"` + JSON).
- **Interactive Signal-Chain Visualizer**: Inspect dual-flow / dual-path (`Path A` & `Path B`) routing, topology bus maps, 8 snapshots, Haas dual-cab slots, and block parameters.
- **`.hsp` Import & Locked/Unlocked AI Remix**: Drag-and-drop an existing `.hsp` preset and toggle **Lock Structure** to either tune parameters in place or swap amps/routing freely.
- **Resizable Prompt Box & Structured Debug Logs**: Auto-growing + drag-resizable prompt input, corner release badge (`v1.9.13`), and secret-redacted `logs/chat/` transcripts with offline replay.
- **Flexible Web Rig Research**: Supports `auto` (Tavily if key configured, else free DuckDuckGo), Tavily API, DuckDuckGo, local SearXNG (`:8080`), or `off`.

## Prerequisites
- Node.js 20+
- At least one AI backend:
  - A cloud API key (`GOOGLE_GENERATIVE_AI_API_KEY`, `ANTHROPIC_API_KEY`, or `OPENAI_API_KEY`) in `.env.local` or UI **Settings**, **or**
  - A local Ollama / LM Studio server running a tool-calling model (e.g., Qwen 2.5/3 or Llama 3.1+ with 16k+ context)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. *(Optional)* Create `.env.local` from `.env.example` and verify prerequisites:
   ```bash
   cp .env.example .env.local
   npm run doctor
   ```

3. Start the local dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000/](http://localhost:3000/) (click the gear icon in the top-right header anytime to switch providers, local LLM URLs, web search modes, or Helix Stadium Native `v1.3.3.1` / `v1.4.0` target versions).

## Reference Preset & Documentation
- `HX_dir_structure.txt` — Complete root-level directory and file structure reference (updated with every release).
- `CHANGELOG.md` — Version-by-version release history (`v1.9.2` through `v1.9.13`).
- `docs/000_Like a Stone.hsp` & `docs/helix_native_preset_configuration_000_like_a_stone.md` — Canonical 2-flow, dual-`Split Y` reference template and plain-language configuration record (see `docs/README.md`).
- `docs/physics_layer_override_user_prompts.md` — Prompt suite testing soft guitar-physics overrides (`[PHYS-03..09]`) against hard Haas/channel rules (`[PHYS-01..02]`).

## Scripts
- `npm run dev` — Start Next.js dev server on `http://localhost:3000/`
- `npm run build` — Production build
- `npm run doctor` — Run zero-API-cost prerequisites, catalog, `.env.local`, and local LLM endpoint check
- `npm run deps:check` / `npm run deps:sync` — Verify `node_modules/` packages & CLI binaries match `package-lock.json` (`deps:check`, read-only) or auto-sync via `npm ci` (`deps:sync`)
- `npm run verify` — Run 24-section end-to-end `.hsp` schema, catalog, routing, W/D/W, and UI/docs sync suite
- `npm run replay` — Replay `logs/chat/chat_latest.json` (or `-- --self-test`) offline through the deterministic `.hsp` verifier in under 1 second
- `npm run check` — Run full non-interactive verification gate (`npm run deps:check` + `tsc --noEmit` + `npm run verify` + `npm run replay -- --self-test`)
- `npm run bump` / `npm run bump:hook` — Bump `VERSION.txt` (`-- --minor`, `-- --major`, `-- --set X.Y.Z`, or `-- --dry-run`) and sync `package.json`, `package-lock.json`, `HX_dir_structure.txt`, `CHANGELOG.md`, `README.md`, & `.env.example` (auto-runs on `git commit` via `.githooks/pre-commit`)
- `npm run lms` / `npm run lms:auto` — Launch headless LM Studio (`scripts/run_lmstudio_qwen.sh`) interactively or auto-loading `qwen3.5` (`context=24576`) while streaming server logs to `logs/lms/lms_server_latest.log`
- `npm run sync-catalog` — Scan macOS Helix Stadium Native factory & user `.hsp` preset folders to refresh `lib/server/data/stadium-catalog.json`
