# Helix Stadium Native — Effect Couplings & Specialty Tone Playbook

Runtime-loaded reference playbook selectively injected into `/api/chat` by `selectRelevantPlaybookGuidance()` (`lib/server/ai-tools.ts`). Only sections whose word-bounded `triggers` match the user prompt are ranked by specificity and injected (up to 3 `block` guides + 2 `recipe` guides), keeping token cost at zero for unrelated requests and preventing broad keywords from starving deep sections.

Metadata comments per `##` section:
- `<!-- triggers: term1, term2, ... -->` (required; comma-separated trigger keywords/model IDs)
- `<!-- scope: all | template -->` (`template` fires only when an active preset template is loaded)
- `<!-- kind: block | recipe -->` (`block` = individual amp/effect parameter rules; `recipe` = multi-block routing / tone construction recipe)
- `<!-- priority: N -->` (optional integer tie-breaker boost, default `0`)

## 1. Feedbacker (`VIC_FeedbackSim`) — Swelling EBow vs. On-Demand Feedback
<!-- triggers: ebow, e-bow, feedbacker, feedbacksim, vic_feedbacksim, freakout, freqout, harmonic feedback, feedback on demand, infinite sustain, bowed, violin swell -->
<!-- scope: all -->
<!-- kind: block -->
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
<!-- triggers: poly sustain, polysustain, vic_delaypolysustain, freeze, freeze a note, freeze note, chord freeze, freeze pad, hold note, hold chord, sustain pad -->
<!-- scope: all -->
<!-- kind: block -->
- **Architecture & Default Bypass Rule**: `VIC_DelayPolySustain` is a mono polyphonic note/chord freeze pedal (NOT a rhythmic echo delay). Whenever a user asks to freeze or hold a note/chord, add or configure `VIC_DelayPolySustain` early pre-amp (`pos 1..3`; `0:b02` in `000_Like a Stone.hsp`) and keep it **OFF (`enabled: false`) by default** unless the user explicitly asks to start with it enabled.
- **Verified Sweet-Spot Settings & Drone Variations**: Set `Operation: 2` (`"Normal"` so the user can play over the frozen note, `1`=`"Dry Kill"` for pad-only, or `0`=`"Mute All"` when running Poly Sustain on a parallel `path: 1` wet drone branch), `FX Level: 0.8`, `Attack: 0.35` (`0.1..5.0 s`), `Decay: 1.8` (up to `5.0 s` for slow solo tail fade-outs), `Interval: 0` (`-12` for octave-drop bass drones or `+12` for shimmer pads, `-36..+24` semitones), `AutoEQ: 0.7` (`0.0..1.0` timbral compensation for transposed pads), `ModFreq: 4.5` Hz + `ModDepth: 0.35` + light `RandDepth: 0.20` / `RandSpeed: 0.15` (prevents static, robotic freeze transitions on vibrato solo notes), `Level: 0`, and **`Trails: true`** (required on the harness so deactivating the block fades the frozen note out smoothly instead of cutting abruptly).
- **Mandatory Chat Feedback**: Always include a clear operational note in your chat summary explaining: *"Poly Sustain is added bypassed (OFF) by default. Strike your note or chord first, then manually enable Poly Sustain (or assign it to a footswitch) to freeze and sustain that note; deactivating/bypassing Poly Sustain will smoothly fade out the frozen note (`Trails: On`)."*

## 3. `000_Like a Stone` Acoustic Sim (`0:b01`) <-> Electric Core Mutual Exclusion
<!-- triggers: acoustic, acoustic sim, acousticsim, jumbo, piezo, unplug -->
<!-- scope: template -->
<!-- kind: recipe -->
- In `000_Like a Stone.hsp`, `0:b01` (`L6SPB_AcousGtrSimStereo`) sits at `Path 1A @ pos 1` upstream of the electric Wah (`0:b05`), Scream 808 (`0:b06`), `HD2_AmpGSG100` (`0:b08`), and Dual Cab (`0:b09`).
- When enabling `0:b01` for an acoustic tone, bypass `0:b05`, `0:b06`, `0:b08`, and `0:b09` (and optionally enable `0:b13` `HX2_EQParametricStereo` for air) unless the user explicitly asks to layer electric + acoustic together.

## 4. `000_Like a Stone` Fassel Wah (`0:b05`) & Grammatico GSG (`0:b08`) Couplings
<!-- triggers: wah, cry baby, crybaby, fassel, cocked wah, grammatico, gsg, oddrive, odlevel, odswitch, pab, dumble -->
<!-- scope: template -->
<!-- kind: block -->
- **Fassel Wah (`0:b05` `HD2_WahFasselMono`)**: Saved as a subtle parked low-mid filter (`FcHigh: 500 Hz`, `Mix: 0.17`, `Level: -12.7 dB`, `Pedal: 0.0`). Leave untouched unless Wah is requested; when an active or cocked lead Wah is requested, un-park `FcHigh: 2100`, `Mix: 1.0`, `Level: 0`, and `Pedal: 0.35–0.55`.
- **Grammatico GSG (`0:b08` `HD2_AmpGSG100`)**: Whenever tuning `ODDrive` or `ODLevel`, ensure `ODSwitch: true`. Because `PAB: true` removes `Bass`/`Mid`/`Treble` from the circuit, keep `PAB: false` when sculpting the tone stack.

## 5. `000_Like a Stone` Path 2 Modulation (`1:b06`, `1:b13`) & Ambience (`1:b07`, `1:b14`) Couplings
<!-- triggers: rotary, leslie, tremolo, optical trem, crisscross, criss-cross, stereo delay, dynamic hall, reverb, wdw, wet/dry/wet -->
<!-- scope: template -->
<!-- kind: block -->
- **`1:b06` (`HD2_Rotary122RotaryStereo`)**: `Speed` is a boolean (`false`=Slow, `true`=Fast); dial actual rotor rates via `SlowSpeed` / `FastSpeed` (`0..1`) with `TempoSync1/2: false` for manual rates.
- **`1:b13` (`HD2_TremoloOpticalTremStereo`)**: Stored with `TempoSync1: true` (`1/16`); set `TempoSync1: false` when dialing a manual float `Speed`.
- **`1:b14` (`HD2_DelayCrissCrossStereo`)**: Stored bypassed with `Headroom: -11.62 dB`, `LowCut: 19.9 Hz`, `TimeA/B: 0`, and `Trails: false`. On activation, set `Headroom: 0`, `LowCut: 100`, and `Trails: true`.
- **`1:b07` (`VIC_ReverbRotatingStereo`)**: Stored at `Decay: 29.51 s` and `Level: -14.27 dB`; dial `Decay: 2.2–4.2 s` and `Level: -6..0 dB` for tighter rhythm or W/D/W ambience.

## 6. Grammatico GSG (`HD2_AmpGSG100` / `HD2_PreampGSG100`) — D-Style Overdrive Special
<!-- triggers: grammatico, grammatico gsg, gsg, gsg100, hd2_ampgsg100, hd2_preampgsg100, dumble, overdrive special, ods, jazz/rock, jazzrock, oddrive, odswitch, fet boost, fetboost, pab -->
<!-- scope: all -->
<!-- kind: block -->
- **Circuit Topology & Cab Pairing**: Models a 100W late-70s/early-80s D-style Overdrive Special (`HD2_AmpGSG100`, mono; preamp `HD2_PreampGSG100`; natural cab `HD2_CabMicIr_1x12GrammaticoWithPan` or `2x12`/`4x12` G12M/65). Its tone stack (`Bass`, `Mid`, `Treble`) sits *between* preamp gain stages 1 (`Drive`) and 2, feeding a switchable 2-stage tube overdrive (`ODSwitch`, `ODDrive`, `ODLevel`) *after* the tone stack.
- **Critical Parameter Couplings (Raw `.hsp` Scales)**:
  - **`JazzRock`** (`false`/`0`=`"Jazz"` quieter with lower midrange center; `true`/`1`=`"Rock"` louder with traditional midrange center): Rewires the entire tone stack—select `JazzRock` *first* and never flip it blindly after dialing EQ.
  - **`ODSwitch`, `ODDrive` & `ODLevel`**: Whenever dialing `ODDrive` (`0.0–1.0`) or `ODLevel` (`0.0–1.0`) for singing D-style lead sustain, **`ODSwitch` MUST be `true`** (`"On"`). Keep `ODSwitch: false` for pure clean headroom.
  - **`PAB` (Preamp Boost)** (`false`/`true`): Removes `Bass`/`Mid`/`Treble` from the circuit to restore stage 1->2 signal level (only slight `Treble` and `MidSwitch` shaping remain). Keep **`PAB: false`** when sculpting EQ; engage `PAB: true` for raw mid-forward solo thickness.
  - **`MidSwitch` (`false`=scooped, `true`=upper-mid boost), `Bright` (`0`=`"Off"`, `1`, `2`), & `FETBoost`**: `Bright` operates on `Drive` and loses audibility as `Drive` approaches `1.0`. `FETBoost: true` adds `+7..+9 dB` solid-state front-end boost.
  - **Master vs. Channel Volume**: Because GSG100 has massive power-amp output, keep `Master` moderate (`0.35–0.50`) to avoid harsh power-tube clipping and set overall loudness cleanly with `ChVol` (`0.45–0.65`).
- **Verified Sweet-Spot Dial-Ins**:
  - *Rock Clean*: `Drive: 0.60`, `Bass: 0.30`, `Mid: 0.50`, `Treble: 0.50`, `Presence: 0.80`, `ChVol: 0.50`, `Master: 0.45`, `JazzRock: true`, `MidSwitch: false`, `ODSwitch: false`, `FETBoost: false`, `PAB: false`.
  - *Singing D-Style Lead*: `Drive: 0.60`, `Bass: 0.32`, `Mid: 0.55`, `Treble: 0.52`, `Presence: 0.55`, `ChVol: 0.45`, `Master: 0.42`, `JazzRock: true`, `MidSwitch: true`, `ODSwitch: true`, `ODDrive: 0.45`, `ODLevel: 0.55`, `PAB: false`.

## 7. Overdrives, Boosts & Dual-Channel Clipping Pedals (`Teemah!`, `Tone Sovereign`, `Heir Apparent`, `Compulsive Drive`, `KWB`)
<!-- triggers: teemah, timmy, tone sovereign, heir apparent, king of tone, prince of tone, compulsive drive, ocd, kwb, push diode, pull diode, kinky boost, minotaur, scream 808, deranged master, treble booster, dhyana, zendrive, valve driver, hedgehog d9, deez one, vermin dist, ratatouille, stupor od, alpaca rouge, top secret od, swedish chainsaw, horizon drive, legendary drive, megaphone -->
<!-- scope: all -->
<!-- kind: block -->
- **Teemah!** (`HD2_DistTeemahMono` / `HD2_DistTeemahStereo`): Transparent pre-amp color shaper (`0.0–1.0` knobs). `Bass` (`Bass Cut`) acts pre-clipping and is mostly noticeable at higher `Gain`; `Treble` (`Treble Cut`) shapes top end across all gain levels. `Clipping`: `0`=`"Up"` (asymmetric, densest harmonics), `1`=`"Center"` (open, least clipping, spikier/focused attack), `2`=`"Down"` (symmetric smooth crunch).
- **Tone Sovereign & Heir Apparent** (`HD2_DistToneSovereignMono` / `HD2_DistToneSovereignStereo`, `HD2_DistHeirApparentMono` / `HD2_DistHeirApparentStereo`): `Tone Sovereign` chains two `Heir Apparent` circuits in series sharing `Voltage` (`9V` vs `18V` extra headroom—use `18V` when pushing `Boost` mode hard). `Clipping` selects `Overdrive`, `Boost`, or `Distortion`; `Gain Mod` (`Normal` vs `Higher`). Use two separate `Heir Apparent` blocks instead of one `Tone Sovereign` when independent parallel A/B channels are required.
- **Compulsive Drive** (`HD2_DistCompulsiveDriveMono` / `HD2_DistCompulsiveDriveStereo`): OCD-style MOSFET drive. `Peak` (`Peak Type`): `Low` = uncolored flat response; `High` = `+1..2 kHz` midrange push. `Version`: `V2` = squared-off, brighter, spikier bite; `V4` = rounder, warmer saturation. Warmest = `Low + V4`; most aggressive = `High + V2`.
- **KWB Distortion** (`HD2_DistKWBMono` / `HD2_DistKWBStereo`): Independent positive-peak (`PushDiode`) and negative-peak (`PullDiode`) diode voicing + `Asymmetry` ("buzziness") and active `Bass`/`Treble` (dB). Clipping threshold from earliest/heaviest to most open/touch-sensitive: `Germanium` (heavy clip even at low `Gain`) -> `Silicon` (dynamic pick crunch) -> `LED` (red LED, smoothest bloom & highest touch sensitivity) -> `No Diode` (open overdrive). Keep `Gain` low-to-moderate (`0.10–0.45`) so asymmetric diode character isn't squared off.
- **Core Boosts & Amp-Driving Pedals (Always `*Mono` Before Mono Amps)**:
  - *Boosts & Mid Shapers*: `Kinky Boost` (`HD2_DistKinkyBoostMono`, `Drive: 0.25–0.55`, `Boost`, `Bright`), `Minotaur` (`HD2_DistMinotaurMono`, `Gain: 0.15–0.42`, `Tone: 0.53`, `Level: 0.60`), `Scream 808` (`HD2_DistScream808Mono`, `Gain: 0.15–0.50`, `Tone: 0.60`, `Level: 0.67`), `Deranged Master` (`HD2_DistDerangedMasterMono` Rangemaster treble booster), `Dhyana Drive` (Zendrive `Voice` + `Tone`), `Valve Driver`, `Stupor OD` (SD-1), `Alpaca Rouge` (Red Llama), `Top Secret OD` (DOD 250).
  - *High-Gain & Character Distortions*: `Hedgehog D9` (keep `Tone` low `0.25–0.35` to avoid fizz), `Deez One Vintage`/`Mod` (`Symmetric`/`Asymmetric`), `Vermin Dist` (ProCo Rat `Filter` high-cut), `Ratatouille Dist` (octave+Rat blend), `Swedish Chainsaw` (HM-2 metal), `Horizon Drive` (tight metal `Attack` low-cut + `Gate`/`GateRange`), `Legendary Drive` (high-gain preamp pedal—run into a clean amp), `Megaphone` (lo-fi horn `Grit`/`Focus`/`Space`).

## 8. Specialty Fuzzes, Bitcrusher & Bass Preamp-Drives (`Industrial`, `Wringer`, `Thrifter`, `Xenomorph`, `Bitcrusher`, `Obsidian 7000`, `Clawthorn`, `Sub Oct`)
<!-- triggers: industrial fuzz, fuzz factory, zvex, wringer fuzz, thrifter fuzz, xenomorph fuzz, bitcrusher, bit crusher, obsidian 7000, darkglass, b7k, clawthorn, clawthorn drive, sub oct fuzz, roctave, ampeg scrambler, zeroamp, sansamp, bighorn fuzz, triangle fuzz, rams head, arbitrator fuzz, ballistic fuzz, pocket fuzz -->
<!-- scope: all -->
<!-- kind: block -->
- **Industrial Fuzz** (`HD2_DistIndustrialFuzzMono` / `HD2_DistIndustrialFuzzStereo`): Self-oscillating circuit-bent fuzz (`Compress`, `Gate`, `Drive`, `Stability`, `Oscillator`). Lower `Stability`/`Gate` values increase pitch-oscillation chaos; higher values tame predictability. **Always feed into a clean or low-gain amp** (e.g., `US Double Nrm`)—stacking into a high-gain amp collapses intermodulation into white noise.
- **Wringer Fuzz** (`HD2_DistWringerFuzzMono` / `HD2_DistWringerFuzzStereo`): Modded octave-up fuzz; `Fuzz Type` `0` = 60s mid-forward prominent octave-up lead voice, `1` = `1 kHz` mid-scoop (`Bass` shapes `<1 kHz`, `Treble` shapes `>1 kHz`). Excels on single-note leads.
- **Thrifter Fuzz** (`HD2_DistThrifterFuzzMono` / `HD2_DistThrifterFuzzStereo`): Line 6 Original fuzz where `Drive` interacts with transient `Attack` (high `Drive` + high `Attack` = rounder; low `Attack` = spiky/thin), `Thick` (`true` = heavier bass), and `Notch Freq` + `Notch Gain` (negative dB = notch cut; positive dB = resonant bandpass/cocked-wah peak).
- **Xenomorph Fuzz** (`HD2_DistXenomorphFuzzMono` / `HD2_DistXenomorphFuzzStereo`): Set `Osc Level: 0` for pure sustaining square-wave fuzz (neck-pickup "American Woman" lead); raise `Osc Level` + `Sensitivity` (`0.10–0.30`) so pick dynamics sweep the tracking oscillator from `Min Freq` to `Max Freq`, or set `Min Freq === Max Freq` (e.g. `440 Hz` in A) for a pitched drone.
- **Bitcrusher** (`HD2_DistBitcrusherMono` / `HD2_DistBitcrusherStereo`): Digital lo-fi reducer (`Gain` dB drive, `Bit Depth` `8–12` bit vintage sampler grit, `Sample Rate` `100 Hz..48 kHz` aliasing ceiling, `Low Cut` `<=500 Hz`, `High Cut` `>=500 Hz`, `Mix`, plus built-in Hard Gate `Open`/`Close`/`Hold Time`/`Decay`).
- **Obsidian 7000 & Bass Drives** (`HD2_DistObsidian7000Mono` / `HD2_DistObsidian7000Stereo`, `HD2_DistZeroAmpBassDIMono` / `HD2_DistZeroAmpBassDIStereo`, `HD2_DistAmpegScramblerODMono` / `HD2_DistAmpegScramblerODStereo`): `Obsidian 7000`'s 4-band EQ (`Bass`, `Lo Mid` `250/500/1000 Hz`, `Hi Mid` `750/1500/3000 Hz`, `Treble`) and `Grunt`/`Attack` (`Cut`/`Flat`/`Boost`) sit **pre-distortion**, shaping which bands saturate. **Critical coupling**: `Blend` does nothing when `Distortion` is `Off`—always set **`Distortion: true`** when dialing `Drive` or `Blend`. `ZeroAmp Bass DI` and `Ampeg Scrambler` blend clean bass low-end with tube-style grit via `Blend`.
- **Clawthorn Drive & Sub Oct Fuzz** (`HD2_DistClawthornDriveMono` / `HD2_DistClawthornDriveStereo`, `HD2_DM4SubOctFuzz`): `Clawthorn Drive` runs Overdrive (`Low Boost` affects OD only) in parallel with Fuzz—always enable **`Fuzz: true`** when dialing `FuzzGain`/`FuzzLevel` or cleaner octave-up `FuzzOct`. For `Sub Oct Fuzz`, place a Low/High Cut EQ upstream for stable tracking, or feed one `-1` oct block into a parallel second `Sub Oct Fuzz` for `-2` octave (`÷4`) sub-bass walls.

