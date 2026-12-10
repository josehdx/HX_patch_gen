# Helix Native preset configuration — 000_Like a Stone

> Source: `000_Like a Stone.hsp` as uploaded. This document records the preset data and the routing decisions visible in that file. It does not propose or redesign the routing.

## 1. Overall signal-flow intent represented by the preset

- The first flow receives the host input and processes it through the front-end blocks, amp, cabinet, and EQ position before reaching a **Split Y**.
- The Split Y divides the post-processing signal into Path A and Path B.
- The Path A side terminates at the first flow's **Main/Host Output**.
- The Path B side is sent through the **Output 2A** block to the second signal flow. This is the feed that carries the amp/cab-processed signal into the effects flow.
- The second signal flow has its own **Split Y**, with separate Path A and Path B processing/output lanes.

## 2. First signal flow — host input, amp/cab, and first split

### Serial path before the Split Y

| Order | Block | State in preset | Notes |
|---:|---|---|---|
| 1 | Host Input (`C63_InputHost`) | Enabled | Receives the guitar/host input. |
| 2 | Acoustic Guitar Simulator Stereo (`L6SPB_AcousGtrSimStereo`) | Bypassed | Present before the next effects. |
| 3 | Poly Sustain (`VIC_DelayPolySustain`) | Bypassed | Present in the serial chain. |
| 4 | Feedbacker (`VIC_FeedbackSim`) | Bypassed | Present in the serial chain. |
| 5 | Poly Wham (`L6SPB_PolyWham`) | Bypassed | Present in the serial chain. |
| 6 | Pitch Wham (`HD2_PitchPitchWhamMono`) | Bypassed | Present in the serial chain. |
| 7 | Fassel Wah (`HD2_WahFasselMono`) | Enabled | Active wah block. |
| 8 | Scream 808 (`HD2_DistScream808Mono`) | Enabled | Active overdrive block. |
| 9 | GSG100 Amp (`HD2_AmpGSG100`) | Enabled | Amp block. |
| 10 | 1x12 Open Cast Cab (`HD2_CabMicIr_1x12OpenCastWithPan`) | Enabled | Two cabinet/mic instances are present. |
| 11 | Parametric EQ Stereo (`HX2_EQParametricStereo`) | Bypassed | Located after the cab and before the first Split Y. |

### Dual-cab microphone panning and Haas offset

The cab block (`b09`) contains two active instances of `HD2_CabMicIr_1x12OpenCastWithPan`:

- **Cab/Mic instance 1 (`slot[0]`):** `Pan = 0.0` (hard left), `Delay = 0.0 ms`, `Mic = 0`, `Level = 0.0 dB`.
- **Cab/Mic instance 2 (`slot[1]`):** `Pan = 1.0` (hard right), `Delay = 0.018 s` (`18 ms` Haas offset), `Mic = 5`, `Level = 0.0 dB`.
- Both instances share `Position = 0.40`, `Distance = 1.0`, `LowCut = 80.0 Hz`, and `HighCut = 6500.0 Hz`.

This means the signal arriving at the first Split Y is built from a dual-mic cabinet block with its two mic instances placed to opposite stereo sides and an `18 ms` Haas time offset on the right-panned cab for stereo widening. The split is therefore downstream of the amp and this stereo-widened dual-cab configuration, not before the amp/cab section.

### First Split Y (`P35_AppDSPSplitY`)

- Split type: **Y**.
- Block state: enabled.
- `Balance A = 0.5`.
- `Balance B = 0.5`.
- The split is placed after the cab and the Parametric EQ block (the EQ is currently bypassed).
- Path A continues to the first flow's Host Output.
- Path B is routed to the first flow's **Output 2A** block, which feeds the second signal flow.

The two Balance values are both at their neutral midpoint. In this preset they are not being used to pan Path A and Path B to opposite sides; the separate output blocks also have their own Pan parameter, documented below.

### First-flow output blocks

| Output block | Routing role | Gain | Pan | Pan interpretation |
|---|---|---:|---:|---|
| Host Output (`C63_OutputHost`) | Path A / first-flow main output | `0.0 dB` | `0.5` | Center |
| Output 2A (`P35_OutputPath2A`) | Path B / feed into second signal flow | `0.0 dB` | `0.5` | Center |

**Important configuration detail:** the first-flow Output 2A block is not hard-panned left or right in the saved preset. Its `Pan = 0.5`, the same center value as the first-flow Host Output. The Path B feed is routed to Path 2A by the output block destination; the output block's Pan parameter is independently centered.

## 3. Second signal flow — stereo effects flow

### Input and processing lanes

- Input block: `C63_InputNone`.
- The second flow is fed by the first flow's Output 2A route, rather than by a separate host input.
- A second Split Y (`P35_AppDSPSplitY`) is enabled, with `Balance A = 0.5` and `Balance B = 0.5`.

| Lane / order | Block | State in preset | Notes |
|---|---|---|---|
| Path A, position 2 | Rotary 122 Rotary Stereo (`HD2_Rotary122RotaryStereo`) | Bypassed | Present in the effects flow before the second Split Y. |
| Path A, position 3 | Optical Tremolo Stereo (`HD2_TremoloOpticalTremStereo`) | Enabled | Active modulation effect upstream of the second Split Y. |
| Path A, position 12 | Rotating Reverb Stereo (`VIC_ReverbRotatingStereo`) | Enabled | Active semi-wet reverb block on Path A after the second split position. |
| Path B, position 12 | CrissCross Delay Stereo (`HD2_DelayCrissCrossStereo`) | Bypassed | Stored semi-wet delay block on Path B after the second split position. |

