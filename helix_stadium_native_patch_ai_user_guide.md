# User Guide — Helix Stadium Native Patch AI (`HX_patch_gen`)

Welcome to **Helix Stadium Native Patch AI**, a local web application that generates, inspects, visualizes, and modifies valid **Line 6 Helix Stadium Native (`.hsp`)** presets using cloud AI models or a local LLM (LM Studio / Ollama).

---

## Table of Contents
1. [Quick Start & Setup](#1-quick-start--setup)
2. [Connecting an AI Backend](#2-connecting-an-ai-backend)
3. [Interface Walkthrough](#3-interface-walkthrough)
4. [Understanding Signal Paths & Grid Coordinates](#4-understanding-signal-paths--grid-coordinates)
5. [Supported Routing Architectures](#5-supported-routing-architectures)
6. [Prompt Recipes & Workflows](#6-prompt-recipes--workflows)
7. [Exporting & Loading Presets into Helix Stadium Native](#7-exporting--loading-presets-into-helix-stadium-native)
8. [Verification, Maintenance & Troubleshooting](#8-verification-maintenance--troubleshooting)

---

## 1. Quick Start & Setup

### Prerequisites
* **Node.js 20+** and **npm**
* **Python 3** (used by version/hook helpers)
* **At least one AI provider**:
  * **Cloud AI:** Google Gemini, Anthropic Claude, or OpenAI API key, **OR**
  * **Local AI (Offline, Zero API Cost):** LM Studio (`:1234` or `:1235`) or Ollama (`:11434`)

### Installation & First Launch
1. **Install dependencies and verify environment health:**
   ```bash
   cd ~/Documents/Git/HX_patch_gen
   npm run deps:sync
   cp -n .env.example .env.local
   ```
2. **Add your API key(s)** to `.env.local` (or configure them inside the web UI's **Settings** modal—see [Section 2](#2-connecting-an-ai-backend)).
3. **Run the zero-cost prerequisite check:**
   ```bash
   npm run doctor
   ```
   Confirm the summary prints `[DOCTOR RESULT] READY (0 critical issues, 0 warning(s))`.
4. **Start the local web server:**
   ```bash
   npm run dev
   ```
5. Open **`http://localhost:3000/`** in your browser.

---

## 2. Connecting an AI Backend

You can configure AI providers either in `.env.local` (server-side defaults) or directly in the browser via the **Settings (gear icon)** modal in the top-right bar.

### Option A: Cloud AI Providers
Add one or more keys to `.env.local` (or enter them in **Settings**):
```dotenv
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key
ANTHROPIC_API_KEY=your_claude_key
OPENAI_API_KEY=your_openai_key
```
* **Optional Web Rig Research:** Add `TAVILY_API_KEY` (or run a local SearXNG instance at `http://127.0.0.1:8080`) so the assistant can look up artist pedalboards, song tunings, and BPMs before building a tone.

### Option B: Local LLM via LM Studio (Recommended Offline Setup)
1. **Start LM Studio headless with Qwen 3.5 (`24,576` context window):**
   ```bash
   npm run lms        # Interactive model picker
   # OR
   npm run lms:auto   # Auto-loads qwen3.5 and streams logs to logs/lms/lms_server_latest.log
   ```
2. In the web UI top-right bar, select **Local (`http://127.0.0.1:1234/v1`)** and choose your loaded model from the model dropdown.
3. *(Optional)* Use `docs/jinha_template_for_LM_studio` in LM Studio if you want fast non-thinking responses (`enable_thinking = false`).

---

## 3. Interface Walkthrough

### Top Header Bar
* **Active Preset Badge:** Displays the currently loaded `.hsp` preset name in the session.
* **`Import .hsp` Button:** Upload any existing Line 6 Helix Stadium Native (`.hsp`) file from disk to decode, inspect, visualize, and edit in chat.
* **Provider & Model Selector:** Switch between Cloud providers (Gemini, Claude, OpenAI) and Local endpoints (LM Studio / Ollama) on the fly.
* **Settings Button:** Configure API keys, local server URLs, and default options without restarting the server.

### Left Sidebar
* **Preset Library:** Stores presets you save during a session (`Save to Library`) so you can reload, compare, or re-download them anytime.
* **Chat Sessions:** Switch between conversation threads or start a fresh rig with **`+ New`**.

### Signal Chain Card (Center Workspace)
Whenever you import or generate a preset, the **Signal Chain Card** renders a live interactive map of your rig:

1. **Header & Badges:**
   * Shows the preset title, global **BPM**, active processing block count (**`X / 48 blocks`**), and an automatic **Topology Badge** (e.g., `Single-Path Serial`, `Parallel Split -> Merge`, `3-Bus Dry + Semi-Wet (Hybrid W/D/W)`, `True Wet/Dry/Wet (3-Bus Kill-Dry)`, or `4-Input / 4-Path Independent`).
   * **View Toggle (`Plugin Grid` | `List`):**
     * **`Plugin Grid` (Default):** Mirrors the Helix Stadium Native plugin layout across **14 horizontal columns** (`IN`, slots `1..12`, `OUT`) for **Path 1 (`flow[0]`)** and **Path 2 (`flow[1]`)**, complete with upper (`A`) and lower (`B`) parallel lanes, vertical `Split` / `Merge` drop-lines, cross-path bridge indicators, and category-colored block tiles.
     * **`List`:** Displays a stacked, expandable parameter breakdown per path.
   * **`Save to Library` & `Download .hsp`:** Save to browser storage or export a ready-to-load `.hsp` file.
2. **Snapshots Bar (`1..8`):**
   * Displays all 8 snapshot slots and highlights the active snapshot (`activesnapshot`).
3. **Topology & I/O Bus Map:**
   * Appears on multi-bus and multi-input rigs, listing every Host output bus, cross-path bridge (`Path 1B -> Path 2A`), and actionable **W/D/W Notes** (such as bypassed wet branches or `Mix < 1.0` dry bleed).
4. **Interactive Bottom Edit Panel (Click Any Node):**
   * Click any circle (`Host In`, `Bridge In`, `Split Y`, `Split A/B`, `Merge`, `Host Out`, `Path 2A`) or block tile (`Amp`, `2xCAB`, `FX`) in the **Plugin Grid** to highlight it with a white selection ring and inspect all of its exact parameter values (including **Slot 1** and **Slot 2** side-by-side on Dual Cabs).

### Bottom Prompt Bar & `Lock Structure` Toggle
* **`Lock Structure` Checkbox:**
  * **Checked (`true`):** Locks your routing graph—blocks cannot be added, removed, or re-routed. The AI can only tweak parameters and bypass/enable states on existing blocks (ideal when fine-tuning an imported `.hsp` file).
  * **Unchecked (`false`):** Allows the AI to add/remove blocks, insert `Split`/`Merge` loops, or rebuild the preset into a multi-path or Wet/Dry/Wet rig.
* **Resizable Prompt Box:** Drag the top handle upward/downward to expand the text area (double-click the handle to auto-fit). Press `Enter` to send (`Shift+Enter` for a newline).

---

## 4. Understanding Signal Paths & Grid Coordinates

Helix Stadium Native uses **1-based UI Path names (`Path 1A`, `Path 1B`, `Path 2A`, `Path 2B`)**, while the underlying `.hsp` JSON stores them using **0-based indices (`flow[0]`, `flow[1]` and `path: 0`, `path: 1`)**. Both are shown together in the UI and AI responses:

| Official Line 6 UI Name | `.hsp` JSON Coordinates | Block Key Prefix | Grid Columns |
| :--- | :--- | :--- | :--- |
| **Path 1A** (Top lane, upper row) | `flow[0], path: 0` | `0:bXX` | `IN` (`0`), Slots `1..12`, `OUT` (`13`) |
| **Path 1B** (Top lane, lower parallel row) | `flow[0], path: 1` | `0:bXX` | `IN` (`0`), Slots `1..12`, `OUT` (`13`) |
| **Path 2A** (Bottom lane, upper row) | `flow[1], path: 0` | `1:bXX` | `IN` (`0`), Slots `1..12`, `OUT` (`13`) |
| **Path 2B** (Bottom lane, lower parallel row) | `flow[1], path: 1` | `1:bXX` | `IN` (`0`), Slots `1..12`, `OUT` (`13`) |

### Key Signal-Flow Rules (Official v1.4 Spec)
* **Stereo Channels:** Every Path (`1A`, `1B`, `2A`, `2B`) carries **two audio channels (Left & Right)** from Input to Output.
* **Mono-Collapse Blocks:** All **Amp**, **Preamp**, **Poly** (e.g., `L6SPB_PolyWham`, `VIC_DelayPolySustain`), **Clone**, and **`*Mono`** FX blocks collapse any preceding stereo signal on the same Path to mono. Keep pre-amp effects `*Mono` and place `*Stereo` modulation, delay, and reverb after the Cab.
* **Single Cab vs. Dual Cab (`2xCAB`):**
  * **Single Cab (1 slot):** Sums incoming signal to **mono input → stereo output**.
  * **Dual Cab (2 slots):** Accepts **stereo input → stereo output**, allowing independent Left/Right panning (`Pan: 0.0` / `1.0`), different microphones, and a subtle **Haas stereo delay** (`8–22 ms` on Slot 2) for wide studio imaging.

---

## 5. Supported Routing Architectures

1. **Single-Path Serial (`Path 1A`):**
   * Standard left-to-right chain (`Host In` → pre-amp `*Mono` FX → `Amp` → `Cab` → `*Stereo` post-FX → `Host Out`).
2. **Parallel `Split -> Merge` Loops (Multiple Loops Supported):**
   * Split a path into `A` and `B` branches for parallel delay/reverb, parallel dual-amps feeding a shared Cab, or crossover frequency splits, then rejoin with `Merge` (`P35_AppDSPJoin`).
   * *Stereo Pan Tip:* To preserve upstream Dual-Cab Left/Right panning through parallel Split/Merge branches, pan Split `BalanceA/B` and Merge `A Pan` / `B Pan` hard Left (`0.0`) and hard Right (`1.0`).
3. **1-into-2 Dual-Output Routing:**
   * Omit the `Merge` block so `Path A` and `Path B` exit to two separate Host outputs with independent panning and levels.
4. **24-Block Serial & 48-Block Super-Serial Chains:**
   * Place an unmerged `Split` at column `12` of `Path 1A` and mute `Output 1A` to chain **24 serial blocks** (`Path 1A -> 1B`).
   * Route `Path 1B` into `Path 2A` (`P35_OutputPath2A`) and repeat the `2A -> 2B` split with **Hardware Compatibility: Off** to build up to **48 processing blocks** in series.
5. **True Wet/Dry/Wet (3-Bus Kill-Dry W/D/W):**
   * **Bus 1 (`Path 1A`):** Untouched Dry Amp + Cab straight to `Host Out`.
   * **Cross-Path Bridge (`Path 1B`):** Sends post-cab signal via `P35_OutputPath2A` into `Path 2`.
   * **Bus 2 (`Path 2A`) & Bus 3 (`Path 2B`):** Two parallel stereo wet buses (e.g., Stereo Delay & Stereo Reverb) set to **`Mix: 1.0` (100% Kill-Dry)** so zero dry signal bleeds into your wet DAW tracks.
6. **4-Input / 4-Path Independent Multi-Bus Rig (Gig Performer):**
   * Configure `Path 1A`, `Path 1B`, `Path 2A`, and `Path 2B` each with its own `Host In` (`C63_InputHost`) and `Host Out` (`C63_OutputHost`) to process **4 completely independent stereo instruments or stems** across Gig Performer's 8-channel audio matrix.

---

## 6. Prompt Recipes & Workflows

### Inspect an Imported Preset
> *"Describe the audio routing, bus outputs, and exact parameters used on this preset."*

### Build a New Preset from Scratch
> *"Create an ambient stereo Worship/Post-Rock preset at 74 BPM using an Agoura clean/edge-of-breakup amp, a L/R-panned Dual Cab with 14 ms Haas delay, dotted-eighth stereo delay, and lush hall reverb."*

### Convert an Imported Preset to True Kill-Dry W/D/W
1. Import your preset (e.g., `docs/000_Like a Stone.hsp`).
2. Keep **Lock Structure** checked if it already has a 2-path 3-bus skeleton (or uncheck it if converting a 1-path rig).
3. Send:
   > *"Convert this preset into a true 3-bus Kill-Dry Wet/Dry/Wet rig: keep Path 1A dry untouched, enable both Path 2A reverb and Path 2B stereo delay at Mix 1.0 (100% wet), trim wet levels to -6 dB, and bypass the Path 2A tremolo."*

### Build a 4-Input Gig Performer Multi-Instrument Rig
1. Uncheck **Lock Structure**.
2. Send:
   > *"Build a 4-input / 4-path independent Gig Performer rig with 4 separate Host inputs and 4 Host outputs: Path 1A British crunch guitar, Path 1B high-gain lead guitar, Path 2A SVT bass rig, and Path 2B stereo acoustic simulator."*

### Physics-Layer Overrides (Experimental Routing)
See `docs/physics_layer_override_user_prompts.md` for copy-paste examples that override standard ordering rules (such as placing stereo reverb/delay before high-gain distortion or inverting `B Polarity` on a `Merge` block).

---

## 7. Exporting & Loading Presets into Helix Stadium Native

1. Click **`Download .hsp`** on the Signal Chain Card to save the preset file to your Mac.
2. Open **Line 6 Helix Stadium Native** (standalone or inside your DAW / Gig Performer).
3. Drag and drop the downloaded `.hsp` file onto the Helix Stadium Native preset bar (or use the plugin's **Import** menu).
4. **DAW Stereo Tip:** In Cubase, Pro Tools, or Logic Pro, insert Helix Stadium Native on a **Stereo** track or as **`Mono > Stereo`**—inserting as `Mono > Mono` sums the final output to mono.

---

## 8. Verification, Maintenance & Troubleshooting

### Useful Terminal Commands
| Command | What It Does |
| :--- | :--- |
| `npm run doctor` | Checks Node.js, `.env.local` keys, catalog integrity (`764` verified models), and local LLM connectivity (0 API calls). |
| `npm run deps:check` | Verifies `node_modules/` packages and CLI binaries match `package-lock.json`. |
| `npm run deps:sync` | Runs `npm ci` automatically if dependencies are missing or out of sync. |
| `npm run check` | Runs the full non-interactive validation gate (`deps:check` + TypeScript `tsc` + 24-section E2E suite + offline log replay). |
| `npm run sync-catalog` | Scans local macOS Helix Stadium Native factory/user preset folders to refresh `stadium-catalog.json`. |

### Common Issues & Fixes
* **Local LLM invents wrong block IDs or parameter values:**
  * Restart `npm run dev` after pulling updates so Next.js loads the latest `lib/server/ai-tools.ts` context formatter, and ensure `logs/lms/lms_server_latest.log` shows your model loaded with at least `16384`–`24576` context length.
* **`Missing logs/lms/.gitkeep placeholder` during `npm run verify`:**
  * Restore the placeholder file with `git checkout -- logs/lms/.gitkeep`.
* **Preset changes aren't sticking when editing an imported `.hsp`:**
  * Check whether **Lock Structure** is enabled—when locked, structural changes (adding/removing blocks or splits) are blocked by design; uncheck **Lock Structure** to rebuild topology.
* **Sharing Logs for Debugging:**
  * Only share **`logs/chat/chat_latest.json`** (which already embeds your prompt, tool calls, and full input/output `.hsp` JSON), plus `logs/lms/lms_server_latest.log` if LM Studio itself stalled or errored.