## 9. Unity Gain-Staging & Clean Sounds from "Dirty" Amps Recipe
<!-- triggers: gain staging, gain-staging, unity gain, level presets, clean from dirty amp, clean sound with dirty amp, edge of breakup clean, roll back drive, chvol makeup -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Unity Gain-Staging & 4-Class Amp `Master` vs. `ChVol`/`Level` Rules**: Keep signal levels consistent across the chain so hot boosts/EQs do not clip downstream blocks or the DAW host output (keep cumulative signed-dB trims within `-12..+4 dB`). Use an amp's `ChVol` (HX) or `Level` (Agoura) as a pure, uncolored loudness control, keep `P35_AppDSPJoin` master `Level: 0 dB` when `A Level`/`B Level` set the branch mix, and raise `Headroom` (`+6..+12 dB`) on BBD/tape delays if hot post-amp peaks saturate repeats.
  - *Vintage Power-Tube & Boutique Crunch Amps* (`Plexi`, `Brit SL100`, `Matchstick 30`, `Prosecutor`, `JTM45`, `Tweed`, `AC30`): High `Master` (`0.65–0.85`) drives authentic power-tube saturation and compression.
  - *Preamp-Driven Modern High-Gain Heads* (`EVPanama`, `Revv`, `Rectifire`, `Ubersonic`, `OmegaGrano`): Keep `Master` controlled (`0.35–0.55`) to prevent flubby power-tube sag while letting preamp stages supply tight gain (exception: on `Omega Granophyre`, pairing low `Volume <= 0.45` with higher `Master` deliberately unlocks chunky low end).
  - *Cascaded Boutique 100W (`HD2_AmpGSG100`)*: Keep `Master` moderate (`0.35–0.50`) so the 100W power stage never turns harsh; treat `FETBoost` (+7–9 dB), `Drive`, `PAB` (bypasses Bass/Mid/Treble), and `ODSwitch`/`ODDrive` as 4 cascaded internal gain stages and avoid stacking hot external drives on top of all 4 simultaneously.
  - *Multi-Channel Agoura Amps (`Channel`)*: Match gate, boost, and `Master` staging to the active `Channel` (e.g., `Normal`/`Clean` vs. `Overdrive`/`Lead`/`Red`).
  - *Multi-Drive Pedal Stacking*: When running 2+ active distortion/overdrive blocks before an amp, stage the upstream pedal as a clean tightener boost (`Gain/Drive <= 0.25`, `Level >= 0.75`) unless wall-of-fuzz/doom saturation is explicitly requested.
- **Coaxing Rich Cleans from Crunch/"Dirty" Amps**: Instead of defaulting only to sterile clean amps, pull `Drive` way down (`0.08–0.28`) on responsive crunch models (`Soup Pro`, `Tweed`, `US Deluxe`/`Double`/`Princess`, `Essex A15`/`A30`, `Brit Plexi`/`J45`/`2203`, non-Rectifire `Cali`, `Solo Lead Crunch`—avoid ultra-high-gain `German Mahadeva`), raise `ChVol` (`0.68–0.88`) to restore full unity loudness without preamp fizz, and set `Master` (`0.50–0.75`) for warm power-tube compression and dynamic touch sensitivity.

## 10. Taming Octave Fuzz (`Tycoctavia`) Pre-Filter Recipe
<!-- triggers: tycoctavia, octavia, tyco tamer, tame octave fuzz, taming the tycoctavia, octave fuzz fizzy, hendrix octave fuzz -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Why Octave Fuzz Gets Fizzy**: Classic octave-up rectifiers (`HD2_DistTycoctaviaFuzzMono` / `HD2_DistTycoctaviaFuzzStereo`) multiply overtones and string zing into harsh intermodulation artifacts unless fed a fundamental-focused signal (neck pickup, above the 12th fret, single-note leads).
- **2-Block Pre-Filter Conditioning Chain**:
  1. Insert a mono Low/High Cut or Simple EQ **immediately before** `HD2_DistTycoctaviaFuzzMono` rolling off highs (`HighCut: 1400–2200 Hz`) and sub-lows (`LowCut: 120–160 Hz`) so the rectifier locks cleanly onto the note fundamental.
  2. Dial `HD2_DistTycoctaviaFuzzMono` (`Fuzz: 0.60–0.75`, `Level: 0.65`) into your amp/cab, and optionally place a gentle post-fuzz `Simple EQ` (`High Gain: +2..+4 dB`) downstream if you want top-end air restored after octave generation.

## 11. Studio & Stompbox Compressors (`Deluxe Comp`, `Red Squeeze`, `Kinky Comp`, `Rochester`, `LA Studio`, `3-Band Comp`)
<!-- triggers: deluxe comp, red squeeze, dyna comp, dynacomp, kinky comp, sp compressor, rochester comp, la studio comp, la-2a, la2a, 3-band comp, multiband comp, targeting eq, targeting equalizer, parallel compression -->
<!-- scope: all -->
<!-- kind: block -->
- **Signal-Chain Placement Rules**:
  - Place compressors **early** before distortion/amps (placing a sustainer after noisy drives/amps lifts the noise floor—use `LA Studio Comp` in `Limit` mode instead when clamping peaks downstream).
  - Keep pre-distortion compression moderate (`2:1..4:1`); heavy pre-drive squash + high-gain amp clipping flattens pick focus.
  - Insert `LA Studio Comp` *before* touchy envelope filters (`Autofilter`, `Mutant Filter`) to stabilize filter tracking, or *after* resonant filters/flangers to tame resonant spikes.
- **Model-Specific Parameter Couplings**:
  - **Deluxe Comp** (`HX2_CompressorDeluxeCompMono` / `HX2_CompressorDeluxeCompStereo`): Studio VCA compressor (`Ratio` `2:1..4:1` natural studio glue, `6:1..8:1` firm squeeze, `10:1..20:1` sustainer; `Threshold` `-38..-18 dB`; `Attack` `0.020–0.035 s` to let pick transients punch through; `Release` `0.15–0.25 s`; `Knee` `0..6 dB`; `Mix` `< 1.0` for parallel dynamics; `Level` `+3..+10 dB` makeup).
  - **Red Squeeze, Kinky Comp & Rochester Comp** (`HX2_CompressorRedSqueezeMono` / `HX2_CompressorRedSqueezeStereo`, `HX2_CompressorKinkyCompMono` / `HX2_CompressorKinkyCompStereo`, `HX2_CompressorRochesterCompMono` / `HX2_CompressorRochesterCompStereo`): `Red Squeeze` has an aggressive stompbox attack and naturally drops output below unity—set **`Mix: 0.50`** for fat parallel punch without over-squashing and boost `Level` (`+4..+6 dB`). `Kinky Comp` offers smoother stompbox sustain (`Sensitivity`, `Mix`, `Attack`, `Release`). `Rochester Comp` combines clean compression + limiting for nuanced/modulated cleans.
  - **LA Studio Comp** (`HX2_CompressorLAStudioCompMono` / `HX2_CompressorLAStudioCompStereo`): Teletronix LA-2A optical leveler (`PeakReduction` `0.35–0.60`, `Gain` `0.45–0.60` for unity while keeping `Level: 0 dB`, `Mix` `0.60–1.0`). `Emphasis` (`0.0–1.0`) compresses highs more than lows to add air and prevent low-end pumping (`0.0` = flat). `Type`: `Compress` (gentle opto bloom) vs `Limit` (~`100:1` ceiling for slap-bass transients, end-of-chain peak protection, or preventing note-onset pops before a sustainer). *Tube Saturation Trick*: set `PeakReduction: 0.0` and push `Gain` high (pulling `Level` down to unity) for warm tube harmonics with zero gain reduction.
  - **3-Band Comp** (`HX2_Compressor3BandCompMono` / `HX2_Compressor3BandCompStereo`): Splits audio at `LoXFreq` (`300–400 Hz`) and `HiXFreq` (`3000–4000 Hz`) into independent `Lo`/`Mid`/`Hi` thresholds and makeup gains. *Humbucker Spank*: moderate `Lo` compression with restrained `LoGain`, firm `Mid` compression + boosted `MidGain`, and `HiThresh: 0 dB` (no high compression) + boosted `HiGain`. *Targeting EQ Mode*: set `LoThresh: 0`, `MidThresh: 0`, and `HiThresh: 0` to defeat compression and use `LoGain`/`MidGain`/`HiGain` as a variable-crossover 3-band graphic EQ.

## 12. Noise Gates & Volume Envelope Swells (`Input Gate`, `Noise Gate`, `Hard Gate`, `Horizon Gate`, `Autoswell`)
<!-- triggers: noise gate, hard gate, input gate, horizon gate, decimator, hiss filter, gate chatter, autoswell, auto swell, slow gear, volume swell -->
<!-- scope: all -->
<!-- kind: block -->
- **Input Gate (Flow Input Parameters)**: Use `inputParams: { "noiseGate": true, "threshold": -48, "decay": 0.15 }` on `C63_InputHost` for zero-block pickup hum/hiss cleanup; lengthen `decay` (`0.15–0.35 s`) if decaying strings chatter across the threshold.
- **Noise Gate vs. Hard Gate** (`HX2_GateNoiseGateMono` / `HX2_GateNoiseGateStereo`, `HX2_GateHardGateMono` / `HX2_GateHardGateStereo`):
  - `Noise Gate` is a smooth downward expander (fades gradually into silence; high `Threshold` isolates loud pick transients for parallel brightening).
  - `Hard Gate` uses dual hysteresis thresholds (`OpenThreshold` set just above noise floor; `CloseThreshold <= OpenThreshold`, enforced deterministically on `Hard Gate` and `Bitcrusher` gates to prevent inverted-hysteresis chatter) plus **`HoldTime`** (`0.050–0.100 s`—essential to stop chattering on decaying guitar notes or cycle-buzzing on low bass strings) and `Decay` (`0.100–0.200 s`). Raising both thresholds creates hyper-percussive djent/funk stabs.
- **Horizon Gate** (`HX2_GateHorizonGateMono` / `HX2_GateHorizonGateStereo`): Dynamic high-frequency hiss filter (`Mode`: `Guitar`/`Bass`, `Sensitivity` `0.35–0.60`, `GateRange`: `Authentic` `-30 dB` vs `Extended` `-90 dB`). Ideal early in high-gain chains, *after* a hissy amp to silence idle amp hiss without chopping sustain, or *before* `3 OSC Synth` (`Extended` + `Sensitivity: 0.40–0.50`) to clean up pitch-tracking note tails.
- **Autoswell** (`HX2_CompressorAutoSwellMono` / `HX2_CompressorAutoSwellStereo`): Bowed attack-delay volume envelope (`Taper`: **`Logarithmic`** for natural ear-curve swells vs `Linear`). Set `Threshold` as high as softly played notes still exceed (notes must mute below `Threshold` + `RelOffset` to reset the envelope), `Attack` (`0.35–0.80 s`), and **short `Decay` (`0.015–0.050 s`)** so consecutive muted notes reset fast.

## 13. Equalizers (`Simple`, `Low/High Cut`, `Low/High Shelf`, `Parametric`, `Tilt`, `Cali Q`, `10-Band Graphic`)
<!-- triggers: simple eq, low and high cut, low/high shelf, shelf eq, parametric eq, tilt eq, cali q, cali q graphic, mesa eq, v-curve eq, 10-band graphic, 10 band eq, graphic eq -->
<!-- scope: all -->
<!-- kind: block -->
- **Pre-Distortion vs. Post-Amp EQ Physics**: EQ **before** distortion/amps acts as a frequency-selective drive control (boosted bands saturate earlier; cutting lows `<120 Hz` prevents flubby bloat and rolling off highs `>4 kHz` yields creamier lead overdrive). EQ **after** Amp/Cab reshapes final mix timbre and cabinet resonance.
- **Choosing the Right Stadium EQ Model**:
  - **Simple EQ & Low/High Cut** (`SimpleEQ`, `LowCutHighCut`): `Simple EQ` pairs low/high shelves with a musical mid bell (`MidFreq` + `MidGain`). `Low and High Cut` provides steep `18 dB/oct` roll-offs (`LowCut` up to `1000 Hz`, `HighCut` down to `1000 Hz`).
  - **Low/High Shelf & Parametric EQ** (`LowHighShelf`, `HX2_EQParametricMono` / `HX2_EQParametricStereo`): `Low/High Shelf` overlaps gentle shelves (`LowFreq` `20–2000 Hz`, `HighFreq` `400–15000 Hz`). `Parametric EQ` adds 3 surgical bands (`Low`/`Mid`/`High` `Freq`, `Q`, `Gain`) + `LowCut`/`HighCut` for notch-filtering harsh cab fizz (`4–8 kHz`) or boosting vocal lead presence (`1.2–2.2 kHz`).
  - **Tilt EQ** (`HD2_EQSimpleTiltMono` / `HD2_EQSimpleTiltStereo`): Pivots the entire spectrum around `CenterFreq` (`800–1500 Hz`). Tilt **`Dark`** to thicken thin single-coils toward a humbucker voice; tilt **`Bright`** to give dark humbuckers single-coil air and snap.
  - **Cali Q Graphic & 10-Band Graphic** (`HD2_CaliQMono` / `HD2_CaliQStereo`, `HD2_EQGraphic10BandMono` / `HD2_EQGraphic10BandStereo`): `Cali Q` (`80`, `240`, `750`, `2200`, `6600 Hz`) delivers the classic Mesa Mark post-amp metal V-scoop (`80 Hz: +3.5 dB`, `240 Hz: -2 dB`, `750 Hz: -5.8 dB`, `2200 Hz: -2 dB`, `6600 Hz: +4.5 dB`) or reshapes cab character. `10-Band Graphic` (`31.25 Hz..16 kHz`) provides full-spectrum sculpting.

## 14. Acoustic Sim (`L6SPB_AcousGtrSimStereo` / `L6SPB_AcousGtrSimMono`) — Direct Acoustic Voicing
<!-- triggers: acoustic sim, acousticsim, acoustic simulator, l6spb_acousgtrsimstereo, l6spb_acousgtrsimmono, boss ac-2, ac-2, dreadnought acoustic, jumbo acoustic, piezo acoustic -->
<!-- scope: all -->
<!-- kind: block -->
- **Model Identity & Direct Routing Rule**: `Acoustic Sim` (`Line 6 Original`, stereo `L6SPB_AcousGtrSimStereo` or mono `L6SPB_AcousGtrSimMono`) transforms clean electric guitar pickups (neck or middle single-coil works best) into a direct acoustic-electric voice. **CRITICAL**: For standalone acoustic tones, **OMIT or BYPASS electric guitar distortion, electric `Amp`, and electric guitar `Cab` blocks**—pair `Acoustic Sim` directly with transparent studio compression (`LA Studio Comp` or `Deluxe Comp` `2:1..3:1`), `Parametric EQ`, and subtle studio room/hall reverb unless the user explicitly asks to layer electric + acoustic in parallel.
- **Verified Parameters (`0.0–1.0` Raw Scales & `0..3` `Mode` Enum)**:
  - **`Mode`**: `0`=`"Standard"` (balanced dreadnought), `1`=`"Jumbo"` (bigger low-end body weight), `2`=`"Enhanced"` (accentuated pick attack to cut through dense mixes), `3`=`"Piezo"` (direct round-back piezo pickup attack compression).
  - **`Body`** (`0.0–1.0`, default `0.50`): Controls cabinet/body resonances below `2 kHz`; keep around `0.24–0.45` on humbuckers to prevent boominess or `0.45–0.60` on thin single-coils.
  - **`Top`** (`0.0–1.0`, default `0.50`): Applies a strong acoustic treble lift—keep lower (`0.0–0.40`) on bright single-coils to avoid brittle harshness or downstream clipping, or `0.50–0.72` on dark neck humbuckers.
  - **`Shimmer`** (`0.0–1.0`, default `0.20`): Adds `>2 kHz` sympathetic-string harmonic motion; keep subtle (`0.15–0.35`, up to `0.50` for strumming) so it never turns overly chorus-like. `Level` (`-60..+6 dB`, default `0 dB`).

