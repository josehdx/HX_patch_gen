# Helix Stadium Native — Effect Couplings & Specialty Tone Playbook

Runtime-loaded reference playbook selectively injected into `/api/chat` by `selectRelevantPlaybookGuidance()` (`lib/server/ai-tools.ts`). Only sections whose `triggers` match the user prompt are included, keeping token cost at zero for unrelated requests.

## 1. Feedbacker (`VIC_FeedbackSim`) — Swelling EBow vs. On-Demand Feedback
<!-- triggers: ebow, e-bow, feedbacker, feedbacksim, freakout, freqout, harmonic feedback, feedback on demand, infinite sustain, bowed, violin swell -->
<!-- scope: all -->
- **Architecture & Placement**: `VIC_FeedbackSim` (`Feedbacker`, category: `dynamics`, **mono-only** — no stereo version exists) generates harmonic note/chord feedback on demand or continuous EBow-style swells. Place it **as early in the signal chain as possible** (mono pre-amp `pos 1..3`; block `0:b03` in `000_Like a Stone.hsp`).
- **Verified `.hsp` Parameters**:
  - `Enable` (boolean): Internal DSP trigger flag; keep `true` when block `enabled: true` is active, and `false` when loaded bypassed.
  - `Gain` (`0.0..1.0`, UI `Feedback Gain` `0..10`): Moderate `0.55–0.75` for musical bloom; avoid `1.0` (`10`) unless runaway feedback is explicitly requested (`000_Like a Stone` parks `Gain: 1.0` and `Attack: 6.0` s—lower both when dialing `0:b03`).
  - `FeedbackType` (`0..11`): `0`=`-Octave`, `1`=`Unison`, `2`=`+Octave`, `3`=`Oct+5th`, `4`=`+2 Octaves`, `5`=`2 Oct+3rd`, `6`=`2 Oct+5th`, `7`=`2 Oct+7th`, `8`=`Mid to Low` (`Mid-Lo`, harmonic below ~500 Hz descending on decay/retrigger), `9`=`High to Low` (`Hi-Lo`, harmonic below ~1200 Hz descending on decay/retrigger), `10`=`Rndm Trigger` (new random harmonic per `Retrigger`), `11`=`Rndm Onset` (new random harmonic per note/chord hit).
  - `Attack` (`0.15..6.0` s): `0.15` s = fast bloom, `0.50–0.65` s = smooth fade-in, `2.0–6.0` s = slow ambient swell.
  - `ReleaseTime` (`0.15..6.0` s, UI `Release`): `0.8–2.0` s for smooth fade-out after releasing a note or switch.
  - `DryCtrl` (`0..2`, UI `Dry Kill`): `0`=`Off` (dry guitar stays audible via `DryLevel` `-60..0` dB), `1`=`On` (dry muted while engaged), `2`=`Always` (dry removed continuously for swelling EBow effects; `DryLevel` has no effect when `DryCtrl` is `1` or `2`).
  - `Reference` (`0`=`Lowest` chord note, `1`=`Loudest`), `SilenceThresh` (`-120..-30` dB; raise to `-60..-50` dB for pick-dynamics gating when left ON), `OnsetThresh` (`3..30` dB; sensitivity in `Rndm Onset`), `OffsetThresh` (`-40..-2` dB; `-2` dB kills feedback fast on drop to prevent warbling, `-40` dB requires a deep drop), `Retrigger` (`0`=`---`, `1`=`Trigger`), `Trails` (`true` for smooth decay after bypass).
- **Mode A — Swelling EBow-Type Effect (ALWAYS ON)**:
  - Set block `enabled: true`, `Enable: true`, `DryCtrl: 2` (`"Always"`), non-random-onset `FeedbackType` (`1`=`Unison`, `2`=`+Octave`, or `3`=`Oct+5th` — never `11`), `Attack: 0.55`, `ReleaseTime: 1.5`, `Gain: 0.72`, `Reference: 1` (`Loudest`), `Trails: true`.
  - **Mandatory Chat Feedback**: Tell the user that Feedbacker is left **ON** with Always-On Dry Kill (`DryCtrl: Always`) for continuous bowed EBow swells without dry pick attack.
- **Mode B — On-Demand / Dynamic Note & Chord Feedback (User Choice ON or OFF)**:
  - For manual on-demand / momentary feedback after hitting notes, load Feedbacker **OFF (`enabled: false`, `Enable: false`) by default** unless the user explicitly asks to turn it ON (e.g., for dynamic `SilenceThresh` triggering). Dial `DryCtrl: 0` (`"Off"`), `Gain: 0.68`, `Attack: 0.55` (`500–600 ms`), `ReleaseTime: 1.2`, `FeedbackType: 2` (`+Octave`) or `3` (`Oct+5th`), `Trails: true`.
  - **Mandatory Chat Feedback**: Always explain clearly in your summary whether Feedbacker is loaded **OFF** (trigger manually or via a momentary footswitch after hitting a note/chord, with optional momentary `Re-Trigger` to shift harmonics) OR **ON** (using `SilenceThresh` so feedback blooms dynamically with playing intensity, and that the user can toggle it ON/OFF based on preference).

