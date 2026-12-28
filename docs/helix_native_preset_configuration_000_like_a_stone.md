# Helix Native preset configuration — 000_Like a Stone
<!-- [hx-path2-join-template-v5-9b] -->

> Source: `000_Like a Stone.hsp` as uploaded. This document records the preset data and the routing decisions visible in that file. It does not propose or redesign the routing.

## 1. Overall signal-flow intent represented by the preset

- The first flow receives the host input and processes it through the front-end blocks, amp, dual-mic cabinet, Acoustic Guitar Simulator position, and Parametric EQ position before reaching a **Split Y** (`0:b11`).
- The Split Y divides the post-processing signal into Path A and Path B (stored bypassed in the baseline file and controlled via MIDI CC).
- The Path A side terminates at the first flow's **Main/Host Output** (`0:b10`).
- The Path B side is sent through the **Output 2A** block (`0:b07`) to the second signal flow. This is the feed that carries the amp/cab-processed signal into the effects flow when the first Split Y is engaged.
- The second signal flow runs serial stereo modulation into its own **Split Y** (`1:b04`), splits across parallel Path A reverb (`1:b07`) and Path B delay (`1:b14`) lanes, merges them back together through a **Merge / Join Mixer** (`1:b01`, `P35_AppDSPJoin`), and terminates at a single second-flow **Host Output** (`1:b11`).

## 2. First signal flow — host input, amp/cab, and first split

### Serial path before the Split Y

| Position | Block | State in preset | Notes |
|---:|---|---|---|
| 0 | Host Input (`C63_InputHost`, `0:b00`) | Enabled | Receives the guitar/host input (`noiseGate = false`). |
| 1 | Poly Sustain (`VIC_DelayPolySustain`, `0:b02`) | Bypassed | Present in the pre-amp serial chain. |
| 2 | Feedbacker (`VIC_FeedbackSim`, `0:b03`) | Bypassed | Present in the pre-amp serial chain. |
| 3 | Poly Wham (`L6SPB_PolyWham`, `0:b04`) | Bypassed | Present in the pre-amp serial chain. |
| 4 | Pitch Wham (`HD2_PitchPitchWhamMono`, `0:b14`) | Bypassed | Present in the pre-amp serial chain. |
| 5 | Fassel Wah (`HD2_WahFasselMono`, `0:b05`) | Enabled | Active wah block (`Mix = 0.173`, `Pedal = 0.0`). |
| 6 | Scream 808 (`HD2_DistScream808Mono`, `0:b06`) | Enabled | Active overdrive block (`Gain = 0.472`, `Tone = 0.717`, `Level = 0.850`). |
| 7 | GSG100 Amp (`HD2_AmpGSG100`, `0:b08`) | Enabled | Amp block (`ODSwitch = true`, `PAB = false`, `Drive = 0.354`, `Mid = 0.795`, `Master = 0.457`). |
| 8 | 1x12 Open Cast Cab (`HD2_CabMicIr_1x12OpenCastWithPan`, `0:b09`) | Enabled | Dual cabinet/mic block (`dual = true`). |
| 9 | Acoustic Guitar Simulator Stereo (`L6SPB_AcousGtrSimStereo`, `0:b01`) | Bypassed | Located post-cab before Parametric EQ (`Mode = 2`). |
| 10 | Parametric EQ Stereo (`HX2_EQParametricStereo`, `0:b13`) | Bypassed | Located after Acoustic Sim and before the first Split Y. |

### Dual-cab microphone panning and Haas offset

The cab block (`0:b09`) contains two active instances of `HD2_CabMicIr_1x12OpenCastWithPan`:

- **Cab/Mic instance 1 (`slot[0]`):** `Pan = 0.0` (hard left), `Delay = 0.0 ms`, `Mic = 0`, `Level = 0.0 dB`.
- **Cab/Mic instance 2 (`slot[1]`):** `Pan = 1.0` (hard right), `Delay = 0.018 s` (`18 ms` Haas offset), `Mic = 5`, `Level = 0.0 dB`.
- Both instances share `Position = 0.40`, `Distance = 1.0`, `LowCut = 80.0 Hz`, and `HighCut = 6500.0 Hz`.

This means the signal arriving at the first Split Y is built from a dual-mic cabinet block with its two mic instances placed to opposite stereo sides and an `18 ms` Haas time offset on the right-panned cab for stereo widening. The split is therefore downstream of the amp and this stereo-widened dual-cab configuration, not before the amp/cab section.