## 15. Pre-Amp Lead Fix, Pickup Converters & Dynamic Brightener Recipes
<!-- triggers: pre-amp lead fix, preamp lead fix, dynamic brightener, dynamic brighten, humbucker to single coil, single coil to humbucker, pickup converter, 3 khz before compressor, even high fret sustain -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Pre-Amp Lead Fix (`10-Band Graphic` Before Amp/Drive)**: Condition single-note leads *before* the amp by cutting sub-mud (`31.25 Hz: -15 dB`, `62.5 Hz: -12 dB`, `125 Hz: -8..0 dB`), boosting core vocal-lead mids (`500 Hz: +5 dB`, `1 kHz: +7 dB`, `2 kHz: +6 dB`, plus `+4..+8 dB` at `250 Hz` when playing below the B string) so notes bloom into touch-sensitive saturation early, and pulling back `4 kHz` (`-3 dB`) and `8–16 kHz` (`-10..-12 dB`) to strip pick fizz.
- **Even High-Fret Solo Sustain (`EQ -> Compressor`)**: Place a `Parametric` or `Simple EQ` with a `+3..+5 dB` bell around `3 kHz` *immediately ahead* of `Deluxe Comp` or `LA Studio Comp` so upper-fret solo notes trigger smooth sustain and match lower-string loudness.
- **Humbucker <-> Single-Coil Pickup Voicing Converters (Chain Position 1)**:
  - *Humbucker -> Single-Coil*: Place `HD2_EQSimpleTiltMono` (`Bright` tilt around `CenterFreq: 1300 Hz`) or `Low/High Shelf` + `Parametric EQ` (`LowGain: -5 dB @ 220 Hz`, `+4..+6 dB` presence bell at `2.8–4.5 kHz`) at position 1 before any drives/amps.
  - *Single-Coil -> Humbucker*: Place `HD2_EQSimpleTiltMono` (`Dark` tilt around `CenterFreq: 1200 Hz`) or `Low/High Shelf` + `Parametric EQ` (`LowGain: +4 dB @ 250 Hz`, `+3 dB` warm mid push at `650 Hz`, `HighCut: 6500–8000 Hz`) at position 1.
- **Dynamic Brightener (Parallel Acoustic-Like Pick Sparkle on Clean Guitar)**: Use `P35_AppDSPSplitY` -> **Path A**: dry clean guitar/amp; **Path B**: `Noise Gate` (high `Threshold` `-18..-6 dB` so *only* hard pick attacks open the gate, `Decay: 0.08–0.18 s`) -> `10-Band` or `Shelf EQ` (cut lows `<250 Hz`, boost `4–12 kHz` `+6..+10 dB`, trim `Level` for subtlety) -> `P35_AppDSPJoin`, making loud strums dynamically brighter while soft notes stay warm.

## 16. Tremolos, Autopan, Phasers & Flangers (`Optical`, `60s Bias`, `Harmonic`, `Bleat Chop`, `Ubiquitous Vibe`, `Deluxe Phaser`, `Courtesan`, `Dynamix`)
<!-- triggers: optical trem, 60s bias trem, bias trem, tremolo/autopan, autopan, harmonic tremolo, pattern tremolo, bleat chop, ubiquitous vibe, uni-vibe, univibe, lamp bias, script mod phase, phase 90, pebble phaser, small stone, deluxe phaser, gray flanger, harmonic flanger, courtesan flange, electric mistress, freeze lfo, dynamix flanger -->
<!-- scope: all -->
<!-- kind: block -->
- **Tremolo Family Voicings**:
  - **Optical vs. 60s Bias Trem** (`HD2_TremoloOpticalTremMono` / `HD2_TremoloOpticalTremStereo`, `HD2_Tremolo60sBiasTremMono` / `HD2_Tremolo60sBiasTremStereo`): `Optical Trem` ramps up slowly and drops quickly for a choppy vintage opto throb; `60s Bias Trem` modulates tube bias symmetrically for smooth sinusoidal swell (and includes `Mode: Vibrato`). Remember to set `TempoSync1: false` when passing manual float `Speed`, or `TempoSync1: true` + `SyncSelect1` (`8`=1/8D, `9`=1/8, `12`=1/16) for rhythmic lock.
  - **Tremolo/Autopan & Harmonic Tremolo** (`HD2_TremoloTremoloStereo`, `HD2_TremoloHarmonicMono` / `HD2_TremoloHarmonicStereo`): `Tremolo/Autopan` offers 7 LFO waveforms (`Saw Up` = backwards-tape swell, `Saw Down` = percussive `1/8` stabs, `Square` = kill-switch chop, `Inverse Sine` [keep `Intensity <= 0.99`], `Triangle`, `Sine`, `Random`) + `DutyCycle`; stereo acts as an autopanner on mono inputs. `Harmonic Tremolo` modulates lows (`< BassFreq`) and highs (`> TrebFreq`) 180° out of phase—spread `BassFreq: 250 Hz` and `TrebFreq: 1000 Hz` to carve a `500 Hz` mid notch, or overlap `BassFreq > TrebFreq` for a mid push.
  - **Pattern Tremolo & Bleat Chop Trem** (`HD2_MM4PatternTrem`, `HD2_TremoloPatternMono` / `HD2_TremoloPatternStereo`): 4-step rhythmic slicers (`Step1..4` = `1..16` slices per beat, `Mute`, or `Full`). `Bleat Chop` adds selectable `WaveShape`, `Depth`, and stereo `Spread` (offsets Right channel ahead by one `Note Sync` step).
- **Uni-Vibe & Phasers**:
  - **Ubiquitous Vibe** (`HD2_PhaserUbiquitousVibeMono` / `HD2_PhaserUbiquitousVibeStereo`): `Mode` selects `Chorus` (`Mix: 0.50`) vs `Vibrato` (`Mix: 1.0`, auto-coupled when `Mode: Vibrato` is chosen). **`LampBias` is critical**: high values (`0.70–0.85`) create an abrupt on/off throb, whereas low **`LampBias: 0.10–0.20`** yields a smooth, liquid Hendrix/Trower sweep (add `+1..+2 dB` `Level` makeup at low bias).
  - **Script Mod Phase, Pebble Phaser & Deluxe Phaser** (`HD2_PhaserScriptModPhaseMono` / `HD2_PhaserScriptModPhaseStereo`, `HD2_PhaserPebblePhaserMono` / `HD2_PhaserPebblePhaserStereo`, `HD2_PhaserDeluxePhaserMono` / `HD2_PhaserDeluxePhaserStereo`): `Script Mod Phase` peaks in intensity at `Mix: 0.50` (higher leans toward vibrato). `Pebble Phaser` toggles mild vs resonant `Color`. `Deluxe Phaser` separates high-sweep ceiling (`Depth`—too high thins out) from low-sweep floor (`Offset`—too low gets tubby), bipolar `Feedback` (negative = warmer/fuller, positive = sharper/thinner), and `Stages` (`4..12`).
- **Flangers & Static Comb Filters**:
  - **Gray, Harmonic & Courtesan Flangers** (`HD2_FlangerGrayFlangerMono` / `HD2_FlangerGrayFlangerStereo`, `HD2_FlangerHarmonicFlangerMono` / `HD2_FlangerHarmonicFlangerStereo`, `HD2_FlangerCourtesanFlangeMono` / `HD2_FlangerCourtesanFlangeStereo`): On `Gray` and `Harmonic Flanger`, `Manual` sets base delay midpoint (higher = shorter delay; disabled when `Width = 1.0`). `Harmonic Flanger` `Enhance` self-oscillates at `1.0` (`Harmonic`: `Even` = hollow, `Odd` = sharp). On `Courtesan Flange`, setting **`FreezeLFO: true` (`On`)** disconnects `Rate` to freeze a static resonant comb filter tuned by `Range` + `Color`.
  - **Dynamix Flanger** (`HD2_FlangerDynamixFlangerMono` / `HD2_FlangerDynamixFlangerStereo`): Offers `LFO`, `Envelope` (`CVDynamics`, `EnvInput`, `CVTracking` `Normal`/`Invert`, `CVDecay`), and `Manual` control (`MaxDelay` up to `100 ms`). **Two critical quirks**: (1) never leave `Phasing: 0` when `Mix: 1.0` (outputs total silence; use negative `Phasing` for resonant in-phase or positive for hollow out-of-phase), and (2) in Envelope mode, `EnvLag: 0.0` acts like `100 ms` on re-trigger from silence—use `0.1 ms` (`0.0001 s`) for instant response.

## 17. Choruses, BBD Vibrato & Trinity L/C/R Chorus (`Chorus`, `70s Chorus`, `PlastiChorus`, `Bubble Vibrato`, `Trinity Chorus`)
<!-- triggers: 70s chorus, ce-1, boss ce, plastichorus, arion chorus, bubble vibrato, vb-2, trinity chorus, tri-stereo, tristereo, dytronics, lfo manual, lfo preset, chorus vibrato mode, bbd headroom -->
<!-- scope: all -->
<!-- kind: block -->
- **BBD Headroom & ADT Predelay Physics**:
  - On BBD/analog modulations (`70s Chorus`, `PlastiChorus`, `Bubble Vibrato`, `Gray`/`Harmonic`/`Courtesan Flanger`, `Rotary`), `Headroom: 0 dB` keeps authentic analog saturation, negative values (`-6..-12 dB`) add warm BBD compression, and positive values (`+6..+12 dB`) prevent hot post-amp signals from distorting.
  - On standard **Chorus** (`HD2_Chorus4VoiceStereo` / `HD2_Chorus70sChorusMono`), raising `Predelay` (`0.65–0.85`) with slow `Speed` (`0.0–0.20`) and `Sine`/`Triangle` wave transforms chorus into convincing **ADT (Automatic Double-Tracking)**.
- **CRITICAL Chorus vs. Vibrato Mono-Compatibility Coupling (`70s Chorus` & `PlastiChorus`)**:
  - Applies to `HD2_Chorus70sChorusMono` / `HD2_Chorus70sChorusStereo` (`Stereo`: `True` vs `Classic` dry-L/wet-R) and `HD2_ChorusPlastiChorusMono` / `HD2_ChorusPlastiChorusStereo`:
  - **Chorus Mode**: Set **`Mix: 0.50`** and stereo **`Spread: 1.0`** (`10.0` UI) for maximum width that still collapses cleanly to mono.
  - **Vibrato Mode**: MUST set **`Mix: 1.0` (`100%`)** AND stereo **`Spread: 0.0`**—leaving `Spread > 0` in stereo Vibrato causes severe phase cancellation when summed to mono!
- **Bubble Vibrato** (`HD2_VibratoBubbleVibratoMono` / `HD2_VibratoBubbleVibratoStereo`): Pure pitch vibrato (`Mix: 1.0`, warm `>400 Hz` BBD roll-off) featuring **`Rise`** (`Rise Time`), which smoothly fades vibrato depth in on engagement and fades it out on return/bypass.
- **Trinity Chorus** (`HD2_ChorusTrinityChorusStereo`, stereo L/C/R 3-BBD rack chorus):
  - **CRITICAL LFO Rate Coupling**: When `Preset` (`LFO Preset`) is `On` and `Manual` (`LFO Manual`) is `Off`, **`Rate`, `Depth`, and `Note Sync` are completely disconnected** (runs fixed factory L/C/R speeds). Whenever dialing a custom `Rate` or `TempoSync1`, you **MUST enable `Manual`: `true` (`On`)**! (Leaving both `Preset` and `Manual` `Off` freezes all 3 LFOs.)
  - `Left`/`Center`/`Right` set per-channel depth, `LeftBoost`/`CenterBoost`/`RightBoost` add subtle feedback prominence, and `Mix` can run higher (`0.50–0.80`) than standard chorus because three independent BBD delay lines modulate against one another (`Mode`: `Stereo` vs `Mono` sum).

## 18. Rotary Speakers, Tape Reel, ADT Doublers & Ring Modulators (`Rotary`, `Retro Reel`, `Double Take`, `Poly Detune`, `Ring Mod`)
<!-- triggers: vibe rotary, vibratone, 122 rotary, 145 rotary, leslie, retro reel, tape saturation, head bump, tape speed, double take, adt, automatic double tracking, poly detune, ring modulator, am ring mod, pitch ring mod -->
<!-- scope: all -->
<!-- kind: block -->
- **Vibe Rotary, 122 Rotary & 145 Rotary** (`HD2_RotaryVibeRotaryStereo`, `HD2_Rotary122RotaryStereo`, `HD2_Rotary145RotaryStereo`, stereo-only):
  - **`Speed` is a `Slow`/`Fast` switch** (`false`/`0`=`Slow`, `true`/`1`=`Fast`), NOT a continuous Hz knob—set actual rotor speeds via `SlowSpeed` and `FastSpeed` (disable `TempoSync1`/`TempoSync2` when setting manual float speeds) and set `RampTime: Slow` (`0`) for authentic mechanical rotor inertia.
  - `122 Rotary` models a large, warm full-bodied cabinet; `145 Rotary` is tighter and more mid-focused; `Vibe Rotary` models a Fender Vibratone single-10" cab (keep `Drive: 0` and `Blend` [`Speaker Blend`] centered/`Equal` for authentic Vibratone, or tilt `Blend` toward `Horn` on `122`/`145` to cut low-mid mud in dense mixes).
- **Retro Reel** (`HD2_RetroReelMono` / `HD2_RetroReelStereo`): Studio master-tape processor. Keep `WowFluttr: 0.0` (or `0.08–0.20` for subtle vintage drift), dial `Saturation` (`0.25–0.45`) for punchy 2nd/3rd-order tape harmonics, and choose `TapeSpeed` by low-end physics: `7.5 ips` = darkest vintage lo-fi, **`15 ips` = `50 Hz` "head bump" low-end punch**, `30 ips` = `100 Hz` bump + widest hi-fi treble. Higher `Texture` darkens NAB saturation into a woolier vintage voice.
- **Double Take & Poly Detune** (`HD2_DelayDoubleDoubleMono` / `HD2_DelayDoubleDoubleStereo`, `L6SPB_PolyChorus`):
  - `Double Take` creates human-like ADT overdubs (`Doubles`: `1` = dry Left / 1 overdub Right; **`2` = centered dry + Left/Right triple-tracking**; `3..4` = 4–5 voice ensemble; `Slop` `0.40–0.60` + dynamic `Sensitivity` `0.55–0.75`; `DryLevel: 0 dB`, `WetLevel: -2..0 dB`). Excels in stereo after Amp+Cab on single-note solos.
  - `Poly Detune` (mono-only) delivers clear, non-cycling polyphonic chorus shimmer (`Detune` `-15..+15` cents, `Blend`, `LowCut: 100 Hz`) that never warbles and collapses 100% phase-clean in mono.
- **AM Ring Mod & Pitch Ring Mod** (`HD2_RingModulatorAMRingModMono` / `HD2_RingModulatorAMRingModStereo`, `HD2_RingModulatorPitchRingModStereo`):
  - *Musical Key-Matched Ring Mod*: On `AM Ring Mod`, tune both `Frequency` and `AMFreq` to the song's root key pitch (e.g., `440 Hz` in A, `329.6 Hz` in E) with moderate `Mix` (`0.25–0.65`) for playable harmonic growl on power chords and stabs.
  - On `Pitch Ring Mod` (stereo-only, mono-safe), start with `FMAmount: 0` while tuning `Shape`, `DutyCycle`, `Octave`, and `Pitch`, then raise `FMAmount` for percussive palm-muted synth metallic textures.

