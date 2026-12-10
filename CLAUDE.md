# CLAUDE.md — Helix Stadium Native Patch AI

Technical reference for **Helix Stadium Native Patch AI** (`hx-stadium-patch-gen`).

## Architecture Overview
- **Local Web Server**: Next.js 15 App Router running at `http://localhost:3000/` with no SaaS auth, JWTs, quotas, or database dependencies.
- **Cloud LLM**: Anthropic SDK (`@anthropic-ai/sdk`) in `app/api/chat/route.ts` & `lib/server/ai-tools.ts`, reading `ANTHROPIC_API_KEY` and optional `FREE_MODEL` from `.env.local`.
- **Optional Web Search**: `lib/server/tavily.ts` using `TAVILY_API_KEY` (in-memory cache, graceful fallback if unset).

## `.hsp` File Format (`lib/server/helix-schema.ts`)
- **Prefix**: Exact 8-character prefix `"rpshnosj"` immediately followed by JSON.
- **Meta**: `{ device_id: 2490624, device_version: 0, date: number, name: string }`.
- **Flows & Grid**:
  - Up to 2 flows (`flow[0]`, `flow[1]`), each containing sequential block keys (`b00`, `b01`, ...).
  - `path`: `0 | 1`
  - `position`: `0` (input), `1..12` (processing/split/join), `13` (output).
  - No overlapping `path + position` within a flow.
  - **No DSP limits**: Maximum **32** total processing blocks across flows.
  - **Parallel Split & Merge Balance**: Evaluated left-to-right per flow — any `join` (`Merge`) without an upstream `split` requires a `path: 1` `input` block at `position: 0`; nested/consecutive unmerged `split` blocks while Path B is already active are rejected; and any unmerged parallel `path: 1` branch requires a `path: 1` `output` block at `position: 13` (`C63_OutputHost`, `P35_OutputPath2A`, `P35_OutputPath2B`, `P35_OutputPath2A_B`, or `P35_OutputNone`).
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
1. `search_rig_tone` — Optional Tavily web search for artist/song rigs.
2. `list_helix_models` — List verified models by category.
3. `search_helix_models` — Search verified models by keyword.
4. `get_helix_model_params` — Inspect exact parameter names, types, bounds, and defaults.
5. `generate_helix_preset` — Encode, validate, and serialize a `HighLevelPresetSpec` to `.hsp`.

## UI Architecture
- `app/page.tsx` — Main chat interface, sidebar (Saved Library + Chat History in `hx_stadium_*` `localStorage`), and theme switcher (`dark`, `oled`, `oxblood`, `tweed`).
- `app/components/SignalChainCard.tsx` — Visualizes flows, paths, snapshots, dual-cab slots, and block parameters, with **Download .hsp** and **Save to Library**.
- `app/components/HspImportControl.tsx` — Drag-and-drop / file picker `.hsp` importer via `POST /api/decode`.