### First Split Y (`P35_AppDSPSplitY`, `0:b11`)

- Split type: **Y** (`path = 0`, `position = 12`, `endpoint = "b07"`).
- Block state in saved file: **bypassed** (`@enabled.value = false`, MIDI controller `midisource = 84082814`, `snapshots = null`).
- `Balance A = 0.5`.
- `Balance B = 0.5`.
- The split is placed after the cab, Acoustic Sim, and Parametric EQ blocks.
- Path A continues to the first flow's Host Output (`0:b10`).
- When enabled, Path B routes to the first flow's **Output 2A** block (`0:b07`), feeding the second signal flow.

### First-flow output blocks

| Output block | Routing role | Gain | Pan | Pan interpretation |
|---|---|---:|---:|---|
| Host Output (`C63_OutputHost`, `0:b10`) | Path A / first-flow main output | `0.0 dB` | `0.5` | Center |
| Output 2A (`P35_OutputPath2A`, `0:b07`) | Path B / feed into second signal flow | `0.0 dB` | `0.5` | Center |

**Important configuration detail:** the first-flow Output 2A block is not hard-panned left or right in the saved preset. Its `Pan = 0.5`, the same center value as the first-flow Host Output.

## 3. Second signal flow — stereo effects flow with Split -> Merge (Join)

### Input, processing lanes, and Merge / Join Mixer

- Input block: `C63_InputNone` (`1:b00`, `path = 0`, `position = 0`, `endpoint = "b11"`), fed by Flow 0's `P35_OutputPath2A` bridge.
- Second Split Y (`P35_AppDSPSplitY`, `1:b04`): located at `path = 0`, `position = 10` (`endpoint = "b01"`, `branch = "b14"`), stored **bypassed** (`@enabled.value = false`, shared MIDI controller `midisource = 84082814`), with `Balance A = 0.5` and `Balance B = 0.5`.
- Merge / Join Mixer (`P35_AppDSPJoin`, `1:b01`): located at `path = 0`, `position = 12` (`endpoint = "b04"`, `branch = "b14"`), **enabled**, recombining Path A (`1:b07`) and Path B (`1:b14`) into a single stereo Path 2A output (`1:b11`).

| Lane / position | Block | State in preset | Notes |
|---|---|---|---|
| Path A, position 2 | Rotary 122 Rotary Stereo (`HD2_Rotary122RotaryStereo`, `1:b06`) | Bypassed | Upstream of the second Split Y. |
| Path A, position 3 | Optical Tremolo Stereo (`HD2_TremoloOpticalTremStereo`, `1:b13`) | Enabled | Active modulation upstream of the second Split Y. |
| Path A, position 10 | Split Y (`P35_AppDSPSplitY`, `1:b04`) | Bypassed | Splits Path 2A and Path 2B (`Balance A = 0.5`, `Balance B = 0.5`). |
| Path A, position 11 | Rotating Reverb Stereo (`VIC_ReverbRotatingStereo`, `1:b07`) | Enabled | Active semi-wet reverb on Path 2A inside the Split..Join loop. |
| Path B, position 11 | CrissCross Delay Stereo (`HD2_DelayCrissCrossStereo`, `1:b14`) | Bypassed | Stored stereo delay on Path 2B inside the Split..Join loop. |
| Path A, position 12 | Merge / Join Mixer (`P35_AppDSPJoin`, `1:b01`) | Enabled | Sums Path 2A and Path 2B (`A/B Level = 0.0 dB`, `A/B Pan = 0.5`, `Level = +3.0 dB`). |

### Stored second-flow modulation, ambience, and Join parameters