## 19. Dual Synced Tremolo, Split/Phase Rotary (`Wild Lezlies`) & Double-Take Through-Zero Flanger Recipes
<!-- triggers: dual tremolo, series tremolo, wild lezlies, dual rotary, horn woofer rotary, through-zero double take, double take flanger -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Dual Synced Tremolo (Rhythmic Pulsed Envelope)**: Place two `Tremolo/Autopan` blocks **in series** post-cab, both with `TempoSync1: true`—set Tremolo 1 to a fast subdivision (`SyncSelect1: 12` = `1/16`, `WaveShape: Square` or `Sine`) and Tremolo 2 to a slower envelope (`SyncSelect1: 9` = `1/8` or `4` = `1/2`, `WaveShape: Saw Down`), producing rhythmic bursts of 16th-note pulses shaped by a percussive decay envelope.
- **Wild Lezlies & Horn/Woofer Parallel Rotary Split**:
  - *Wild Lezlies (Phase-Inverted 3D Swirl)*: `P35_AppDSPSplitY` -> **Path A**: `HD2_Rotary122RotaryStereo` (`SlowSpeed: 0.0`, `Mix: 1.0`) & **Path B**: `HD2_Rotary122RotaryStereo` (`SlowSpeed: 0.70`, `Mix: 0.50` or `1.0` for maximum psycho-acoustic toss) -> `P35_AppDSPJoin` with **`B Polarity: true` (`Inverted`)** and centered `A Pan: 0.5`, `B Pan: 0.5`.
  - *Horn/Woofer Stereo Spread*: Run two parallel `HD2_Rotary122RotaryStereo` blocks (`Speed: Slow`, `Mix: 1.0`), setting Path A `Blend` (`Speaker Blend`) to Horn-only and Path B `Blend` to Woofer-only, panned slightly opposite (`A Pan: 0.25`, `B Pan: 0.75`) at `P35_AppDSPJoin`.
- **Double Take Through-Zero Flanger**: Place `HD2_DelayDoubleDoubleStereo` after Amp+Cab with `Doubles: 2`, `DryLevel: -60 dB` (kill dry), `WetLevel: 0 dB`, `Slop: 0.70`, and `Sensitivity: 0.70`, followed immediately by a stereo `Stereo Width` utility block set to `Width: 0.0` (mono sum)—as the two human-slop voices drift ahead of and behind each other in time, summing them produces organic tape-style through-zero flanging on thick chords.

## 20. Crisscross, Dual, Multitap, Ping Pong & Ducked Delays (`CrissCross`, `Simple`, `Mod/Chorus`, `Dual`, `Ping Pong`, `Multitap 4/6`, `Sweep`, `Ducked`, `Reverse`)
<!-- triggers: crisscross, criss-cross, crossfeed, cross-feed, hd2_delaycrisscrossstereo, hd2_delaycrisscrossmono, simple delay, mod/chorus echo, dual delay, ping pong, multitap 4, multitap 6, sweep echo, ducked delay, dynamic delay, reverse delay, backwards delay -->
<!-- scope: all -->
<!-- kind: block -->
- **CrissCross Dual Cross-Fed Stereo Delay** (`HD2_DelayCrissCrossMono` / `HD2_DelayCrissCrossStereo`):
  - Two independent delay lines (`TimeA`/`TimeB` `0..2.0 s`, or `TempoSync1`/`TempoSync2: true` + `SyncSelect1`/`SyncSelect2` [`6`=1/4, `7`=1/4T, `8`=1/8D, `9`=1/8], `FeedbackA`/`FeedbackB`, `PanA`/`PanB` `0.0..1.0` where moderate `0.15`/`0.85` blends naturally and `0.0`/`1.0` spans hard L/R).
  - **`Crossfeed`** (`0.0..1.0`): `0.0` keeps A and B strictly independent; raising `Crossfeed` (`0.35..1.0`) cross-feeds line A into line B and vice versa so polyrhythmic repeats weave across the stereo image.
  - **Repeat-Only Lo-Fi & Modulation**: `BitDepth` (`0..7` = `6..24 bit`, default `7`/`24-bit` pristine) and `SampleRate` (`0..7` up to `48 kHz`) degrade **only the delayed repeats** without touching dry guitar fidelity. Includes `ModRate`, `ModDepth`, `Shape` (`2`=`Sine`, `3`=`Triangle`), `Phase` (`0`=`0°`, `1`=`90°`, `2`=`180°` wide stereo modulation), `Headroom` (`0..12 dB`), `LowCut` (`80–140 Hz`), `HighCut` (`4500–8000 Hz`), and `harness.params.Trails: true`.
- **Single-Time Stereo `Scale` Physics & Dual/Ping-Pong Delays**:
  - On `Simple Delay`, `Mod/Chorus Echo`, `Ping Pong`, and `Sweep Echo` (`HD2_DelaySimpleDelayMono` / `HD2_DelaySimpleDelayStereo`, `HD2_DelayModChorusEchoMono` / `HD2_DelayModChorusEchoStereo`, `HD2_DelayPingPongStereo`, `HD2_DelayDualDelayStereo`), `Scale` (`0.0..1.0`) offsets the Right channel's *first* echo to `Time * Scale`, after which subsequent Right echoes repeat at intervals of master `Time` (`Scale: 0.75` = dotted-eighth offset against quarter-note; `0.66` = triplet; `0.50` = eighth). `Dual Delay` instead runs fully independent Left/Right delay times and mixes.
- **Multitap 4 & Multitap 6** (`HD2_DelayMultitap4Stereo`, `HD2_DelayMultitap6Stereo`): Scaled multi-tap groove delays (`Tap 1..4/6 Scale` & `Pan`). `Multitap 4` uniquely includes **`Diffusion`**: use **high `Diffusion` (`0.75–1.0`)** on percussive stabs (or `<40 ms` room sounds) to prevent "marbles bouncing on steel" chatter, and **low `Diffusion` (`0.0–0.30`)** on sustained solo leads so repeats stay clear without washing out notes.
- **Sweep Echo, Reverse Delay & Ducked Delay**:
  - `Sweep Echo` (`HD2_DelaySweepEchoMono` / `HD2_DelaySweepEchoStereo`): Delay + LFO-swept resonant filter (`Lowpass`/`Bandpass`/`Highpass`); setting `Rate: 0.0` freezes the filter peak, and `Time: 0, Feedback: 0, Mix: 1.0` turns it into a standalone LFO filter.
  - `Reverse Delay` (`HD2_DelayReverseDelayMono` / `HD2_DelayReverseDelayStereo`): Backwards-envelope repeats (`Spread` widens stereo only when Modulation Mode is `Chorus` or `Vibrato`).
  - **Ducked Delay CRITICAL `Threshold` Inversion** (`HD2_DelayDuckedDelayMono` / `HD2_DelayDuckedDelayStereo`): Unlike a dB noise gate, **`Threshold` acts as a sensitivity percentage**—**higher `Threshold` values trigger ducking/gating more easily on quieter playing**! In `Ducking` mode, repeats stay attenuated (`Ducking` %) while picking and bloom between phrases (keep `DynAttack` & `DynRelease` short for immediate gap fill); in `Gating` mode, tempo-synced echoes play *only* while you play and mute cleanly the instant you stop.

## 21. Tape, Analog BBD & Vintage Digital Delays (`Transistor Tape`, `Cosmos Echo`, `Bucket Brigade`, `Adriatic`, `Elephant Man`, `Vintage Digital/Swell`)
<!-- triggers: transistor tape, echoplex, ep-3, cosmos echo, space echo, re-201, bucket brigade, dm-2, adriatic delay, adriatic swell, bbd size, elephant man, memory man, vintage digital, vintage swell -->
<!-- scope: all -->
<!-- kind: block -->
- **Transistor Tape** (`HD2_DelayTransistorTapeMono` / `HD2_DelayTransistorTapeStereo`): Maestro EP-3 solid-state tape echo with built-in high/low tape head roll-off (no external cut knobs required) and organic `WowFlutter` (`0.15–0.35` adds thick non-chorus body; `Feedback: 1.0` self-oscillates around `700 Hz`).
- **Cosmos Echo** (`HD2_DelayCosmosEchoMono` / `HD2_DelayCosmosEchoStereo`, Roland RE-201 3-Head Tape Loop):
  - **Exact 3-Head Timing**: Master `Time` sets **Head 3**; **Head 2 = `2/3 * Time`**; **Head 1 = `1/3 * Time`** (e.g., at `Time: 0.600 s`, Mode `1-3` plays `200 ms + 600 ms`, Mode `2-3` plays `400 ms + 600 ms`).
  - **Early Self-Oscillation Warning**: `Cosmos Echo` enters runaway self-oscillation as low as **`Feedback: 0.50` (`50%`)**—keep `Feedback` at `0.22–0.42` for controlled musical repeats (enforced deterministically at <= 0.48 unless runaway self-oscillation is explicitly requested)!
  - `FBTone` shapes multi-repeat bandwidth aging (low narrows repeats around `400 Hz`; high preserves treble over long decays), `Ramp` sets capstan speed-slew inertia, `Splice: 0.0` removes tape-splice clicks, and `DryThru: true` keeps dry guitar parallel and full-bandwidth.
- **Bucket Brigade, Adriatic Delay/Swell & Elephant Man** (`HD2_DelayBucketBrigadeMono` / `HD2_DelayBucketBrigadeStereo`, `HD2_DelayAdriaticDelayMono` / `HD2_DelayAdriaticDelayStereo`, `HD2_DelaySwellAdriaticMono` / `HD2_DelaySwellAdriaticStereo`, `HD2_DelayElephantManMono` / `HD2_DelayElephantManStereo`):
  - `Bucket Brigade` models warm dark `>3 kHz` clock-filtered BBD repeats (`Noise` adds subtle analog grit).
  - `Adriatic Delay` adds `Rate`/`Depth`, stereo `Spread`, and **`BBDSize`** (`1028` = darkest lo-fi BBD clock roll-off up to `8192` = widest treble headroom). `Adriatic Swell` prepends an envelope swell (`Threshold` + `Attack`) so swelled chords cascade into warm BBD echoes.
  - `Elephant Man` (Deluxe Memory Man): `Mode` toggles `Chorus` vs `Vibrato` with **no `Off` switch**—set **`Depth: 0.0`** whenever unmodulated BBD repeats are desired, and raise `Headroom` (`+6..+12 dB`) if hot amps clip the BBD chip.
- **Vintage Digital & Vintage Swell** (`HD2_DelayVintageDigitalMonoV2` / `HD2_DelayVintageDigitalStereoV2`, `HD2_DelaySwellVintageDigitalMono` / `HD2_DelaySwellVintageDigitalStereo`): Configurable early-80s rack delay (`BitDepth` `6..24 bit`, `SampleRate` `8..48 kHz` treble ceiling, `Rate`/`Depth`). `Vintage Swell` combines `Autoswell` (`Threshold` negative enough for soft chords to exceed + `Attack` ramp) with digital repeats in a single block.

## 22. Pitch, Harmony, Sequenced Filter, Glitch & Euclidean Delays (`Pitch Echo`, `Harmony Delay`, `Multi Pass`, `Glitch`, `Euclidean`)
<!-- triggers: pitch echo, bell tree delay, harmony delay, multi pass, multipass, glitch delay, microcosm, euclidean delay, polyrhythm delay -->
<!-- scope: all -->
<!-- kind: block -->
- **Pitch Echo** (`HD2_DelayPitchMono` / `HD2_DelayPitchStereo`): Transposes each regenerating repeat by `Interval1` (`-24..+24` semitones) + `Cents1`:
  - *Bell-Tree Arpeggio*: `Interval1: +1`, `+5`, `+7`, or `+12` with `Feedback: 0.45–0.65` stacks ascending/descending harmonic staircases on stabs.
  - *1950s Capstan-Drift Slapback*: `Time: 0.135 s`, `Feedback: 0.0`, `Cents1: +7..+8`, `Mix: 0.30`.
  - *Subtle Animation Flanger*: `Time: 0.005 s` (`5 ms`), `Feedback: 0.0`, `Cents1: -6`, `Mix: 0.50`.
- **Harmony Delay** (`HD2_DelayHarmonyDelayStereo`): Generates root repeat + 2 diatonic scale-quantized echo voices (`Key`, `Scale` [Major, Minor, Major/Minor Pentatonic, Harmonic/Melodic Minor, Whole Tone, Diminished], `Voice 1/2 Shift`, `Voice 1/2 Scale` tap-time ratio, `Voice 1/2 Pan`). **Pro Tip**: Set **`RootLevel: 0.0`** so you hear your dry root note followed *only* by the two harmonized echo voices.
- **Multi Pass Delay** (`HD2_DelayMultiPassMono` / `HD2_DelayMultiPassStereo`): Sequences 6 fixed-interval filtered taps (`1/6..6/6` of `Time`: Lowpass Bass, `250 Hz`, `500 Hz`, `1 kHz`, `2 kHz`, Highpass) across `Patterns 1..8`. `Mode: Delay` repeats the rhythmic pattern cleanly; `Mode: Echo` cross-echoes inside the taps for shimmering filter washes.
- **Glitch Delay & Euclidean Delay** (`VIC_DelayGlitchMono` / `VIC_DelayGlitchStereo`, `EuclideanDelayMono_Victoria` / `EuclideanDelayStereo_Victoria`):
  - `Glitch Delay` slices repeats (`DelayDiv`) with randomized `SliceFeedback`, `Reverse` probability, `Interval1`/`Interval2` octave/pitch jumps (**CRITICAL**: `Interval1`/`Interval2` do nothing while `Pitch` probability is `0.0`—raise `Pitch` > `0` to activate pitch slices!), and `SeqDrift` + `Shuffle` (`SeqDrift: 0.0` locks a repeatable rhythmic glitch loop).
  - `Euclidean Delay` (mono-in, stereo-sweeping-out) distributes `Fill` active taps as evenly as possible across `Steps` (`1..16`, total loop = `Steps * StepTime`; `Fill >= Steps` behaves like a standard even delay) with `Rotate` beat-offset and `LowCut`/`HighCut`.

## 23. Delay-Based Stereo Widening, Virtual Room, Key Resonator & Vintage Slapback Recipes
<!-- triggers: mono to stereo delay, prime number delay, center-channel buildup, virtual room, multitap room, multi pass resonator, dobro resonator, 50s vintage echo, rockabilly slapback, sweet soundscape -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Prime-Number Mono-to-Stereo Widening (`Dual Delay` / `Simple Delay`)**: Place `HD2_DelayDualDelayStereo` at the end of a mono guitar or acoustic chain with short **prime-number** Left/Right times under `37 ms` (e.g., `LeftTime: 0.013 s` [`13 ms`], `RightTime: 0.031 s` [`31 ms`]), `Left/Right Mix: 0.32–0.40`, and `Feedback: 0.0–0.25` (or `HD2_DelaySimpleDelayStereo` at `Time: 0.031 s`, `Scale: 0.55`, `Mix: 0.35`). Prime offsets avoid metallic comb peaks, and `+6 dB` dry center-channel buildup keeps mono PA sums punchy and un-thinned.
- **Multitap Prime-Number Virtual Room**: Insert `HD2_DelayMultitap6Stereo` post-cab with master `Time: 0.031 s` (`31 ms`) and prime-ratio tap scales (`13/31=0.42`, `17/31=0.55`, `19/31=0.61`, `23/31=0.74`, `29/31=0.94`, `1.0`), keeping shorter taps louder/near-center (moves guitar closer) and longer taps wider L/R, low `Feedback` (`0.0–0.15`), `Mix: 0.22–0.32`, and `LowCut: 120 Hz` / `HighCut: 6500 Hz`—or use `Multitap 4` (`Time: 0.028 s`, `Diffusion: 0.85–1.0`) for realistic studio club/room air.
- **Multi Pass Key-Tuned Dobro / Resonator**: Run `HD2_DelayMultiPassStereo` in `Mode: Echo`, `Pattern: 2`, `Feedback: 0.65–0.82` (**never `>= 0.90`** to avoid self-oscillation), and `Mix: 0.45–0.65` with key-tuned short `Time`: `C4 = 0.018/0.041 s`, `D4 = 0.016/0.036 s`, `E4 = 0.014/0.032 s`, `G4 = 0.012/0.027 s`, `A4 = 0.010/0.024 s`.
- **50s Vintage Echo Amp & `Sweet Soundscape` Glitch Pad**:
  - *50s Sun Studios Echo Amp*: `Vintage/Tweed` Amp -> `Retro Reel` (`15 ips`, `Saturation: 0.35`, `WowFluttr: 0.12`) -> `135 ms` `Simple Delay` (or `Pitch Echo` `+7 cents`, `Feedback: 0`, `Mix: 0.30`) -> matched Cab -> light room reverb.
  - *Sweet Soundscape*: Volume/Autoswell -> `VIC_DelayGlitchStereo` (`Time: 1.5–2.0 s`, `DelayDiv: 4`, `SliceFeedback: 0.45`, `Interval1: 12`, `Interval2: -12`, `Pitch: 0.45`, `Reverse: 0.40`, `SeqDrift: 0.35`, `Mix: 0.45`) -> lush stereo ambient reverb.

