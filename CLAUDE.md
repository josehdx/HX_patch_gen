# CLAUDE.md — Helix Stadium Native Patch AI

Technical reference for **Helix Stadium Native Patch AI** (`hx-stadium-patch-gen`).

## Incremental Edit & Minimal-Context Contract
- **Incremental Edits Only**: Apply surgical edits to existing files. Never output or rewrite full files, and never repeat untouched functions or imports.
- **`SEARCH / REPLACE` Output Format**: When proposing code edits in chat or CLI responses, use exact `SEARCH / REPLACE` blocks with 2-3 unchanged anchor lines above and below:
  ```text
  File: path/to/file.ts
  <<<<<<< SEARCH
  [exact existing lines with 2-3 unchanged anchor lines]
  =======
  [exact replacement lines — complete, zero placeholders]
  >>>>>>> REPLACE
  ```
- **Zero Placeholders**: Never emit `// ... existing code ...`, `/* unchanged */`, or truncated blocks inside `SEARCH` or `REPLACE`.
- **Minimal Input Context (Keep Prompts Small)**:
  - Compiler or runtime error at line `N`: `nl -ba path/to/file.ts | sed -n '45,85p'` + error output
  - Bug in a specific function: `grep -n -C 12 "functionName" path/to/file.ts`
  - Reviewing recent edits: `git diff` (or `git diff -U5`)
  - Multi-turn session on 1-2 files: share the target file once on Turn 1, then exchange `SEARCH / REPLACE` blocks only
- **Verification Command**: End every code change by running (or instructing to run) `npm run check` (runs `npm run deps:check`, `tsc --noEmit`, `npm run verify`, and `npm run replay -- --self-test`; run `npm run deps:sync` if dependencies are missing or out of sync with `package-lock.json`).

## Architecture Overview
- **Local Web Server**: Next.js 15 App Router running at `http://localhost:3000/` with no SaaS auth, JWTs, quotas, or database dependencies.
- **Multi-Provider & Local LLM Engine (`app/api/chat/route.ts`, `lib/server/ai-tools.ts`)**: Supports **Google Gemini** (`@google/genai`, `GOOGLE_GENERATIVE_AI_API_KEY`), **Anthropic Claude** (`ANTHROPIC_API_KEY`), **OpenAI** (`OPENAI_API_KEY`), and **Local LLMs** via OpenAI-compatible loopback endpoints (Ollama `:11434/v1` and LM Studio `:1234/v1` or `:1235/v1`) with KV-cache-preserving `<tool_response>` summary turns and fenced-JSON fallback extraction.
- **Multi-Backend Web Search (`lib/server/tavily.ts`)**: Supports `auto` (Tavily when `TAVILY_API_KEY` is set, else DuckDuckGo HTML), `tavily`, `duckduckgo`, local `searxng` (`http://127.0.0.1:8080`), or `off`, with an in-memory query cache.
- **Structured Debug, Dev Server, Replay & LM Studio Logs (`lib/server/debug-logger.ts`, `scripts/dev-with-logs.mjs`, `scripts/run_lmstudio_qwen.sh`, `scripts/replay-chat-log.ts`)**: Writes secret-redacted chat + tool-call traces to `logs/chat/runs/chat_<ts>_<id>.json` and `logs/chat/chat_latest.json` (`HX_DEBUG_LOGS=1`), streams `npm run dev` Next.js output into `logs/dev/runs/dev_<ts>_<id>.log` and `logs/dev/dev_latest.log`, archives every `npm run replay` verification run (including `--write-hsp` exports) to `logs/replay/runs/replay_<ts>_<id>.json` and `logs/replay/replay_latest.json`, and streams headless LM Studio server logs (`lms log stream --source server`) into `logs/lms/lms_server_<ts>.log` and `logs/lms/lms_server_latest.log` while auto-loading `qwen3.5` at `24576` context.