- **Optical Tremolo Stereo (`1:b13`, Enabled):** Located at Path A position 3 (upstream of `1:b04` Split Y at position 10), with `Intensity = 1.0`, `Spread = 0.764`, `Level = +1.32 dB`, `TempoSync1 = true`, and `SyncSelect1 = 12` (`1/16` note at `120 BPM`).
- **Rotating Reverb Stereo (`1:b07`, Enabled):** Located at Path A position 11, configured at `Mix = 0.457` (`~45.7%` wet), `Level = -14.27 dB`, `Decay = 29.51 s`, `Predelay = 33.1 ms`, and harness `Trails = true`.
- **CrissCross Delay Stereo (`1:b14`, Bypassed):** Located at Path B position 11, stored with `Mix = 0.260` (`~26.0%` wet), `Level = -1.80 dB`, `TempoSync1 = true` / `SyncSelect1 = 12` (`1/16`), `TempoSync2 = true` / `SyncSelect2 = 12` (`1/16`), `FeedbackA = 0.299`, `FeedbackB = 0.299`, `Crossfeed = 0.402`, `PanA = 0.0` (Left), `PanB = 1.0` (Right), `Headroom = -11.62 dB`, and harness `Trails = false`.
- **Merge / Join Mixer (`1:b01`, Enabled):** Located at Path A position 12, configured with `A Level = 0.0 dB`, `A Pan = 0.5`, `B Level = 0.0 dB`, `B Pan = 0.5`, `B Polarity = false`, and `Level = +3.0 dB`.

### Second-flow output block

| Output block | Lane | Gain | Pan | Pan interpretation |
|---|---|---:|---:|---|
| Host Output (`C63_OutputHost`, `1:b11`) | Path A (post-Join) | `-0.0200009 dB` (approximately `-0.02 dB`) | `0.5` | Center |

## 4. Every Split, Join, and Output Pan value at a glance

| Flow | Block | Function | Parameter | Saved value | Meaning in the preset |
|---|---|---|---|---:|---|
| First | Split Y (`0:b11`) | Splits post-cab signal | Balance A / B | `0.5` / `0.5` | Neutral midpoint (block stored bypassed) |
| First | Host Output (`0:b10`) | Path A main dry/core output | Pan | `0.5` | Center (`gain = 0.0 dB`) |
| First | Output 2A (`0:b07`) | Path B bridge to second flow | Pan | `0.5` | Center (`gain = 0.0 dB`) |
| Second | Split Y (`1:b04`) | Splits effects-flow signal | Balance A / B | `0.5` / `0.5` | Neutral midpoint (block stored bypassed) |
| Second | Join (`1:b01`) | Merges Path 2A & Path 2B | A Pan / B Pan | `0.5` / `0.5` | Centered stereo merge (`Level = +3.0 dB`) |
| Second | Host Output (`1:b11`) | Merged second-flow output | Pan | `0.5` | Center (`gain = -0.02 dB`) |

## 5. What the saved Pan settings say about the routing decisions

- The dual cab's two mic instances are explicitly spread left/right (`0.0` and `1.0`) with an `18 ms` Haas delay on the right instance (`slot[1]`) before the first Split Y.
- Both Split Y blocks (`0:b11` and `1:b04`) keep `Balance A = 0.5` and `Balance B = 0.5`, and the second-flow `P35_AppDSPJoin` block (`1:b01`) keeps `A Pan = 0.5` and `B Pan = 0.5` so stereo width is preserved without collapsing to mono.
- All three Output blocks (`0:b10`, `0:b07`, and `1:b11`) have `Pan = 0.5` (center). There is no separate Path 2B Host Output (`1:b05`); Path 2B merges into Path 2A via `1:b01` (`P35_AppDSPJoin`).
- Therefore, left/right stereo placement and width are defined at the **two cab mic instances** (hard pan + `18 ms` Haas offset) and inside the **CrissCross Delay's Pan A/Pan B parameters** (`0.0` / `1.0`), not in Output or Join pan offsets.

## 6. Snapshot and state note

- The preset was saved at `120.0 BPM` with **`SNAPSHOT 6` active** (`activesnapshot = 5`, zero-indexed; Snapshots 1, 2, 3, 6, 7, and 8 are marked `valid: true`, while Snapshots 4 and 5 are `valid: false`).
- Both Split Y blocks (`0:b11` and `1:b04`) are stored with `@enabled.value = false`, `snapshots = null`, and shared MIDI bypass controller `midisource = 84082814`.
- Effect enabled/bypassed states and mix values above describe the exact baseline values stored in the preset file, not what changes when a different snapshot or external MIDI/OSC controller is recalled.

## 7. Scope and interpretation

This is a configuration record of the uploaded `.hsp` file (`2` Host Output buses + `1` Path 1B -> Path 2A bridge + Flow 2 `P35_AppDSPJoin`). `Pan = 0.5` is reported as the center setting used by all Output and Join blocks.