## 24. Studio, Spring & Modulated Shimmer Reverbs (`Dynamic Hall`, `Hot Springs`, `Glitz`, `Ganymede`, `Searchlights`, `Plateaux`, `Double Tank`)
<!-- triggers: dynamic hall, vic_reverbrotatingstereo, vic_reverbrotatingmono, motion reverb, hot springs, drip reverb, surf spring, glitz, bloom reverb, ganymede, searchlights, plateaux, shimmer reverb, octave reverb, double tank -->
<!-- scope: all -->
<!-- kind: block -->
- **Dynamic Hall (`VIC_ReverbRotatingStereo` / `VIC_ReverbRotatingMono` — True Model ID)**:
  - Studio acoustic hall algorithm (use `VIC_ReverbRotatingStereo` post-dual-cab, NOT legacy `HD2_ReverbHall*`).
  - **Verified Raw `.hsp` Keys**: `Decay` (`0.1..45.1 s` — `2.2–3.8 s` balanced studio hall, `4.0–5.0 s` slow chord/solo swells), `Predelay` (`0.0..0.200 s` — `0.020–0.050 s` separates dry pick attack from dense wash), `RoomSize` (`0`=`"10 m"` faster dense early buildup, `1`=`"20 m"`, `2`=`"30 m"` wide blooming hall — never automate), `Diffusion` (`0.0..1.0` — lower `0.30–0.45` keeps sustained leads open; higher `0.70–0.90` smooths percussive transient chatter), `Damping` (`500..20000 Hz`, default `3720 Hz` — lower emulates soft absorptive halls), and **`Motion`** (`0.0..1.0` — keep moderate `0.25–0.50` for subtle animated reflections without obvious chorus wobble).
  - **Low-End Tail Sculpting**: `BassFreq` (UI `Low Freq`, `20..500 Hz`, default `100 Hz`) + `BassBoost` (UI `Low Gain`, `-15..+3 dB` — negative cuts `-3..-6 dB` force low frequencies to decay faster than highs so big halls never muddy the mix), paired with `LowCut` (`120–220 Hz`), `HighCut` (`6000–8500 Hz`), `Mix` (`0.30–0.42` serial, `1.0` W/D/W), `Level`, and `harness.params.Trails: true`.
- **Hot Springs** (`HD2_ReverbHxSpringMono` / `HD2_ReverbHxSpringStereo`): Authentic spring tank with near-instant attack (no slow buildup). `Dwell` sets drive into the springs (longer tail), `SpringCount` (`1..3` — `1` = raw vintage splash, `3` = smoother diffused reverb), and `Drip` accentuates metallic surf "sproing" transient teeth.
- **Glitz** (`HD2_ReverbGlitzMono` / `HD2_ReverbGlitzStereo`): Slow-blooming modulated cloud reverb (damping scales internally with `Decay`). `Delay` sets onset time before secondary modulation engages; `Rate` & `Depth` set LFO motion; **`Xover` + `ModMix` coupling**: frequencies above `Xover` receive extra modulation mixed in by `ModMix` (`ModMix: 0.0` = flat even decay; high `ModMix: 0.80–1.0` + high `Xover: 1.5–6.0 kHz` creates an airy, diaphanous high-frequency modulated halo while lows stay solid).
- **Ganymede, Searchlights, Plateaux & Double Tank**:
  - `Ganymede` (`HD2_ReverbGanymedeMono` / `HD2_ReverbGanymedeStereo`): Compact stompbox reverb (`Modulation` smooths periodic ring on long `Decay`; `Tone` tilts dark/damped vs bright).
  - `Searchlights` (`HD2_ReverbSearchlightsMono` / `HD2_ReverbSearchlightsStereo`): Special-effects ambient wash where high `Modulation` + `Intensity` + `Speed` sweep phaser-like movement across the tail.
  - `Plateaux` (`HD2_ReverbPlateauxMono` / `HD2_ReverbPlateauxStereo`): Dual-voice shimmer reverb recirculating pitch-shifted feedback (`Pitch1`/`Pitch2` semitones, e.g., `+12` and `+7` or `+24`; small `Cents1`/`Cents2` offsets `+-4..8` add lush chorusing while large offsets detune; `PitchMix` blends shimmer voices — `PitchMix: 0` + `Modulation: 0` acts as a pure reverb; shimmer blooms best at long `Decay`).
  - `Double Tank` (`HD2_ReverbDoubleTankMono` / `HD2_ReverbDoubleTankStereo`): Fast-attack studio tank where adding moderate `Rate` + `Modulation` transforms conservative damping into a super-smooth linear decay.

## 25. Envelope Filters, Pattern Sequencer & Wah Pedals (`Mutant`, `Mystery`, `Autofilter`, `Asheville Pattrn`, `Wah` Family)
<!-- triggers: mutant filter, mu-tron, mutron, mystery filter, autofilter, auto filter, envelope filter, auto wah, autowah, asheville pattrn, asheville pattern, murf, moog filter, uk wah 846, teardrop 310, chrome custom, vetta wah, throaty wah, colorful wah, conductor wah, cocked wah -->
<!-- scope: all -->
<!-- kind: block -->
- **Dynamics Conditioning Around Envelope Filters**: Place `LA Studio Comp` (`Limit`) or `Deluxe Comp` **immediately before** touchy envelope filters (`Mutant`, `Mystery`, `Autofilter`) so soft and hard picking sweep a predictable range, or place a limiter **after** high-resonance filters to tame sharp volume peaks. Keep `Mix < 1.0` (or run parallel) so filtering doesn't thin out low-end body.
- **Mutant Filter, Mystery Filter & Autofilter** (`HX2_FilterMutantFilterMono` / `HX2_FilterMutantFilterStereo`, `HX2_FilterMysterFilterMono` / `HX2_FilterMysterFilterStereo`, `HX2_FilterAutoFilterMono` / `HX2_FilterAutoFilterStereo`):
  - `Mutant Filter`: Mu-Tron III (`Mode`: `Low Pass`/`Band Pass`/`High Pass`, `Peak` resonance, `Range`: `Low` `200 Hz..2 kHz` vs `High` `350 Hz..5 kHz`). Very hot in `Drive: Up` mode—keep `Gain` low (`0.0–0.25`), attenuate input slightly, or switch `Drive: Down` for controlled funk quack.
  - `Mystery Filter`: Dips **downward** from starting `Frequency` on note attack then rises back (`Sensitivity` lower = requires harder pick hit; `Attack` + `Release` interact with pick force; `Resonance` sets peak sharpness).
  - `Autofilter`: Most adaptable envelope filter (`Mode`, `FilterGain`, `FilterQ`, `Sensitivity`, `Frequency` resting floor, `FreqDepth` sweep ceiling, `Direction` `Up`/`Down`, `Mix`). **CRITICAL Anti-Warble Rule**: Set **`Attack >= 0.099 s` (`99 ms`)** whenever fast pick transients cause warbling!
- **Asheville Pattrn** (`HD2_FilterAshevillePattrnMono` / `HD2_FilterAshevillePattrnStereo`, 8-band resonant filter array: `Level 1` Lowpass + `Levels 2..8` rising Bandpass filters + `Drive` harmonic boost):
  - *LFO Mode*: Set `Pattern: Off` (`0`) and sweep active filter bands via `LFO` (raising alternating bands `3, 5, 7` while zeroing `2, 4, 6` yields vocal phaser motion).
  - *Pattern Sequencer Mode*: Set `LFO: Off` (`0` — mutually exclusive with `Pattern`, enforced deterministically when dialing either mode), select one of the `20` `Pattern` sequences (e.g., `Stair`), lock `Rate` / `TempoSync1` (`1/8`), and shape step articulation with `Envelope` (low `0.15–0.30` = percussive pluck decay; high = soft attack swell) + `Direction`. **Dry-Mix Caveat**: The internal `Mix` dry signal *still carries `Drive` distortion*—place `Asheville Pattrn` on a parallel `Split Y` branch (`Mix: 1.0`) when clean un-driven dry bass/guitar must stay intact.
- **Wah Voicings & High-Gain Cocked-Wah Rules**:
  - *Fixed-Range Vintage Wahs*: `HD2_WahUKWah846Mono` (~`700 Hz..1.65 kHz`, ~1-octave vocal mid bark) and `Teardrop 310` (~`500 Hz..1.65 kHz`, ~1.5 octaves).
  - *Adjustable `FcLow` (`20..500 Hz`) / `FcHigh` (`500..5000 Hz`) Wahs*: `Chrome Custom` (narrow sharp Q at heel widening at toe), `HD2_WahVettaWahMono` (broader, smoother Q), `Fassel`, `Throaty`, `Colorful`, `Conductor`.
  - *Cocked Wah*: Place pre-amp (`*Mono`) at stationary `Pedal` (`0.35–0.55`), `Mix: 1.0` (or `0.60–0.85`). Before high-gain amps, reduce amp `Drive` slightly or choose `HD2_WahVettaWahMono` so the parked peak adds vocal cut without fizzy overload.

## 26. Split/Join Routing Physics, Volume/Gain & Stereo Imaging Utilities (`Split Y/AB/XOver/Dyn`, `Join`, `Volume`, `Stereo Width`, `Stereo Imager`)
<!-- triggers: split y, split a/b, crossover split, dynamic split, p35_appdspsplity, p35_appdspsplitab, p35_appdspsplitxover, p35_appdspsplitdyn, p35_appdspjoin, mixer block, volume pedal, gain block, stereo width, stereo imager, mono compatibility -->
<!-- scope: all -->
<!-- kind: block -->
- **4 Split Modes (`P35_AppDSPSplit*`)**:
  - `Split Y` (`P35_AppDSPSplitY`): Equal feed to Path A & B with stereo balance (`BalanceA`, `BalanceB`; **has NO `RouteTo` parameter**).
  - `Split A/B` (`P35_AppDSPSplitAB`): Variable `RouteTo` ratio (`0.0` = 100% Path A, `0.5` = Even 50/50, `1.0` = 100% Path B).
  - `Split Crossover` (`P35_AppDSPSplitXOver`): Splits at `Frequency` (`25 Hz..15 kHz`) with smooth crossover overlap. Default `Reverse: false` sends **highs > `Frequency` to Path A** and **lows < `Frequency` to Path B**; set **`Reverse: true`** whenever lows belong on Path A and highs belong on Path B.
  - `Split Dynamic` (`P35_AppDSPSplitDyn`): Level-threshold router (`Threshold` dB, `Attack`, `Decay`); default `Reverse: false` sends quiet playing `< Threshold` to Path A and loud peaks `> Threshold` to Path B (`Reverse: true` swaps them and is inferred automatically when loud/peak playing is assigned to Path A or quiet playing to Path B).
- **Input & Output Blocks (v1.5 Native Plugin Rules)**:
  - *Host Input (`C63_InputHost`)*: Exposes `Trim`, `Gate` (`noiseGate`, Off by default), `Threshold`, and `Decay` (up to 4 independent inputs across Path 1A/1B/2A/2B, or `None` when fed by a cross-path bridge). **Keep `Trim: 0.0 dB`** unless explicitly compensating for unusually hot/weak DAW track level—non-zero `Trim` alters first-block amp/pedal modeling accuracy.
  - *Output Block (`C63_OutputHost` / `P35_OutputPath2A` / `2B` / `2A+B`)*: Every active output (other than `None`) exposes `Level` (`gain`, dB) and `Pan` (`0.0`=Left 100, `0.5`=Center, `1.0`=Right 100). Keep master and Path B output levels at `0.0 dB` unity unless an explicit level offset is requested.
- **Join / Mixer (`P35_AppDSPJoin`, UI: Merge)**: Blends `A Level` / `B Level` (dB), `A Pan` / `B Pan` (stereo balance on stereo branches—keep `0.5` centered unless explicit L/R separation is requested), `B Polarity` (`false`=`Normal`; `true`=`Inverted` 180° phase cancellation allowed for explicit polarity requests and intentional phase-cancellation recipes such as *Blooming Reverb*, *Through-Zero Flanger*, *Wild Lezlies*, *Talk Box*, *DIY Wah*, and *1,640 Cabs*), and master `Level` (dB). **Parallel Summing Rule**: Overall output level rises slightly with each additional parallel path—trim Merge `Level` (`-1.5` to `-3 dB`) if summed branches run hot, and avoid positive Merge `Level > 0 dB` when `A/B Level` are already at `0 dB`.
- **Volume Pedal, Clean Gain & Stereo Width vs. Stereo Imager**:
  - `Volume Pedal`: Prefer **`Logarithmic` / `Exponential` curve** for natural ear-taper swells, and place **after Amp/Cab but before Delay & Reverb** so ambient tails spill over smoothly when swelling volume to zero. `Gain` block provides pure `-120..+12 dB` level trim (never leave at `-120 dB` unless muting intentionally).
  - **`HD2_VolPanStereoWidthStereo` vs. `HD2_VolPanStereoImagerStereo`**: Use `HD2_VolPanStereoWidthStereo` (`Width` `0.0..1.0`, `Balance`, `LRInSwap`, `RPolarity`) after a Dual Cab or stereo effect whenever narrowing stereo spread for live-stage focus without tonal coloration. **CRITICAL Mono-Compatibility Warning**: `HD2_VolPanStereoImagerStereo` in `Mono` input mode synthesizes stereo via phase widening that **comb-filters and thins severely when collapsed to mono**—use Dual-Cab Haas (`8–22 ms`) or prime-number `Dual Delay` (`13/31 ms`) whenever mono PA compatibility matters!

## 27. Blooming Reverb, Parallel Autofilter, Talk Box / Secret / DIY Wahs & 1,640 Phase-Cab Recipes
<!-- triggers: blooming reverb, bloom reverb recipe, parallel autofilter, talk box, talkbox, formant eq, secret wah, diy wah, customizable wah, 1640 cabs, phase inverted cabs, cab ir, dual cab, cab polarity, auto delay, amp cab link, cab link, hybrid cab -->
<!-- scope: all -->
<!-- kind: recipe -->
- **"Blooming" Reverb (Phase-Inverted Attack-Free Ambient Tail)**: Place `P35_AppDSPSplitY` after Amp+Cab feeding two parallel Reverbs (`HD2_ReverbDoubleTankStereo` or `VIC_ReverbRotatingStereo`) with identical `Predelay`/`LowCut`/`HighCut` but **different `Decay` times** (e.g., Path A `Decay: 2.0 s`, Path B `Decay: 4.8 s`) into `P35_AppDSPJoin` with **`B Polarity: true` (`Inverted`)** (use `Mix: 0.58` vs `0.50` on a single path, or `Mix: 1.0` on both inside a parallel wet bus + `+3..+5 dB` level makeup). Early reflections cancel on note attack so picking stays dry and articulate, then the reverb tail blooms wide open as the two decays diverge.
- **Parallel Stereo Autofilter**: `LA Studio Comp` -> `P35_AppDSPSplitY` -> two `HX2_FilterAutoFilterStereo` blocks (`Attack >= 0.099 s` anti-warble, offset `Attack`/`Decay` times for organic stereo motion; both `High Pass` for wide funk snap, or Path B `Low Pass` / `Direction: Down` for fat counter-sweeps) -> `P35_AppDSPJoin` (`A Pan: 0.20`, `B Pan: 0.80`)—wide in stereo yet 100% phase-safe in mono.
- **Talk Box Formant Filter, "Secret Wah" & Broad-Q DIY Cocked Wah**:
  - *Talk Box Formant EQ*: `P35_AppDSPSplitY` -> **Path A**: `Parametric EQ` (all 3 bands at max `Q` and `+12 dB` `Gain` tuned to vowel formants: `LowFreq: 250–495 Hz`, `MidFreq: 750–1500 Hz`, `HighFreq: 1500–3000 Hz`, `Level: 0 dB`) & **Path B**: unity dry pass-through -> `P35_AppDSPJoin` with **`B Polarity: true` (`Inverted`)**, cancelling flat dry audio so only vocal formant peaks project.
  - *"Secret Wah" (`Simple EQ`)*: Set `LowGain: +12 dB`, `MidGain: +12 dB`, `HighGain: +12 dB`, `Level: -10 dB` (unity), and park/sweep `MidFreq` (`450–2200 Hz`)—keeps full lows and highs around a `500 Hz` scoop for a liquid, non-honky filter lead.
  - *Broad-Q DIY Cocked Wah*: Parallel `Parametric EQ` (`MidGain: +12 dB`, broad `MidQ: 0.5–1.0`, `MidFreq: 700–1400 Hz`, `Level: 0 dB`) summed against unity dry Path B at `P35_AppDSPJoin` (`B Polarity: true`)—delivers smooth cocked-wah midrange focus before high-gain amps without traditional wah breakup fizz.
