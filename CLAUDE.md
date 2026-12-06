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
  - **Unjoined Splits**: `joinCount <= splitCount` per flow; if `splitCount > joinCount`, a `path: 1` `output` block at `position: 13` is required.
- **Snapshots**: Array of `8` snapshot objects (`{ name, color, source, tempo, valid }`).

## Model Catalog (`lib/server/helix-catalog.ts`)
- Primary database: `lib/server/data/stadium-catalog.json` (**240** parameter-verified models).
- Cross-referenced against `03_binary_blocks_filtered.txt` and `04_binary_registry_slice.txt` using Line 6 prefix mappings (`AmpAgoura*` -> `Agoura_Amp*`, `Amp*` -> `HD2_Amp*`, `Preamp*` -> `HD2_Preamp*`, `CabMicIr_*` -> `HD2_CabMicIr_*`, `EQParametric*` -> `HX2_EQParametric*`, `Dyn*` -> `VIC_Dyn*`).
- **AI Exposure**: `list_helix_models` and `search_helix_models` enforce `verifiedOnly: true` so the AI only selects from the 240 parameter-verified models.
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