## `.hsp` File Format (`lib/server/helix-schema.ts`)
- **Prefix**: Exact 8-character prefix `"rpshnosj"` immediately followed by JSON.
- **Meta**: `{ device_id: 2490624, device_version: 0, date: number, name: string }`.
- **Paths & Grid (Official v1.4 Naming <-> JSON Mapping)**:
  - **2 Paths ONLY** (`flow[0]` = **Path 1**, `flow[1]` = **Path 2**; never invent a 3rd "Flow 2"): **Path 1A** (`flow[0], path: 0`, `0:bXX`), **Path 1B** (`flow[0], path: 1`, `0:bXX`), **Path 2A** (`flow[1], path: 0`, `1:bXX`), **Path 2B** (`flow[1], path: 1`, `1:bXX`).
  - Each sub-path carries 2 audio channels (L/R) with `position: 0` (input), `1..12` (up to 12 processing/Split/Merge slots), and `13` (output). No overlapping `path + position` within a flow.
  - **Block Capacity & Hardware Compatibility**: Up to **24** serial blocks on Path 1 (`1A` -> trailing Split -> `1B` with Output 1A muted) and up to **48** total processing blocks (`HSP_MAX_PROCESSING_BLOCKS = 48`) in a 4-lane super-serial chain (`1A -> 1B -> Output Path 2A -> 2A -> 2B`) when `Hardware Compatibility` is **Off** (when **On**, balance DSP by putting pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  - **Mono/Stereo & Cab Rules (v1.4)**: Amp, Preamp, Poly, Clone, and `*Mono` FX blocks collapse preceding stereo to mono; Legacy Distortion/Dynamics/Pitch/Synth are mono, Legacy Mod/Delay vary (Mix can narrow stereo), and Legacy Filter/Reverb are stereo. Single-slot Cab = mono-in/stereo-out; Dual-slot Cab = stereo-in/stereo-out. DAW inserts must be `Mono>Stereo` (or stereo track) to avoid summing to mono.
  - **Parallel Split, Merge & Dual-Amp Routing**: Evaluated left-to-right per path — any `join` (`Merge`) without an upstream `split` requires a `path: 1` `input` block at `position: 0`; nested/consecutive unmerged `split` blocks while Path B is already active are rejected; and any unmerged parallel `path: 1` branch requires a `path: 1` `output` block at `position: 13` (`C63_OutputHost`, `P35_OutputPath2A`, `P35_OutputPath2B`, `P35_OutputPath2A_B`, or `P35_OutputNone`). Supports parallel Dual-Amp -> Merge -> shared Cab, 1-into-2 dual-output routing, and hard L/R (`0.0`/`1.0`) Split/Merge panning to preserve upstream stereo Cab pan.
- **Snapshots**: Array of `8` snapshot objects (`{ name, color, source, tempo, valid }`).

  - **Multi-Split / Multi-Merge Linking (`hsp-encoder.ts` v1.9.5)**: Supports multiple sequential `Split -> Merge` (`P35_AppDSPJoin`) loops on a single flow with two-phase span-aware `path: 1` auto-positioning (keeping Path B blocks inside their parent `Split..Merge` column span whether listed inline or path-grouped after all `path: 0` blocks), centered `A Pan = 0.5` / `B Pan = 0.5` stereo Merge defaults, cross-split stereo propagation, and bidirectional `endpoint` + `branch` wiring on both closed `Split <-> Merge` loops and unmerged Path B outputs.

## Reference Template Preset (`docs/`)
- **Paired Canonical Reference**:
  - `docs/000_Like a Stone.hsp` — Active 2-flow, dual-`Split Y` reference template (`120.0 BPM`, `SNAPSHOT 6`, Dual Cab `0 ms` Left / `18 ms` Right Haas widening, Flow 1 Path B `P35_OutputPath2A` -> Flow 2 `C63_InputNone`).
  - `docs/helix_native_preset_configuration_000_like_a_stone.md` — Authoritative plain-language record of every block, pan/balance setting, Haas delay, and stored semi-wet parameter in `docs/000_Like a Stone.hsp`.
  - `docs/README.md` — Quick pairing index explaining how external AI tools should read the `.hsp` + `.md` pair together.

## Model Catalog (`lib/server/helix-catalog.ts`)
- Primary database: `lib/server/data/stadium-catalog.json` (**764** parameter-verified models: `747` for v1.3.3.1 + `17` net-new v1.4.0 models), enriched by `lib/server/data/stadium-param-semantics.json` (`641` models with UI labels, units, and discrete option names).
- Cross-referenced against `03_binary_blocks_filtered.txt` and `04_binary_registry_slice.txt` using Line 6 prefix mappings (`AmpAgoura*` -> `Agoura_Amp*`, `Amp*` -> `HD2_Amp*`, `Preamp*` -> `HD2_Preamp*`, `CabMicIr_*` -> `HD2_CabMicIr_*`, `EQParametric*` -> `HX2_EQParametric*`, `Dyn*` -> `VIC_Dyn*`).
- **AI Exposure**: `list_helix_models` and `search_helix_models` enforce `verifiedOnly: true` so the AI only selects from parameter-verified models allowed for `targetVersion`.
- **Parameter Hydration**: `hsp-encoder.ts` pre-populates all known parameters for verified models using `sampleValue` defaults, then overlays and clamps AI-provided values via `validateAndClampParams`.

## AI Tool Pipeline (`lib/server/ai-tools.ts`)
1. `search_rig_tone` — Optional web search (Tavily / DuckDuckGo / local SearXNG) for artist/song rigs, tunings, and BPM.
2. `list_helix_models` — List verified models by category for the active `targetVersion` (`1.3.3.1` or `1.4.0`).
3. `search_helix_models` — Search verified models by real-world gear synonyms or keywords.
4. `get_helix_model_params` — Inspect exact parameter names, types, bounds, units, and safe defaults.
5. `generate_helix_preset` — Encode, validate, and serialize a new `HighLevelPresetSpec` (including `topology: "wdw"` and multi-Split/Merge chains) to `.hsp`.
6. `modify_helix_template` — Deterministically edit an imported/active `.hsp` preset in place (including `insertBlocks` / `removeBlocks` for `split`, `join`, and `path: 1` blocks when `lockStructure=false`) while enforcing `lockStructure` boundaries, Haas `0 ms` dual-cab anchoring, and Whammy pitch physics.

## Root Project Structure Map (`HX_dir_structure.txt`) & Auto-Versioning
- `HX_dir_structure.txt` (repository root) — Canonical directory and file map for `HX_patch_gen`. **Release Maintenance Rule:** Keep `HX_dir_structure.txt` in the root folder updated alongside `VERSION.txt`, `package.json`, and `package-lock.json` whenever files, routes, or capabilities change (`npm run verify` enforces version and file-map sync).
- **Automatic Pre-Commit Version Bump (`scripts/bump_version.py`, `.githooks/pre-commit`)**: `git commit` automatically increments `VERSION.txt` (unless already manually bumped) and synchronizes `package.json`, `package-lock.json`, `HX_dir_structure.txt`, `CHANGELOG.md`, `README.md`, and `.env.example` (`npm run bump:hook` enables `core.hooksPath=.githooks` on a fresh clone).

## UI Architecture
- `app/page.tsx` — Main chat interface, sidebar (Saved Library + Chat History in `hx_stadium_*` `localStorage`), theme switcher (`dark`, `oled`, `oxblood`, `tweed`), auto-expanding + top-bar/corner drag-resizable prompt entry box (preventing long-prompt truncation), and non-invasive corner release version badge (`VERSION.txt` / `/api/catalog-meta`).
- `app/components/SignalChainCard.tsx` — Visualizes flows, paths, dual inputs/outputs, snapshots, dual-cab slots, and block parameters, with **Download .hsp** and **Save to Library**.
- `app/components/HspImportControl.tsx` — Drag-and-drop / file picker `.hsp` importer via `POST /api/decode`.