- **"1,640 Cabs" Phase-Difference Cabinet Sculpting**: Route one Amp into `P35_AppDSPSplitY` -> two *different* single `Cab` models on Path A and Path B (e.g., `4x12 Blackback 30` on `path: 0` and `1x12 US Deluxe` on `path: 1`) -> `P35_AppDSPJoin` with **`B Polarity: true` (`Inverted`)** and gentle off-center pans (`A Pan: 0.30`, `B Pan: 0.70`), cancelling shared cab resonances to spotlight unique speaker character.
- **Single/Dual Cab & Cab IR Architecture Rules**:
  - *2-Slot Architecture & `NO CAB`*: Any Cab block (`type: "cab"`) holds 1 or 2 slots combining Guitar Cab, Bass Cab, and/or Cab IR (`HX2_ImpulseResponseWithPan`). 1 slot = **mono-in / panned stereo-out** (keep `Pan: 0.5` Center for standard single-cab chains); 2 slots = **stereo-in / stereo-out** (`slot[0]` `Pan: 0.0`, `slot[1]` `Pan: 1.0`). `NO CAB` (`HD2_CabMicIr_NoCab`) is selectable **only on the right slot (`slotIndex: 1`)** to clear a Dual Cab back to Single Cab.
  - *Universal Guitar `LowCut`/`HighCut` & Mic Rosters (3.50+ Cab Engine)*: Always tame electric guitar cab rumble with `LowCut: 80–100 Hz` (`30–45 Hz` on Bass Cabs) and digital harshness with `HighCut: 7500–8500 Hz` on high-gain rigs (`8500–10500 Hz` on cleans). **Guitar Cab 12-Mic Roster**: `57 Dynamic`, `421 Dynamic`, `7 Dynamic`, `906 Dynamic`, `30 Dynamic` (Heil PR 30), `121 Ribbon` (Royer R-121), `160 Ribbon` (M 160), `4038 Ribbon` (Coles), `84 Ribbon` (AEA R84), `414 Cond` (C414 XLS), `47 Cond FET`, `67 Cond`. **Bass Cab 12-Mic Roster** *(no 121 Ribbon)*: `57 Dynamic`, `421 Dynamic`, `7 Dynamic`, `88 Dynamic` (M88TG), `52 Dynamic` (Beta 52A), `112 Dynamic` (D112), `D6 Dynamic` (Audix D6), `40 Dynamic` (Heil PR 40), `4038 Ribbon`, `414 Cond` (C414 TLII), `47 Cond FET`, `67 Cond`.
  - *Dual-Cab Complementary Mics, `Distance`, `Angle` & Mono-Safe Haas*: On same-cab Dual Cabs, pair contrasting mics (e.g., Guitar `57 Dynamic` + `121 Ribbon` at `+1.0"` distance or `45°` off-axis; Bass `421`/`112`/`52 Dynamic` + `4038 Ribbon` or `47 Cond FET`). `Distance` spans `1.00"`–`12.00"` in `0.25"` (`1/4"`) increments; `Angle` toggles `0` (`0°` on-axis) vs `45` (`45°` off-axis); Cab `Delay` defaults to `0.0 ms` (`0`), supports `"Auto"` air-path delay, or `8–22 ms` (`0.008–0.022 s`) Haas widening on one Dual-Cab slot for **stereo** rigs only (zero Haas `Delay: 0` when targeting mono PA/FOH playback to prevent comb filtering).
  - *Cab IRs (`.wav`), `Mix: 1.0`, `Polarity` & Amp/Cab Links*: Cab IRs accept `.wav` files only (2048-sample, 48 kHz, 32-bit float mono; `.hir` unsupported). Keep Cab IR **`Mix: 1.0`** (100% wet) on electric guitar/bass rigs (blend `Mix < 1.0` only for acoustic body-resonance IRs). Flip IR **`Polarity: true` (`Inverted`)** whenever blending `[Cab + 3rd-party Cab IR]` or two different vendor IRs sounds thin/phase-cancelled. `Amp>Cab Link` recalls a matched left cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and `Cab>Cab Link` mirrors left cab changes to the right slot.

## 28. Polyphonic & Monophonic Pitch / Harmony Blocks (`Poly Pitch`, `Poly Capo`, `Poly Wham`, `Pitch Wham`, `Twin Harmony`, `Simple/Dual Pitch`)
<!-- triggers: poly pitch, l6spb_polypitch, poly capo, l6spb_polycapo, virtual capo, drop tune, poly wham, l6spb_polywham, pitch wham, whammy, twin harmony, simple pitch, dual pitch, shift curve, tracking mode, auto eq -->
<!-- scope: all -->
<!-- kind: block -->
- **Polyphonic vs. Monophonic Chain-Placement Physics**:
  - **Polyphonic Blocks (`L6SPB_PolyPitch`, `L6SPB_PolyDowntune`, `L6SPB_PolyWham`, mono-in)**: Optimized for full chords and strumming—place **first in the chain** on a clean guitar signal (optionally preceded by `LA Studio Comp` in `Limit` mode or `Parametric EQ` low/high cuts for rock-solid tracking).
  - **Monophonic Pitch/Harmony Blocks (`HD2_PitchPitchWhamMono`, `HD2_PitchTwinHarmonyMono`, `HD2_PitchSimplePitchMono`, `HD2_PitchDualPitchMono`)**: Designed for single-note lines (chords cause tracking warble). On distorted rigs, insert `Twin Harmony` / `Simple Pitch` / `Dual Pitch` **after distortion or between the Amp and Cab** for clean multi-voice harmonies.
- **`Poly Pitch`, `Poly Capo` & `Poly Wham` Couplings**:
  - **`Tracking`** (`0`=`"Fast"`, `1`=`"Medium"`, `2`=`"Stable"`, `3`=`"X Stable"`): Use `Fast` (`0`) for low-latency single-note solos/whammy bends, and `Stable` (`2`) or `X Stable` (`3`) for full chords and strumming.
  - **`AutoEQ`** (`0.0–1.0`): Compensates timbral brightening on upward transpositions (`+12`) and dulling on downward transpositions (`-1..-5` drop-tuning or `-12` octave); dial `0.40–0.75` (lower = brighter 12-string sparkle, higher = warmer natural body).
  - **`Poly Pitch` (`L6SPB_PolyPitch`)**: Pedal-steel / tape-stop pitch glide triggered when enabled or bypassed (`Interval` `-24..+24`, `Cents` `-50..+50`, `ShiftTime` `0.0–8.0 s` engage slide, `ReturnTime` `0.0–8.0 s` bypass return slide, `ShiftCurve`: `Linear`, `StartSlow 1..5`, `StartFast 1..5`). **Studio Pitch-Fix Trick**: Set `ShiftTime: 0.0`, `ReturnTime: 0.0`, `Interval: 0`, `Mix: 1.0`, and fine-tune `Cents` (`-50..+50`) to match an out-of-concert-pitch piano/track across all 6 strings without re-tuning.
  - **`Pitch Wham` (`HD2_PitchPitchWhamMono`) & `Poly Wham` (`L6SPB_PolyWham`)**: Anchor one of `Heel` (`Heel Pitch`) or `Toe` (`Toe Pitch`) at `0` so full pedal travel guarantees returning to exact concert pitch (e.g., `Heel: 0`, `Toe: -24` dive-bomb; `Heel: -2`, `Toe: 0`, `Pedal: 1.0` pseudo-pedal-steel glide-up).
- **`Twin Harmony`, `Simple Pitch` & `Dual Pitch` Applications**:
  - `Twin Harmony` (`HD2_PitchTwinHarmonyMono` / `HD2_PitchTwinHarmonyStereo`): Diatonic 2-voice lead harmonizer (`Voice1Key`/`Voice2Key`, `Voice1Scale`/`Voice2Scale`, `Voice1Shift`/`Voice2Shift`, `Voice1Level`/`Voice2Level`).
  - `Simple Pitch` & `Dual Pitch` (`HD2_PitchSimplePitchMono` / `HD2_PitchSimplePitchStereo`, `HD2_PitchDualPitchMono` / `HD2_PitchDualPitchStereo`): Chromatic parallel intervals (`Interval`/`Interval1`/`Interval2`, `Cents`/`Cents1`/`Cents2`, `Delay`/`Delay1`/`Delay2` `0–100 ms`). *Sweet Octave Fuzz*: Place `Simple Pitch` (`Interval: +12`, `Mix: 0.50`) **before** `Minotaur` or `Scream 808` for a cleaner octave-up lead fuzz than `Tycoctavia`. *Zero-Interval Pitch Chorus*: Set `Interval: 0`, `Cents1: +7`, `Cents2: -7`, `Delay1: 7 ms`, `Delay2: 29 ms`.

## 29. Guitar Synths & Drone Oscillators (`3 OSC Synth`, `3 Note Generator`, `4 OSC Generator`)
<!-- triggers: 3 osc synth, guitar synth, 3 note generator, 4 osc generator, drone oscillator, synth drone, pedal point drone, tamboura -->
<!-- scope: all -->
<!-- kind: block -->
- **`3 OSC Synth` (`HD2_SynthSubtractiveStereo`, Stereo-Only Monophonic Guitar Synth)**:
  - `Osc1..3 Wave` morphs `0.0` (sine) -> `0.5` (triangle) -> `1.0` (buzzy square); `DutyCycle` away from `0.5` increases harmonic bite; `Osc1..3 Octave` (`-3..+2`), `Osc1..3 Freq` (`-12..+12` semitones), `Osc1..3 Pan`, `Osc1..3 Level`; `FilterPreset` (`1, 2, 4` = resonant filter envelope decay; `3` = smooth portamento glide); `FM 3->1` (set `Osc3 Level: 0` and raise `FM 3->1` for DX7-style FM synthesis).
  - **CRITICAL Tracking Stabilization**: Place **`Horizon Gate`** (`Mode: Guitar`, `GateRange: Extended`, `Sensitivity: 0.40–0.50`) immediately before `HD2_SynthSubtractiveStereo`, play cleanly on the neck pickup (7th–12th frets), and tame hot input peaks so note endings do not glitch.
- **`3 Note Generator` & `4 OSC Generator` (`HD2_Synth3NoteGeneratorMono`, `HD2_Synth4OSCGeneratorMono`)**:
  - Self-generating oscillators that sound whenever **enabled** (`Attack` `0.01–10.0 s` fade-in, `Decay` `0.01–10.0 s` fade-out on bypass, `DryLevel`, `Level`).
  - `3 Note Generator`: 3 oscillators quantized to `Osc1..3 Note` (`C..B`) + `Osc1..3 Oct` (`0..8`) + `Osc1..3 Shape` (`Saw Up`, `Saw Down`, `Triangle`, `Sine`, `Square`) + `Glide` (smooth chord transitions across Snapshots).
  - `4 OSC Generator`: 4 continuous-frequency oscillators (`20 Hz..10 kHz`, no `Glide`) for microtonal drones, binaural beats, or diagnostic test waveforms.
  - **CRITICAL Parallel Routing Rule**: Always place `HD2_Synth3NoteGeneratorMono` or `HD2_Synth4OSCGeneratorMono` on a **parallel `Split Y` branch (`path: 1`, `DryLevel: -60 dB`)** so guitar drives/amps on Path A do not distort the drone and `P35_AppDSPJoin` `B Level` balances drone volume cleanly.

## 30. Polyphonic 12-String, Nashville Tuning, Wes Montgomery Octave & Bass Blast Recipes
<!-- triggers: gourmet 12-string, 12-string guitar, 12 string, nashville tuning, layered nashville, wes montgomery, jazz octave, bass blast, phantom bass, root octave bass -->
<!-- scope: all -->
<!-- kind: recipe -->
- **`Gourmet 12-String` (Physical Pick-Stagger 12-String Emulation)**: `P35_AppDSPSplitY` -> **Path A (Fundamental 6-String)**: `LA Studio Comp` -> chimey Amp+Cab (`US Double Nrm` or `Essex A30`); **Path B (Octave Strings)**: `LA Studio Comp` (`Limit`) -> `Parametric EQ` (cut `<100 Hz` and `>8 kHz` for Poly stability, `+3 dB` bell at `3 kHz`) -> **`Simple Delay` (`Time: 0.022 s` [`20–25 ms`], `Feedback: 0`, `Mix: 1.0`)** -> `L6SPB_PolyDowntune` (`Interval: +12`, `Tracking: X Stable`, `AutoEQ: 0.45`, `Mix: 1.0`) -> `Low/High Shelf` (`LowGain: -4 dB @ 220 Hz`, `HighGain: +2 dB`) -> `P35_AppDSPJoin` -> lightly modulated `Dual Delay` + room reverb. The `20–25 ms` pre-pitch delay emulates physical pick travel time between main and octave strings.
- **`Nashville Tuning` & `Layered Nashville`**: Run `LA Studio Comp` (`Limit`) -> `Parametric EQ` -> `L6SPB_PolyDowntune` (`Interval: +12`, `Tracking: X Stable`, `AutoEQ: 0.55`) -> `Low/High Shelf` (`LowGain: -4 dB`, `HighGain` pulled back so transposed 1st/2nd strings stay sweet) at `Mix: 1.0` for solo Nashville strumming ("Hey You" / "Wild Horses"), or parallel against a dry Amp+Cab Path B (`Layered Nashville`).
- **`Tribute to Wes Montgomery` Jazz Octave Lead**: `P35_AppDSPSplitY` -> **Path A (Upper Octave)**: `Simple Delay` (`Time: 0.015–0.020 s`, `Feedback: 0`, `Mix: 1.0` emulating thumb-downstroke string strike stagger) & **Path B (Lower Octave)**: `L6SPB_PolyDowntune` (`Interval: -12`, `Tracking: Fast`, `Mix: 1.0`) -> `P35_AppDSPJoin` -> warm clean jazz Amp+Cab (`Jazz Rivet 120` or `US Double Nrm`, neck pickup).
- **`Bass Blast` (Chord-Root Phantom Bass Player)**: `P35_AppDSPSplitY` -> **Path A**: full guitar Amp+Cab; **Path B**: `10-Band Graphic` / `Low/High Cut` (`HighCut: 220–280 Hz` so *only* low bass roots pass and upper chord notes are stripped) -> `Parametric EQ` (`+6 dB` low boost) -> `L6SPB_PolyDowntune` (`Interval: -12`, `Tracking: X Stable`, `Level: +6 dB`, `Mix: 1.0`) -> `Deluxe Comp` (`4:1` bass sustain) -> `P35_AppDSPJoin` (`B Level: -4..-2 dB`).

## 31. Pitch-Wham Through-Zero Flanger & Parallel Drone Raga Recipes
<!-- triggers: through-zero auto flanger, thru0 autoflange, pitch wham flanger, e drone raga, hindustani drone, sitar drone, tamboura drone -->
<!-- scope: all -->
<!-- kind: recipe -->
- **`Through-Zero Auto Flanger` (`Pitch Wham`)**: Place `P35_AppDSPSplitY` after Amp+Cab -> **Path A**: `HD2_PitchPitchWhamMono` (`Heel: +1`, `Toe: -1`, `Pedal: 0.51–0.55`, `Mix: 0.50` or `1.0`) & **Path B**: unity dry pass-through -> `P35_AppDSPJoin` with **`B Polarity: true` (`Inverted`)** and centered `A/B Pan: 0.5` (or `0.30`/`0.70` for stereo psycho-acoustic motion)—pitch-splicing micro-delay drift crosses the zero point for hands-free tape flanging.
- **`E Drone Raga` / `Hindustani` Tamboura Preset**: `P35_AppDSPSplitY` -> **Path A (Lead Guitar)**: `Deluxe Comp` -> sweet overdrive (`Compulsive Drive` or clean Amp+Cab) -> stereo Delay -> `Dynamic Hall`; **Path B (Tamboura Drone)**: `HD2_Synth3NoteGeneratorMono` (Sawtooth waves tuned to root-fifth-octave, e.g., `E1`, `B2`, `E3`, `DryLevel: -60 dB`) -> slow phaser (`Script Mod Phase` or `Deluxe Phaser`) -> `Optical Trem` (offset speed) -> shimmering ambient reverb -> `P35_AppDSPJoin`.

## 32. Crossover Bi-Amping, Combi-Band, 3/4-Band Multiband & Lead Signal-Order Matrix
<!-- triggers: optimum effects order, lead signal chain, crossover bi-amping, bi-amping, combi-band, combi band, lcr mixing, 3-band processing, 4-band processing, multiband guitar, multiband distortion -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Optimum Lead Signal-Chain Order (and Exceptions)**: Default left-to-right flow: `Input Gate` -> `Poly Pitch / 3 OSC Synth` (clean input) -> `Envelope Filter` -> `Compressor` (or `EQ -> Comp` for upper-fret solo sustain) -> `Overdrive / Fuzz` (`*Mono`) -> `Amp` -> `Post-Amp Mono Harmony` (`Twin Harmony` / `Dual Pitch`) -> `Dual Cab` -> `Modulation` (`*Stereo`) -> `Volume Pedal` -> `Delay` (`*Stereo`) -> `Reverb` (`*Stereo`).
- **Crossover Bi-Amping (`P35_AppDSPSplitXOver`)**: Split at `350–650 Hz` (`Reverse: true` when lows belong on Path A and highs on Path B; `Reverse: false` when highs belong on Path A and lows on Path B). Feed each band into its own full **Amp + Cab** (e.g., tight low amp + chime/lead high amp), and **place Reverb/Delay only on the high-frequency branch** (or post-join with `LowCut >= 180 Hz`) so heavy power chords stay punchy without low-end mud.
- **Combi-Band Processing (`3-Band Comp` Mid vs. Low+High Split)**: Use `P35_AppDSPSplitY` feeding two `3-Band Comp` blocks with identical `LoXFreq` (`300 Hz`) and `HiXFreq` (`1.5–2.0 kHz`) and `0 dB` thresholds: **Path A (Midrange)**: `MidGain: 0 dB`, `LoGain: -60 dB`, `HiGain: -60 dB`; **Path B (Low + High)**: `MidGain: -60 dB`, `LoGain: 0 dB`, `HiGain: 0 dB`. Ideal for `Combi-Band Delay` (dotted-eighth on mids vs quarter-note on lows+highs), `Combi-Band Tremolo` (`1/16` Saw Down on mids vs `1/8` on lows+highs), `Combi-Band Phaser`, or **LCR Stereo Mixing** (Mid amp centered `0.5`, Low+High spread L/R).
- **3-Band & 4-Band Multiband Guitar Processing (Stadium Native Full-Amp Standard)**: Split into 3 or 4 frequency bands across Path 1A/1B and Path 2A/2B using `3-Band Comp` band-isolation blocks (or `10-Band Graphic` / `Simple EQ` band-pass curves) feeding **full Amp + Dual-IR Cab** chains (unlike legacy 2021 hardware presets that substituted weak Preamps or EQ-only cabs for SHARC DSP limits). Pan lowest and highest bands near center (`0.40–0.60`) and spread low-mid / hi-mid bands wide L/R (`0.15` / `0.85`) for studio chord clarity.

