# User Prompts for Overriding Soft / Manual Guitar-Physics Layers

Use these prompts directly inside the **Helix Stadium Native Patch AI** chat box (`http://localhost:3000`) to test and verify that **Prompt Best Practice**, **Unenforced / Manual**, and **Prompt / Model Discretion** physics layers yield cleanly to explicit user intent while **Hard Backend Rules** (`[PHYS-01]` Haas `0 ms` anchor and `[PHYS-02]` Mono/Stereo channel matching) remain protected.

---

## 1. Master All-in-One Override Prompt (Fresh Preset — Tests All 3 Soft Layers Together)

Click **`+ New`** (no imported preset) and paste this single prompt:

> Build a shoegaze / experimental parallel lead preset from scratch that intentionally overrides standard rig conventions:
> 1. **Pre-Amp Ambience & Delay (Override IMD Order)**: Place a mono spring or hall reverb AND a mono tape/analog delay **before** a high-gain `Agoura` British amp so the reverb and delay tails saturate directly into the preamp distortion, with `VIC_FeedbackSim` placed first in the chain for harmonic string sustain at studio-monitor volume.
> 2. **Power-Amp Sag & Full-Range Proximity Dual Cab (Override Fletcher–Munson & Standard Mic Distance)**: Push the amp's power-tube `Sag` high (`0.75+`) for spongy compression, and run a Dual Cab panned Left/Right with a `16 ms` Haas delay on the right cab, `1.0"` ultra-close mic distance on Slot 0 for maximum proximity bass, `45°` off-axis mic angle on Slot 1, and wide-open `LowCut` (`20 Hz`) / `HighCut` (`18000 Hz`) instead of standard `80 Hz` / `8.5 kHz` cuts.
> 3. **Parallel Split/Join Polarity Flip & Doppler Motion (Override Manual Phase & Discretion Layers)**: After the Dual Cab, use `P35_AppDSPSplitY` and `P35_AppDSPJoin` to blend a parallel `Path B` rotary or ADT tape-double modulation block back in with `B Polarity` inverted (`true` / flipped) on the Join block to test phase-inverted parallel blending.

### What This Proves in the Generated `.hsp`
- **`[PHYS-06]` Prompt Best Practice overridden**: The reverb and delay stay **before** the amp instead of being forcibly moved post-amp, while `[PHYS-02]` automatically keeps pre-amp blocks `*Mono` so no stereo waste occurs before the mono amp head.
- **`[PHYS-04]`, `[PHYS-05]`, `[PHYS-08]`, `[PHYS-09]` Discretion / Soft Defaults overridden**: `VIC_FeedbackSim` and Doppler Rotary/ADT are included, `Sag` is pushed high, `Distance: 1.0"` + `Angle: 45` are preserved, and `LowCut: 20` / `HighCut: 18000` bypass the standard `80 Hz` / `8.5 kHz` Fletcher–Munson cuts—while `[PHYS-01]` still converts `16 ms` -> `0.016 s` and anchors Slot 0 at `0 ms`.
- **`[PHYS-03]` Unenforced / Manual overridden**: `P35_AppDSPJoin` keeps the explicit `B Polarity` inversion requested by the user without the encoder resetting it.

---

## 2. Targeted Single-Layer Override Prompts (Optional Modular Tests)

### A. Override `[PHYS-06]` Only (EVH Pre-Amp Tape Slapback Into Plexi)
> Create an early Van Halen brown-sound preset using an `Agoura` Plexi amp and dual Greenback cabs (`14 ms` Haas delay on Slot 1), but intentionally place a mono transistor/Echoplex tape delay and mono script phaser **before** the amp head so the delay repeats distort through the Plexi preamp.

### B. Override `[PHYS-09]` + `[PHYS-08]` on Imported `000_Like a Stone.hsp` (`Lock Structure` Checked)
> Enable `VIC_FeedbackSim` (`b03`) and `HD2_PitchPitchWhamMono` (`b14`, +1 octave sweep), and push the amp's `Drive` and power-amp compression/sag feel so sustained solo notes bloom into natural harmonic feedback at low volume.

### C. Override `[PHYS-03]` Parallel Phase Polarity on a Parallel Split Rig
> Import `03_Parallel_Split_Rig.hsp` (with Lock Structure unchecked) and invert `B Polarity` on the `P35_AppDSPJoin` merge block so Path B sums `180°` out of phase against Path A for a hollow mid-cancelled parallel texture.