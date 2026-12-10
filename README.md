# Helix Stadium Native Patch AI

A local Next.js web application that generates, inspects, and refines **Line 6 Helix Stadium Native** `.hsp` presets using Claude (Anthropic API) and a parameter-verified model catalog.

## Features
- **Natural-Language Preset Generation**: Describe any guitar tone, artist rig, or signal chain and download a valid `.hsp` file (`"rpshnosj"` + JSON).
- **Interactive Signal-Chain Visualizer**: Inspect dual-flow / dual-path (`Path A` & `Path B`) routing, 8 snapshots, dual-cab slots, and block parameters.
- **`.hsp` Import & AI Remix**: Drag-and-drop or upload an existing `.hsp` preset to inspect it and ask the AI to tweak or remix it.
- **Local Preset Library & Chat History**: Saved in browser `localStorage` (`hx_stadium_*`).
- **Optional Web Rig Research**: Uses Tavily (`TAVILY_API_KEY`) to research artist/song guitar rigs.

## Prerequisites
- Node.js 20+
- An Anthropic API key (`ANTHROPIC_API_KEY`)
- *(Optional)* A Tavily API key (`TAVILY_API_KEY`)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Paste your `ANTHROPIC_API_KEY` (and optional `TAVILY_API_KEY` / `FREE_MODEL`) into `.env.local`.

3. Start the local dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000/](http://localhost:3000/).

## Reference Preset & Documentation
- `docs/000_Like a Stone.hsp` — Canonical 2-flow, dual-`Split Y` reference template preset.
- `docs/helix_native_preset_configuration_000_like_a_stone.md` — Companion configuration guide documenting the exact routing, pan/balance values, `18 ms` Haas dual-cab widening, and stored Flow 2 parameters in `docs/000_Like a Stone.hsp` (see `docs/README.md` for AI tool guidance).

## Scripts
- `npm run dev` — Start Next.js dev server on `http://localhost:3000/`
- `npm run build` — Production build
- `npm run verify` — Run end-to-end `.hsp` schema, catalog, and round-trip preset verification (writes DAW test fixtures to `docs/test-presets/`)
- `npm run sync-catalog` — Scan macOS Helix Stadium Native factory & user `.hsp` preset folders to refresh `lib/server/data/stadium-catalog.json`