## 33. Bass Amps, Cabs, Main Squeeze 3-Band Comp, Vibrato & Virtual Slides
<!-- triggers: main squeeze, bass 3-band comp, prog rock bass, svt-4 pro, ampeg svt, ampeg b-15, b-15nf, portaflex, flip top, woody blue, acoustic 360, agua 51, aguilar, g cougar 800, gallien-krueger, gk 800rb, cali 400, cali bass, del sol 300, busy one, hollow bass, bass vibrato, virtual bass slide -->
<!-- scope: all -->
<!-- kind: block -->
- **Verified Bass Amp & Cab Pairings + Sub-Fundamental `LowCut` Rule**:
  - *Core Bass Amps*: `HD2_AmpSVT4Pro` & `HD2_AmpSVBeastNrm` (paired with `HD2_CabMicIr_8x10SVTAVWithPan`), `Agoura_AmpAmpegB15NF66` (vintage Motown/funk flip-top paired with `HD2_CabMicIr_1x15AmpegB15WithPan`), `HD2_AmpWoodyBlue` (Acoustic 360 Jaco/70s punch), `HD2_AmpAgua51` (Aguilar DB 751 modern hi-fi), `HD2_AmpGCougar800` (GK 800RB bi-amp growl), `HD2_AmpCali400Ch1` & `HD2_AmpCaliBass` (Mesa Bass 400+ tube punch), `HD2_AmpDelSol300` (Sunn Coliseum 300), and `HD2_AmpBusyOneCh1` (Pearce BC-1).
  - *Cab Miking & Sub-Bass Protection*: Selecting the **`4038` Ribbon** mic on bass cabs delivers deep, authoritative low-end weight (`Big Growl`). Keep bass cab **`LowCut: 30–45 Hz`** (NEVER apply guitar `80–90 Hz` low cuts, which strip `E1 = 41.2 Hz` and 5-string `B0 = 30.9 Hz` fundamentals!).
- **`Main Squeeze` Bass Voicing for `3-Band Comp` (`HX2_Compressor3BandCompMono`)**:
  - Stock `3-Band Comp` crossovers (`400 Hz` / `3.0 kHz`, `35 ms` attack) are guitar-voiced and choke bass fundamentals.
  - **Verified Bass Settings**: Drop crossovers **one octave lower** to **`Lo X Freq: 200`** (`100 Hz` for sub-bass focus) and **`Hi X Freq: 1500`**, and lengthen **`Attack: 0.07` (`70 ms`)** so pick/finger transients develop fully.
  - Set **`Hi Thresh: 0` dB** to defeat high-band compression so `Hi Gain` acts as a pure string-snap/attack EQ shelf (`+3..+9 dB` for prog-rock/slap bite); lower `Lo Thresh` with makeup `Lo Gain` for rock-steady bottom, and pull `Mid Gain` down slightly for deep "tuned thunder" or compress mids hard for prog-rock cut.
- **Synth-Style Bass Vibrato, `Hollow Bass` & Virtual Bass Slides**:
  - *Bass Vibrato*: Run standard `Chorus` at **`Mix: 1.0` (`100%` wet)**, moderate `Depth` (`<= 0.65`), and warm low `Tone` (`0.25–0.45`) for expressive synth-bass pitch vibrato on thick strings.
  - *`Hollow Bass` (`HD2_DelayDoubleDoubleStereo`)*: Replace cyclic LFO chorus "swimming" with `HD2_DelayDoubleDoubleStereo` (`Doubles: 1..2`, raised `WetLevel: -3..0 dB`) so fretless/jazz bass "floats" without periodic LFO sweep.
  - *Virtual Bass Slides (`Pitch Wham` / `Poly Wham`)*: Always anchor **`Heel: 0`** and set **`Toe: +12`**, **`-12`**, or **`+7`** (never split `-12..+12` across heel/toe, which prevents returning cleanly to concert pitch).

## 34. Bass Crossover Bi-Amping, Studio DI High-Limiting, Big Growl & Mono-Safe Stereo Bass Recipes
<!-- triggers: bi-amping for bass, bass bi-amp, bass crossover, di compress highs, slap bass limiter, big growl, stereo bass, bass 4038 ribbon -->
<!-- scope: all -->
<!-- kind: recipe -->
- **Bass Crossover Bi-Amping (`P35_AppDSPSplitXOver` at `190–250 Hz`, `Reverse: true`)**:
  - Insert `P35_AppDSPSplitXOver` with **`Frequency: 190` Hz** (`190–250 Hz`) and **`Reverse: true`** so **Path A (`path: 0`) carries clean sub-lows `< 190 Hz`** and **Path B (`path: 1`) carries highs `> 190 Hz`**.
  - Route **Path A** into `HD2_AmpSVT4Pro` + `HD2_CabMicIr_8x10SVTAVWithPan` (compressed clean anchor, centered `0.5`), and **Path B** into `HD2_AmpWoodyBlue` (or `Obsidian 7000` / `HD2_AmpGCougar800` + Cab) for upper-mid grit, envelope filtering, stereo chorus, or tempo-synced delay -> `P35_AppDSPJoin`. Sub-bass stays 100% phase-solid regardless of how aggressively Path B is driven or modulated.
- **Studio DI Bass Chains (`DI Compress Highs` & `DI Punch`)**:
  - *`DI Compress Highs` (Slap/Pop Tamer)*: `P35_AppDSPSplitXOver` (`Frequency: 300` Hz, `Reverse: true`) -> **Path A (`< 300 Hz`)**: `Simple EQ` mild low shelf boost (uncompressed natural bottom); **Path B (`> 300 Hz`)**: `HX2_CompressorLAStudioCompMono` (`Type: Limit`) clamping aggressive slap/pop transients -> `P35_AppDSPJoin`.
  - *`DI Punch`*: `HX2_CompressorLAStudioCompMono` (`Type: Limit`) -> `HD2_EQGraphic10BandMono` (boost `62.5–125 Hz`; either cut `250–500 Hz` + boost `2 kHz` to sit around guitars, or boost `1 kHz` `+5 dB` to slice through dense rock mixes).
- **`Big Growl` Parallel Dual-Amp & Mono-Safe `Stereo Bass` GEQ Spread**:
  - Run two complementary Bass Amp+Cab rigs in parallel via `P35_AppDSPSplitY` (e.g., Path A cab miked with `4038` ribbon for booming depth + Path B midrange growl amp).
  - *Mono-Safe `Stereo Bass` Widener*: Place `HD2_EQGraphic10BandMono` at the end of Path A and Path B (`A Pan: 0.0`, `B Pan: 1.0`), keeping **`31.25 Hz`, `62.5 Hz`, and `125 Hz` identical on both branches** (centering all sub-bass energy) while alternating opposite `+4..-4 dB` bands from `250 Hz..8 kHz`—wide in studio mixes yet 100% cancellation-free when summed to mono PA.

## 35. Eight-String Bass, Funk/Rhythmic Filters & 4-Path Stereo High-Band Bass Recipes
<!-- triggers: eight-string bass, 8-string bass, funk filter, bass autofilter, rhythmic patterns for bass, bass drum grooves, dancing highs, autofilter articulation, stereo octave bass, bass explosion -->
<!-- scope: all -->
<!-- kind: recipe -->
- **`Eight-String Bass` (`B_8-String Bass` Octave-Course Emulation)**: `P35_AppDSPSplitY` -> **Path A (Fundamental Bass)**: `Simple EQ` (mild low lift + treble snap) -> `Agoura_AmpAmpegB15NF66` + `HD2_CabMicIr_1x15AmpegB15WithPan`; **Path B (Octave Strings)**: `HD2_EQGraphic10BandMono` (cut `31.25/62.5 Hz` and `>= 2 kHz` to minimum; pass/boost *only* `125/250/500 Hz` at `+3 dB` and `1 kHz` at `+7.5 dB` for rock-solid monophonic tracking) -> `HD2_PitchSimplePitchMono` (`Interval: +12`, **`Delay: 0.010–0.020` s** [`10–20 ms` physical octave-string pick stagger], `Mix: 1.0`) -> `P35_AppDSPJoin` -> `HX2_CompressorLAStudioCompMono` glue.
- **Parallel `Funk Filter`, `Asheville` Rhythmic Patterns & `Bleat Chop` Drum Grooves**:
  - *`Funk Filter`*: `P35_AppDSPSplitY` -> **Path A**: `Agoura_AmpAmpegB15NF66` + `HD2_CabMicIr_1x15AmpegB15WithPan` -> `HD2_EQGraphic10BandMono` pulling down `>= 2 kHz` (carving spectral pocket for the filter peak); **Path B**: `HX2_FilterAutoFilterMono` (`Mode: Band Pass`, `Attack >= 0.099 s`, `Mix: 1.0`) -> `P35_AppDSPJoin` (preserves full sub-bass punch).
  - *`Rhythmic Patterns` (`HD2_FilterAshevillePattrnStereo`)*: Run on **parallel Path B** (`Mix: 1.0`, `Voice: Bass` or `Mids`, `Drive` up or preceded by `Heir Apparent` so upper harmonics excite the 8 filters; `LFO: Off`, `Pattern: Rhythmicon` / `Breakbeat` / `Big Beat`, `TempoSync1: true` `1/8`, short percussive `Envelope`) -> `HX2_CompressorLAStudioCompMono` -> `P35_AppDSPJoin` against clean Path A bass (internal `Asheville` dry `Mix` carries `Drive` grit!).
  - *`Bass/Drum Grooves` (`HD2_TremoloPatternMono`)*: `HX2_CompressorLAStudioCompMono` -> `HD2_TremoloPatternMono` (`TempoSync1: true`, `WaveShape: Sine` or `Saw Down`; restrict `Step 1..4` to **`1`, `2`, `Mute`, or `Full`**—avoid `4..16` rapid slices that undermine low-end weight) -> `HX2_CompressorLAStudioCompMono`.
- **4-Path Stereo High-Band Animation (`1 kHz` Split) & `Bass Explosion` FX**:
  - Keep **Path 1 (`< 1 kHz` via `Low and High Cut` `HighCut: 1000 Hz`)** mono and centered with Bass Amp+Cab + light `HX2_CompressorLAStudioCompMono`; bridge/feed **Path 2 (`> 1 kHz` via `LowCut: 1000 Hz` + `P35_AppDSPSplitY`)** for stereo top-end motion without touching sub-lows:
    1. *`Dancing Highs`*: Dual `HD2_TremoloHarmonicStereo` blocks on Path 2A/2B at slightly offset speeds, panned L/R.
    2. *`Autofilter Articulation`*: Path 2A `HX2_FilterAutoFilterMono` (`Direction: Down`) vs Path 2B `HX2_FilterAutoFilterMono` (`Direction: Up`), each followed by `HX2_CompressorLAStudioCompMono` peak control.
    3. *`Stereo Octave`*: Path 2A/2B `HD2_PitchSimplePitchMono` (`Interval: +12`, detuned `+-6` cents) -> `Low/High Cut` -> `HD2_DelayDoubleDoubleStereo` diffused wide L/R (`Join Level` sets subtle "ghostly" 8-string air).
  - *`Bass Explosion` Sound Design*: `Input Gate` -> `HD2_PitchDualPitchMono` (`-12` & `-24` sub-octaves) -> high-gain `Teemah!` / `Deranged Master` -> `Low and High Cut` -> long-decay `Ganymede` reverb.

## 36. Classic Artist Voicings: Clapton Woman Tone, Peter Green Out-of-Phase, Santana & Boosted British Leads
<!-- triggers: woman tone, eric clapton, peter green, out-of-phase, out of phase, flipped magnet, santana, black magic woman, steve vai, for the love of god, malmsteen, yngwie, far beyond the sun, welcome to the jungle, slash -->
<!-- scope: all -->
<!-- kind: recipe -->
<!-- priority: 14 -->
<!-- hx-sonic-audit-stage1-recipes -->
- **Eric Clapton / Cream "Woman Tone"**: Emulate the rolled-off guitar tone capacitor (`0` on neck/bridge tone knob) by pairing `HD2_AmpBritPlexiNrm` or `HD2_AmpBritPlexiJump` (`Drive`/`NrmDrive: 0.62`, `Bass: 0.50`, `Mid: 0.72`, `Treble: 0.35`, `Presence: 0.28`) with a warm mid-push overdrive (`HD2_DistScream808Mono` or `HD2_DistMinotaurMono` at `Gain: 0.35`, `Tone: 0.28`, `Level: 0.75`) and `HD2_CabMicIr_4x12Greenback25WithPan` with a dark `HighCut: 4400` Hz (`LowCut: 90` Hz, `Level: 0`, `Pan: 0.5`, `Delay: 0`).
- **Peter Green / Fleetwood Mac Out-of-Phase Blues**: Recreate the hollow, nasal flipped-magnet middle-position cancellation in a single path without phase-inverting parallel dry DI: place `HX2_EQParametricMono` **before** a low-to-medium gain `HD2_AmpA30FawnNrm` or `Agoura_AmpBritPlexi` (`Drive: 0.35–0.45`) with `LowCut: 240` Hz, a focused nasal mid peak (`MidFreq: 1650` Hz, `MidGain: 4.0` dB, `MidQ: 1.8`), and `HighCut: 5200` Hz, followed by ONE spring or plate reverb (`HD2_Reverb63SpringStereo` or `HD2_ReverbPlateStereo` at `Mix: 0.26`; never stack two reverbs across Path 1 and Path 2).
- **Santana Singing Midrange Lead (*Black Magic Woman*)**: Prefer singing boutique/British midrange saturation (`HD2_AmpGSG100` with `ODSwitch: true`, `ODDrive: 0.58`, `Mid: 0.68`, or `HD2_AmpA30FawnBrt` — avoid scooped modern metal `HD2_AmpCaliRectifire`) pushed by `HD2_DistDhyanaDriveMono` or `HD2_DistStuporODMono` (`Drive: 0.35`, `Tone: 0.48`, `Level: 0.72`) into `HD2_CabMicIr_2x12BlueBellWithPan` or `HD2_CabMicIr_1x12OpenCastWithPan` (`LowCut: 85` Hz, `HighCut: 7000` Hz, `Level: 0`, `Delay: 0`). Keep any Wah block bypassed (`enabled: false`) unless manual/cocked wah is explicitly requested.
- **Steve Vai / Yngwie Malmsteen / Slash Boosted British Leads**: Stage pre-amp boosts cleanly (`HD2_DistMinotaurMono`, `HD2_DistDerangedMasterMono`, or `HD2_DistScream808Mono` at `Gain`/`Drive: 0.15–0.28`, `Level: 0.75–0.85`) into `Agoura_AmpBrit2203MV`, `Agoura_AmpBritPlexi`, or `HD2_AmpBritPlexiJump` (`Drive: 0.65–0.75`, `Mid: 0.65–0.72`, keeping `Treble <= 0.72` and `Presence <= 0.70` to avoid harsh upper-mid fizz), paired with `HD2_CabMicIr_4x12Greenback25WithPan` or `HD2_CabMicIr_4x121960AT75WithPan` (`LowCut: 85–100` Hz, `HighCut: 8200–9000` Hz, `Level: 0`). Keep Wah bypassed (`enabled: false`) by default, preserve midrange body on post-cab EQs (never scoop 700 Hz on vocal leads), and lock stereo delays (`HD2_DelayPingPongStereo` / `HD2_DelayTransistorTapeStereo`) to song BPM (`TempoSync1: true`).

