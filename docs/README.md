# Reference Presets & Configuration Docs (`docs/`)

This directory stores the canonical Helix Stadium Native `.hsp` reference template, its companion human/AI-readable configuration record, and generated E2E verification presets.

## Canonical Template Pair (Read Together)

| File | Role |
| :--- | :--- |
| [`000_Like a Stone.hsp`](./000_Like%20a%20Stone.hsp) | Canonical Helix Stadium Native `.hsp` preset template (`rpshnosj` + JSON, `120.0 BPM`, `SNAPSHOT 6` / `activesnapshot = 5`). |
| [`helix_native_preset_configuration_000_like_a_stone.md`](./helix_native_preset_configuration_000_like_a_stone.md) | Authoritative plain-language record of every block, routing decision, stereo pan value, Haas cab delay, and stored parameter in `000_Like a Stone.hsp`. |

### Guidance for External AI Tools Reading This Repository

When inspecting or modifying `docs/000_Like a Stone.hsp` (or designing new presets modeled on it), read `docs/helix_native_preset_configuration_000_like_a_stone.md` alongside the `.hsp` file so you preserve its documented routing intent:

1. **Dual `Split Y` 2-Flow Architecture:** Flow 1 processes the mono pre-amp chain (`b01`–`b06`, `b14`), `HD2_AmpGSG100` (`b08`), Dual Cab (`b09`), and post-cab `HX2_EQParametricStereo` (`b13`, bypassed) before hitting **Flow 1 `Split Y` (`b11`, `P35_AppDSPSplitY`, `BalanceA = 0.5`, `BalanceB = 0.5`)**. Path 1A terminates at `C63_OutputHost` (`b10`, Dry Bus); Path 1B feeds Flow 2 via `P35_OutputPath2A` (`b07`).
2. **Stereo Width Origin (Dual Cab + Delay, Not Output Pan):** All four Output blocks (`0:b10`, `0:b07`, `1:b11`, `1:b05`) and both `Split Y` blocks (`0:b11`, `1:b04`) are intentionally centered (`0.5`). Stereo width comes from the **Dual Cab (`0:b09`)** (`slot[0]` `Pan = 0.0`, `Delay = 0.0 ms`, `Mic = 0`; `slot[1]` `Pan = 1.0`, `Delay = 0.018 s` / `18 ms` Haas offset, `Mic = 5`) and the **CrissCross Delay (`1:b14`)** (`PanA = 0.0`, `PanB = 1.0`).
3. **Stored Semi-Wet Flow 2 Template State:** Flow 2 (`1:b00` `C63_InputNone`) runs `HD2_Rotary122RotaryStereo` (`1:b06`, bypassed) and `HD2_TremoloOpticalTremStereo` (`1:b13`, enabled, `1/16` sync) ahead of **Flow 2 `Split Y` (`1:b04`)**, which splits to `VIC_ReverbRotatingStereo` (`1:b07`, enabled, `Mix = 0.457`, `-14.27 dB`, `Trails = true`) on Path 2A and `HD2_DelayCrissCrossStereo` (`1:b14`, bypassed, `Mix = 0.260`, `-1.80 dB`, `Trails = false`) on Path 2B. Converting the template to True Kill-Dry W/D/W requires only Flow 2 FX bypass/mix/level tweaks—Flow 1 and both `Split Y` blocks remain intact.

## Other Files in `docs/`

- `physics_layer_override_user_prompts.md` — Verification prompts testing soft guitar-physics overrides (`[PHYS-03..09]`) while preserving hard Haas (`0 ms`) and Mono/Stereo channel rules (`[PHYS-01..02]`).
- `preset_effect_couplings_and_recipes.md` — Runtime-loaded Markdown playbook of `000_Like a Stone` effect couplings, Poly Sustain manual-freeze rules, and Feedbacker/EBow recipes.
- `jinha_template_for_LM_studio` — Reference Jinja chat template for local LM Studio inference.
- `test-presets/` — Generated `.hsp` fixtures written and validated by `npm run verify` (`01_Agoura_Rock_SinglePath.hsp`, `02_DualCab_Ambient_Stereo.hsp`, `03_Parallel_Split_Rig.hsp`).