### Stored second-flow modulation and semi-wet ambience parameters

In the saved template state, the second signal flow stores semi-wet mix ratios rather than `100%` wet (`Mix = 1.0`) kill-dry settings:

- **Optical Tremolo Stereo (`b13`, Enabled):** Located at Path A position 3 (upstream of the second Split Y at position 11), with `Intensity = 1.0`, `Spread = 0.764`, `Level = +1.32 dB`, `TempoSync1 = true`, and `SyncSelect1 = 12` (`1/16` note at `120 BPM`). When active, it modulates the feed entering both parallel branches of the second Split Y.
- **Rotating Reverb Stereo (`b07`, Enabled):** Configured at `Mix = 0.457` (`~45.7%` wet, passing dry signal alongside the reverb tail), `Level = -14.27 dB`, `Decay = 29.51 s`, `Predelay = 33.1 ms`, and harness `Trails = true`.
- **CrissCross Delay Stereo (`b14`, Bypassed):** Stored with `Mix = 0.260` (`~26.0%` wet), `Level = -1.80 dB`, `TempoSync1 = true` / `SyncSelect1 = 12` (`1/16`), `TempoSync2 = true` / `SyncSelect2 = 12` (`1/16`), `FeedbackA = 0.299`, `FeedbackB = 0.299`, `Crossfeed = 0.402`, `PanA = 0.0` (Left), `PanB = 1.0` (Right), `Headroom = -11.62 dB`, and harness `Trails = false`.

### Second Split Y and output blocks

- Second Split Y: enabled; `Balance A = 0.5`, `Balance B = 0.5`.
- Path A terminates at a Host Output block (`C63_OutputHost`).
- Path B terminates at a second Host Output block (`C63_OutputHost`).

| Output block | Lane | Gain | Pan | Pan interpretation |
|---|---|---:|---:|---|
| Host Output (`C63_OutputHost`, block `b11`) | Path A | `-0.0200009 dB` (approximately `-0.02 dB`) | `0.5` | Center |
| Host Output (`C63_OutputHost`, block `b05`) | Path B | `0.0 dB` | `0.5` | Center |

**Pan decision recorded in the preset:** both second-flow Host Output blocks are centered (`Pan = 0.5`). The preset does not store a left/right hard-pan assignment in these individual Output block Pan parameters.

## 4. Every Split and Output Pan value at a glance

| Flow | Block | Function | Parameter | Saved value | Meaning in the preset |
|---|---|---|---|---:|---|
| First | Split Y (`b11`) | Splits post-cab signal | Balance A | `0.5` | Neutral midpoint |
| First | Split Y (`b11`) | Splits post-cab signal | Balance B | `0.5` | Neutral midpoint |
| First | Host Output (`b10`) | Path A output | Pan | `0.5` | Center |
| First | Output 2A (`b07`) | Path B feed to second flow | Pan | `0.5` | Center |
| Second | Split Y (`b04`) | Splits effects-flow signal | Balance A | `0.5` | Neutral midpoint |
| Second | Split Y (`b04`) | Splits effects-flow signal | Balance B | `0.5` | Neutral midpoint |
| Second | Host Output (`b11`) | Path A output | Pan | `0.5` | Center |
| Second | Host Output (`b05`) | Path B output | Pan | `0.5` | Center |

## 5. What the saved Pan settings say about the routing decisions

- The dual cab's two mic instances are explicitly spread left/right (`0.0` and `1.0`) with an `18 ms` Haas delay on the right instance (`slot[1]`) before the first Split Y.
- Both Split Y blocks have their A and B Balance parameters at `0.5`; neither split is configured with different A/B balance values.
- All four individual Output blocks have `Pan = 0.5`, which is center. This includes the first flow's Path A Host Output, the first flow's Path B Output 2A feed, and both second-flow Host Outputs.
- Therefore, the saved preset's left/right stereo placement and width are explicit at the **two cab mic instances** (hard pan + `18 ms` Haas offset) and inside the **CrissCross Delay's Pan A/Pan B parameters**, not in the individual Output block Pan parameters.
- The CrissCross Delay is bypassed in the saved state, but its stored internal pan parameters are `PanA = 0.0` and `PanB = 1.0` (left/right).
- The first split occurs after the amp and dual-mic cab, so the Path B feed to the second signal flow is taken from that post-amp/cab point.

## 6. Snapshot and state note

- The preset was saved at `120.0 BPM` with **`SNAPSHOT 6` active** (`activesnapshot = 5`, zero-indexed; Snapshots 1, 2, 3, 6, 7, and 8 are marked `valid: true`, while Snapshots 4 and 5 are `valid: false`).
- The preset contains snapshot bypass array data for the first Split Y (`b11`: `[true, true, true, null, null, true, true, true]`); the block itself is enabled in the stored preset.
- The second Split Y (`b04`) is also enabled.
- Effect enabled/bypassed states and mix values above describe the exact baseline values stored in the preset file, not a claim about what may change when a different snapshot or external MIDI controller is recalled.

## 7. Scope and interpretation

This is a configuration record of the uploaded `.hsp` file. `Pan = 0.5` is reported as the center setting used by these Output blocks. The document distinguishes the Output block Pan parameter from the cab mic Pan/Haas Delay values, Split Y Balance parameters, stored Flow 2 semi-wet mix settings, and the CrissCross Delay's internal Pan A/Pan B controls. No alternative routing or architecture is proposed here.