## Acoustic Guitar Simulator (Nylon & Steel-String Enforcement)
<!-- triggers: acoustic guitar, nylon, classical, flamenco, steel string, steel-string, dreadnought, jumbo, piezo, unplugged, requinto, cancion del mariachi -->
<!-- kind: recipe -->
<!-- priority: 25 -->
- **Mandatory Acoustic Simulator Rule**: Whenever the main guitar is an acoustic instrument (nylon-string, classical, flamenco, mariachi/requinto, or steel-string dreadnought/jumbo), ALWAYS use `L6SPB_AcousGtrSimStereo` (or `L6SPB_AcousGtrSimMono`) with `Mix: 1.0`.
- **String Voicing Modes**:
  - **Nylon / Classical / Flamenco**: `Mode: 0` (Standard warm body), `Body: 0.66`, `Top: 0.42`, `Shimmer: 0.0`.
  - **Steel-String Acoustic**: `Mode: 2` (Enhanced crisp top), `Body: 0.56`, `Top: 0.62`, `Shimmer: 0.10`.
  - **Jumbo Strumming**: `Mode: 1` (Jumbo), `Body: 0.68`, `Top: 0.56`.
  - **Piezo Pickup**: `Mode: 3` (Piezo), `Body: 0.62`, `Top: 0.48`.
- **No Electric Amp/Cab/Overdrive**: On unlocked or new presets, omit electric guitar amps, cabs, overdrive pedals, and unrequested wahs—pair `L6SPB_AcousGtrSimStereo` with `HX2_CompressorLAStudioCompMono`, `HX2_EQParametricStereo`, and `VIC_DynPlateStereo`. On locked templates containing `L6SPB_AcousGtrSim*` (e.g. `0:b01`), enable it, disable input noise gate, and bypass electric distortion, unrequested wah, amp, and cab blocks on the same path (unless blending electric + acoustic).

## 38. Agoura™ Amp Deep-Feel Controls (`Hype`, `Sag`, `Bias X`, `Z PrePost`, `Hum`, `Ripple`, `Channel`) & v1.5 Amp/Preamp Rules
<!-- triggers: agoura, hype, sag, bias x, biasx, z prepost, zprepost, ripple, power amp hum, amp feel, tube sag, speaker impedance, amp channel, hardware compatibility, preamp volume, legacy amp, proxy clone -->
<!-- scope: all -->
<!-- kind: block -->
<!-- priority: 16 -->
<!-- hx-agoura-deep-feel-v5-7a -->
- **Agoura™ vs. Legacy HX Amps & Hardware Compatibility Limits**: Prefer `Agoura_Amp*` models when available for maximum sonic detail and responsiveness; `Legacy` HX equivalents (`HD2_Amp*`) remain great-sounding lower-DSP alternatives. Hardware Compatibility: On allows up to **2 Amp/Preamp/Clone blocks per path** (**4 max per preset**); turning Hardware Compatibility: Off lifts this cap in Helix Stadium Native (presets exceeding the cap will not load on Stadium hardware). Proxy™ Clones support Amp, Amp+Cab, Preamp, and Distortion Clones.
- **`Channel` (Multi-Channel Agoura Amps)**: Many Agoura amps bake 2+ channels into a single block—select the desired `Channel` directly (and automate/switch via DAW automation or snapshots) instead of inserting redundant amps.
- **`Master` vs. `Level` / `ChVol` & Preamp Output Variance**: `Master` is highly interactive with every other amp knob and drives power-tube saturation and feel (lower `Master` reduces the authority of other controls). `Level` (`ChVol`) adjusts output volume cleanly with minimum coloration—use `Level` to match loudness across presets. All `HD2_Preamp*` models are HX preamp captures whose output volumes vary significantly by circuit; adjust `Drive`/`Volume` to match target level.
- **Deep-Feel Parameter Tuning Matrix**:
  - **`Hype` (Agoura-only)**: `0.0` = raw authentic original amp accuracy. Dial `0.15–0.35` to tighten low end, smooth high end, and achieve a fuller/punchier/more forgiving modern studio feel (at the expense of strict vintage accuracy); avoid `> 0.75` unless explicitly requested.
  - **`Sag`**: Controls power-supply droop under hard string attack. Set **low (`0.15–0.35`)** for tight, immediate modern metal attack; set **higher (`0.55–0.75`)** for organic vintage touch dynamics, bloom, and sustain.
  - **`Bias` & `BiasX` (`Bias X` / Bias Excursion)**: `Bias` shifts power-tube voicing/distortion character; `BiasX` is highly reactive with `Drive`/`Gain` and `Master`—set **low (`0.20–0.35`)** for tighter tracking or **higher (`0.55–0.75`)** for spongy power-tube compression.
  - **`ZPrePost` (`Z PrePost`)**: Positions speaker-impedance negative feedback in the power amp—**higher** values place impedance interaction at the power-amp output (**Post**), while **lower** values feed more interaction back to the power-amp input (**Pre**).
  - **`Hum` & `Ripple`**: 60 Hz preamp tube heater hum and 120 Hz rectified power-supply AC ripple add subtle low-level non-harmonic realism at distorted vintage settings (`"Stock"` reflects each amp's stock circuit location); keep low (`<= 0.15`) on clean, ambient, and tight modern high-gain tones.
- **v1.3 / v1.4 Agoura Amp Parameter Nuances & Cab Interaction**:
  - **`Brit SL100` (`Agoura_AmpBritSL100`, v1.4)**: 12 channels across 4 Superlead eras (`Era`: `'67`, `'68`, `'70`, `'71`) × 3 channels (`Normal`, `Bright`, `Jumped`). Later eras tighten bass and boost upper-mid crunch like a built-in treble booster; `BrightCap` (none or 4 pF values) adds bite on `Brt Drive` at lower gain (no effect on `Normal`), and inactive `Nrm Drive` / `Brt Drive` can subtly bleed into the active channel.
  - **`Omega Granophyre` (`Agoura_AmpOmegaGrano`, v1.4)**: 6L6 high-gain head with `Jack` (`Low`/`High`), `Voice` (lower vs. higher Mid focus), `Depth` (power-amp lows), `NFB` (`Open` smoother/darker vs. `Closed` tighter/aggressive), and interactive `Volume` (preamp into phase inverter) vs. `Master` (turn `Volume` down + `Master` up for big chunky lows; `Volume` up + `Master` down for darker midrange grit).
  - **`Prosecutor` (`Agoura_AmpLine6Prosecutor`, v1.4)**: Agoura evolution of the Line 6 Litigator—smooth, touch-sensitive boutique crunch/overdrive (not a metal amp).
  - **`Matchstick 30` (`Agoura_AmpMatchstick30`, v1.3)**: Matchless DC30 (`Ch 1`, `Ch 2`, `Jumped`); `Ch 1` uses `Bass`/`Treble`, `Ch 2` uses 6-position `Ch2 Tone` (thin-to-thick envelope), plus normalized amp `High Cut`.
  - **`Mandarin Rock 3` (v1.3, Orange Rockerverb 100 MKIII)**: `Normal` vs. `Overdrive` channels, `OD Master` (power-tube saturation on OD channel), and `Attenuator` (attenuates signal between phase inverter and power tubes).
  - **Agoura + Cab Interaction & Native v1.4.1 Note**: Stadium 1.3/1.4 refines Agoura amp-to-cab passband accuracy (3–6 kHz and ~100 Hz resonant peak, especially on 6L6 high-gain amps with `Presence` up), caps Cab IR libraries at 2,048 files with optional per-snapshot Cab IR recall, and Stadium Native 1.4.1 fixes speaker-impedance curve loading on Agoura blocks.

## 39. Helix Stadium v1.4 New Effects (`Mercator`, `Rock Box`, `PortaBox 424`, `Essex Vibe`, `Dimension W`)
<!-- triggers: mercator, cartographer pedal, rock box, box of rock, portabox, portastudio, jhs 424, 424 gain, essex vibe, ac30 vibrato, dimension w, dc-2w, dc2w, dimension c, dimension d -->
<!-- scope: all -->
<!-- kind: block -->
<!-- priority: 16 -->
<!-- hx-v14-fx-and-e2e-v5-7c-s2 -->
- **`Mercator` (Distortion, v1.4)**: Ben Adrian's Cartographer tube preamp re-engineered as a pedal with **active `Bass`/`Mid`/`Treble`** (eliminates double-tonestack clash when feeding a clean amp). Balance `Drive` (stage 1->2) against `Drive 2` (stage 2->3) to shape saturation texture, plus `Bright 1` / `Bright 2` post-stage high boosts (most noticeable at lower Drive).
- **`Rock Box Dist` & `Rock Box Boost` (Distortion, v1.4)**: Z.Vex Box of Rock split into two discrete circuits—`Rock Box Dist` (`Drive`, `Tone`, `Level`) for JTM45-style crunch and `Rock Box Boost` (`Boost`, `Level`) as a clean output boost designed to stack after or independently.
- **`PortaBox 424` (Distortion, v1.4)**: JHS 424 / Tascam Portastudio 424 cassette 4-track preamp overdrive—dial `Gain 1` (input trim), `Gain 2` (channel fader / 2nd stage), `Bass`, `Treble`, and `Level` (master fader) for direct-to-console lo-fi fuzz/breakup.
- **`Essex Vibe` (Modulation, v1.4)**: Vox AC-30 Top Boost Vibrato—`Rate` (tempo-syncable), `Depth` (vibrato), `Trem` (tremolo volume fluctuation), `Stages` (`1` or `2` RC phase-shift stages), and stereo `Spread`.
- **`Dimension W` (Modulation, v1.4)**: BOSS DC-2W Waza Craft spatial chorus—choose `Version` (`"C"` 1985 pedal vs. `"D"` 1979 SDD-320 rack), `Mode` (`1`–`4` or dual-button combos `1+2`, `1+3`, `1+4`, `2+3`, `2+4`, `3+4` for richer static stereo width), `Mix`, and `Level`.
- **Mono/Stereo Swapping & Reverse Delay Safety**: Swapping a block between Mono and Stereo retains parameter values but clears snapshot/controller assignments. Never set `Time: 0` on Legacy Reverse Delay (use `>= 0.20 s`).

---

## 39. Real-World OEM Amp Switch & Circuit Reference (Top 12 Platforms)

<!-- [hx-oem-amp-guards-v5-7j-s2] -->

1. **Mesa/Boogie Mark IIC+ & Mark IV (`Agoura_AmpCali2CPlus`, `HD2_AmpCaliIVLead`, `HD2_AmpCaliIVR1`, `HD2_AmpCaliIVR2`):**
   - The passive `Bass`, `Mid`, and `Treble` controls sit *before* the cascading overdrive stages; keep `Bass` low (`0.15–0.28`) on high-gain Lead tones to prevent low-end flub, then sculpt tight punch and mid scoop *after* distortion using the 5-band Graphic EQ (`80 Hz`/`80Hz`, `240 Hz`/`240Hz`, `750 Hz`/`750Hz`, `2_2 KHz`/`2200Hz`, `6_6 KHz`/`6600Hz`).
   - `Volume1` sets clean headroom and feeds `LeadDrive`; `ShiftBass`, `ShiftTreble`, `LeadBright`, `Deep`, and `Class` (Simul-Class vs. Class A) fine-tune voicing and feel.
2. **Friedman BE-100 (`HD2_AmpPlacaterDirty`, `HD2_AmpPlacaterClean`):**
   - `HBE` engages the extra high-gain stage; `C45` adds custom high-mid crunch; `Fat` thickens single-coil/lead low-mids; `Saturation` adds diode clipping compression with a slight volume drop (compensate with `ChVol`); `SSwitch` shifts gain structure.
3. **Bogner Ecstasy 101B (`Agoura_AmpGermanXtraBlue`, `Agoura_AmpGermanXtraRed`, `HD2_AmpGermanXtraBlue`, `HD2_AmpGermanXtraRed`):**
   - `Excursion_Depth` controls power-amp speaker damping (`Loose` = huge sub-lows, `Medium` = balanced, `Tight` = modern punch); `Structure` (`L` = vintage Plexi headroom, `H` = modern high-gain); `Class_AB_A` trades tight headroom for sweet Class A sag; `Old_New` selects triode/vintage vs. pentode/modern feel; `Boost` adds lead saturation.
4. **Revv Generator 120 (`Agoura_AmpRevvCh3Purple`, `Agoura_AmpRevvCh4Red`, `HD2_AmpRevvGenPurple`, `HD2_AmpRevvGenRed`):**
   - `Aggression` steps saturation and tightness across 3 levels (Off / Blue / Red); `Contour` shifts midrange focus; `Bright` adds cutting presence; `Fat` thickens low-mids; `Resonance` tunes power-amp thump.
5. **Ampeg SVT-4 PRO & Heritage SVT (`HD2_AmpSVT4Pro`, `Agoura_AmpAmpegSVT`, `HD2_AmpSVBeastBrt`, `HD2_AmpSVBeastNrm`):**
   - `UltraLo` boosts sub-lows with a subtle mid cut; `UltraHi` adds string snap; `MidFreq` steps midrange center frequency; on `HD2_AmpSVT4Pro`, engage `EQ: true` whenever dialing the 9-band Graphic EQ (`33Hz–8kHz`).
6. **Marshall JCM800 2203 & Silver Jubilee (`HD2_AmpBrit2203`, `Agoura_AmpBrit2203MV`, `Agoura_AmpBritJujube`):**
   - `InputType` (`High` vs. `Low`) adds or bypasses the extra JCM800 gain stage; `Chan` on `Agoura_AmpBritJujube` selects Rhythm, Rhythm Clip (diode), or Lead; `TonestackSel` switches tone-stack voicing.
7. **Orange OR80 (`HD2_AmpMandarin80`):**
   - `FAC` (6-position Frequency Attenuation Control) switches input coupling capacitors from tight/lean lows to massive fuzz-ready bass.
8. **Diezel VH4, ENGL Fireball & Peavey 5150 / Invective (`HD2_AmpDasBenzinLead`, `HD2_AmpDasBenzinMega`, `HD2_AmpANGLMeteor`, `HD2_AmpPVPanama`, `HD2_AmpPVVitriolClean`, `HD2_AmpPVVitriolCrunch`, `HD2_AmpPVVitriolLead`):**
   - Use `Deep` (VH4) or `Resonance` (5150) for controlled power-amp cabinet thump without muddying pre-distortion `Bass`; use `MidBoost` (Fireball) for lead cut; balance `PreGain` vs. `PostGain` on Invective channels.
9. **Fender AB763 & Bassman Platforms (`Agoura_AmpUSDoubleBlack`, `Agoura_AmpUSLuxeBlack`, `Agoura_AmpUSDripBass`, `Agoura_AmpUSTweedman`, `HD2_AmpUSSuperVib`, `Agoura_AmpUS5WTweed`, `HD2_AmpUSDripmanNorm`):**
   - Match `Bright`/`NrmBright`/`VibBright` to pickup warmth; blend `BrightDrive` and `NormalDrive` on jumped Tweed/Bassman channels; use `BasDeep` for bass-channel girth.
10. **Mesa Lone Star & Soldano SLO-100 (`HD2_AmpCaliTexasCh2`, `Agoura_AmpSolid100`):**
    - Balance cascaded `Drive 1` + `Drive 2` and `TS Shape` (Normal/Thick/Thicker) on `HD2_AmpCaliTexasCh2`; use `NrmBright` on `Agoura_AmpSolid100` Normal channel for chime.
11. **Bass Preamp & Head Flagships (`Agoura_AmpAgua751`, `HD2_AmpAgua51`, `HD2_AmpAguaSledge`, `HD2_AmpGCougar800`, `HD2_AmpWoodyBlue`, `HD2_AmpDelSol300`, `HD2_AmpBusyOneCh1`, `HD2_AmpBusyOneCh2`, `HD2_AmpBusyOneJump`):**
    - Use `Deep`/`Bright` (Aguilar), `Contour` (GK 800RB / Sunn Coliseum 300), `Variamp` + `TuningFork` fuzz (Acoustic 360), and `Input Pad` + `Limiter`/`Threshold` (Pearce BC-1).
12. **Boutique & Classic Multi-Input Amps (`Agoura_AmpMatchstick30`, `HD2_AmpMatchstickCh1`, `HD2_AmpMatchstickCh2`, `HD2_AmpMatchstickJump`, `Agoura_AmpEssexTB30CC`, `Agoura_AmpWhoWatt103`, `HD2_AmpArchetypeClean`, `HD2_AmpCartographer`, `HD2_AmpFullertonBrt`, `HD2_AmpFullertonJump`, `HD2_AmpFullertonNrm`, `HD2_AmpGrammaticoBrt`, `HD2_AmpGrammaticoJump`, `HD2_AmpGrammaticoNrm`, `HD2_AmpDividedDuo`, `HD2_AmpVoltageQueen`):**
    - Blend jumped channel drives (`DriveBright`/`DriveNorm`, `Ch1Drive`/`Ch2Drive`, `BrtDrv`/`NrmDrv`, `Drive 1`/`Drive 2`) to voice treble attack against midrange body; use `BrightSW`/`Bright1`/`Bright2` at lower gain for shimmer.