## 2. Poly Sustain (`VIC_DelayPolySustain`, `0:b02`) — Manual Note/Chord Freeze
<!-- triggers: poly sustain, polysustain, freeze, freeze a note, freeze note, chord freeze, freeze pad, hold note, hold chord, sustain pad -->
<!-- scope: all -->
- **Architecture & Default Bypass Rule**: `VIC_DelayPolySustain` is a mono polyphonic note/chord freeze pedal (NOT a rhythmic echo delay). Whenever a user asks to freeze or hold a note/chord, add or configure `VIC_DelayPolySustain` early pre-amp (`pos 1..3`; `0:b02` in `000_Like a Stone.hsp`) and keep it **OFF (`enabled: false`) by default** unless the user explicitly asks to start with it enabled.
- **Verified Sweet-Spot Settings**: Set `Operation: 2` (`"Normal"` so the user can play over the frozen note, or `1`=`"Dry Kill"` for pad-only), `FX Level: 0.8`, `Attack: 0.35`, `Decay: 1.8`, `Interval: 0` (`12` for +1 oct), `AutoEQ: 0.7`, `Level: 0`, and **`Trails: true`** (required on the harness so deactivating the block fades the frozen note out smoothly instead of cutting abruptly).
- **Mandatory Chat Feedback**: Always include a clear operational note in your chat summary explaining: *"Poly Sustain is added bypassed (OFF) by default. Strike your note or chord first, then manually enable Poly Sustain (or assign it to a footswitch) to freeze and sustain that note; deactivating/bypassing Poly Sustain will smoothly fade out the frozen note (`Trails: On`)."*

## 3. `000_Like a Stone` Acoustic Sim (`0:b01`) <-> Electric Core Mutual Exclusion
<!-- triggers: acoustic, acousticsim, jumbo, piezo, unplug -->
<!-- scope: template -->
- In `000_Like a Stone.hsp`, `0:b01` (`L6SPB_AcousGtrSimStereo`) sits at `Path 1A @ pos 1` upstream of the electric Wah (`0:b05`), Scream 808 (`0:b06`), `HD2_AmpGSG100` (`0:b08`), and Dual Cab (`0:b09`).
- When enabling `0:b01` for an acoustic tone, bypass `0:b05`, `0:b06`, `0:b08`, and `0:b09` (and optionally enable `0:b13` `HX2_EQParametricStereo` for air) unless the user explicitly asks to layer electric + acoustic together.

## 4. `000_Like a Stone` Fassel Wah (`0:b05`) & Grammatico GSG (`0:b08`) Couplings
<!-- triggers: wah, cry baby, crybaby, fassel, cocked wah, grammatico, gsg, oddrive, odlevel, odswitch, pab, dumble -->
<!-- scope: template -->
- **Fassel Wah (`0:b05` `HD2_WahFasselMono`)**: Saved as a subtle parked low-mid filter (`FcHigh: 500 Hz`, `Mix: 0.17`, `Level: -12.7 dB`, `Pedal: 0.0`). Leave untouched unless Wah is requested; when an active or cocked lead Wah is requested, un-park `FcHigh: 2100`, `Mix: 1.0`, `Level: 0`, and `Pedal: 0.35–0.55`.
- **Grammatico GSG (`0:b08` `HD2_AmpGSG100`)**: Whenever tuning `ODDrive` or `ODLevel`, ensure `ODSwitch: true`. Because `PAB: true` removes `Bass`/`Mid`/`Treble` from the circuit, keep `PAB: false` when sculpting the tone stack.

## 5. `000_Like a Stone` Path 2 Modulation (`1:b06`, `1:b13`) & Ambience (`1:b07`, `1:b14`) Couplings
<!-- triggers: rotary, leslie, tremolo, optical trem, crisscross, criss-cross, stereo delay, dynamic hall, reverb, wdw, wet/dry/wet -->
<!-- scope: template -->
- **`1:b06` (`HD2_Rotary122RotaryStereo`)**: `Speed` is a boolean (`false`=Slow, `true`=Fast); dial actual rotor rates via `SlowSpeed` / `FastSpeed` (`0..1`) with `TempoSync1/2: false` for manual rates.
- **`1:b13` (`HD2_TremoloOpticalTremStereo`)**: Stored with `TempoSync1: true` (`1/16`); set `TempoSync1: false` when dialing a manual float `Speed`.
- **`1:b14` (`HD2_DelayCrissCrossStereo`)**: Stored bypassed with `Headroom: -11.62 dB`, `LowCut: 19.9 Hz`, `TimeA/B: 0`, and `Trails: false`. On activation, set `Headroom: 0`, `LowCut: 100`, and `Trails: true`.
- **`1:b07` (`VIC_ReverbRotatingStereo`)**: Stored at `Decay: 29.51 s` and `Level: -14.27 dB`; dial `Decay: 2.2–4.2 s` and `Level: -6..0 dB` for tighter rhythm or W/D/W ambience.
