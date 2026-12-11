# ESP32-S3 Multi-FX Firmware — 5-Stage Live-Rig QA Audit Prompts

> **Usage Note:** Send these prompts sequentially (Stage 1 $\rightarrow$ Stage 5) in the same session. Before starting Stage 1 or Stage 2, ensure the repository files (including `AUDIT_RULES.md`, `HARDWARE_REF.md`, `platformio.ini`, and `src/`) are attached or loaded in context.

---

## Stage 1 — System Architecture, Task Pinning, I2S/DMA & RTOS Priorities

```text
Act as a Senior Embedded Systems Engineer and strict QA Auditor specializing in ESP32-S3 RTOS audio applications. I need you to audit a C++ multi-fx guitar pedal project. 

Here are the strict rules for this audit:
1. Target Hardware: Focus EXCLUSIVELY on the ESP32-S3 LilyGO T-display variant (using BoardHAL.h LilyGO paths and DisplayManager.h). Ignore any files, macros, or routing related to the "Banana leaf" variant (BananaHardware.h).
2. Scope Constraint: Audit ONLY for issues that will cause catastrophic failures during live performance (e.g., hard crashes, watchdog timeouts (WDT), kernel panics, audio thread deadlocks, DMA underflows, and race conditions). 
3. Exclusions: Completely ignore "Knob/Editor mode" or "Saving screens." These are not live performance states. Ignore UI cosmetic bugs. 
4. Zero Hallucinations: Base your findings ONLY on the provided codebase. If a potential issue depends on external libraries (like TFT_eSPI or NimBLE) assume the library behaves as standard, but focus on how our application code interacts with it.
5. Workflow: We will do this in stages. Do not generate the final report yet. 

For this first stage, review the overall system architecture, specifically SystemBootloader.h, main.cpp, AudioTask.h, and I2SManager.h. Look for fatal flaws in task pinning, I2S/DMA initialization, and RTOS task priorities. 

Reply with a brief summary of your architectural findings, and then end your response exactly with: "Stage 1 complete. Please provide Prompt 2 to analyze Concurrency and Race Conditions."
```

---

## Stage 2 — Concurrency, Lock Invariants & Cross-Core Race Conditions

```text
Proceed to Stage 2: Concurrency, Lock Invariants, and Cross-Core Race Conditions.

Keep all strict rules from Stage 1 active (TARGET_LILYGO only, live-performance catastrophic failures only, ignore Knob/Editor mode and Saving screens, zero hallucinations, do not generate the final report yet). Also enforce the false-positive exclusions in AUDIT_RULES.md (FP-01 through FP-06) if loaded in context.

For Stage 2, audit cross-core state synchronization between Core 0 (AudioDSPTask at Priority 20) and Core 1 (loopTask, LUTUpdateTask, NimBLE callbacks, TinyUSB/Control_Surface threads, and USB_MSC_Task). Inspect:
- src/core/SystemState.h & src/core/SystemState.cpp
- src/core/SpinlockGuard.h
- src/core/SystemActions.h
- src/dsp/LUTTask.h & src/dsp/LUTManager.h
- src/control/MidiRouter.h, src/control/MidiHandler.h, src/control/InputManager.h, & src/control/PedalManager.h

Specifically hunt for:
1. Spinlock violations: Any blocking call, FreeRTOS delay, Serial/UART write, NVS/flash access, NimBLE TX, I2S call, or heap allocation occurring inside `CriticalSectionGuard` (`MidiRouter::paramMux`), or any path where Core 0 attempts to acquire a lock.
2. Double-buffer & pointer swap hazards: Memory-ordering flaws, torn reads, or race conditions in the `dspStates[2]` / `dspActiveState` / `dspAckCommit` commit handshake and the `pitchLutBufferA`/`B` -> `activePitchLUT` swap.
3. Park/Resume barrier deadlocks: Any path in `executeLatencyCycle()`, `executeSampleRateCycle()`, or `executeModeSwitch()` where `dsp_is_paused` -> `dsp_ack_parked && lut_ack_parked` can deadlock, race with another task unpausing DSP, or leave I2S/DSP permanently muted or uninitialized.
4. Unvalidated indices: Any MIDI CC, pedal ADC, or mode index written on Core 1 and used as an array/buffer offset without bounds clamping.

Reply with a brief summary of your concurrency findings (citing exact file paths, function names, and verbatim code snippets), and then end your response exactly with: "Stage 2 complete. Please provide Prompt 3 to analyze Memory, DSP Math, and Cache/SIMD Safety."
```

---

## Stage 3 — Memory Allocation, DSP Pipeline, Alignment & SIMD Safety

```text
Proceed to Stage 3: Memory Allocation, DSP Pipeline, Alignment, and SIMD Safety.

Keep all strict rules from Stage 1 active (TARGET_LILYGO only, live-performance catastrophic failures only, ignore Knob/Editor mode and Saving screens, zero hallucinations, do not generate the final report yet).

For Stage 3, audit the real-time audio signal chain, buffer management, and ESP32-S3 SIMD/FPU execution on Core 0. Inspect:
- src/dsp/AudioBufferManager.h
- src/dsp/AudioPipeline.h
- src/dsp/DSPEngine.h
- src/dsp/effects/MonoPolyTracker.h
- All effect headers in src/dsp/effects/ (FX_Whammy.h, FX_Freeze.h, FX_Feedback.h, FX_Harmony.h, FX_Capo.h, FX_Synth.h, FX_Pad.h, FX_Chorus.h, FX_Swell.h, FX_Vibrato.h)

Specifically hunt for:
1. LoadProhibited / StoreProhibited / OOB panics: Ring-buffer wrap-around bugs, negative modulo arithmetic, pitch-shift read-head/grain-span overruns at both 48 kHz and 96 kHz (especially across 96kHz <-> 48kHz sample-rate transitions and `freezeLength`), or LUT index overflows.
2. Unchecked allocations & alignment faults: Any `heap_caps_aligned_alloc` / `malloc` / `ps_malloc` buffer missing a `nullptr` check before dereference on Core 0, or any buffer passed to `lib/esp-dsp` (`dsps_*`) lacking strict 16-byte alignment (`LoadStoreAlignment` panic).
3. Stack overflow & heap fragmentation: Large local arrays on `AudioDSPTask` (32 KB static stack) or `LUTUpdateTask` (12 KB static stack), or hidden dynamic allocations (`new`, `malloc`, `String`, `std::vector`) inside the live audio block or MIDI/BLE hot paths.
4. NaN / Inf propagation & core starvation: Unprotected divide-by-zero, `sqrtf(negative)`, unstable biquad coefficients (`VectorBiquadS3`), or denormal/feedback runaway under `-ffast-math` / `-Ofast` that permanently corrupts delay lines or spikes Core 0 past the 666 us block budget (64 frames @ 96 kHz).

Reply with a brief summary of your DSP and memory findings (citing exact file paths, function names, and verbatim code snippets), and then end your response exactly with: "Stage 3 complete. Please provide Prompt 4 to analyze Peripherals, Wireless/USB, Flash XIP, and Hardware Power Rails."
```

---

## Stage 4 — Peripherals, BLE/USB Callbacks, Flash XIP Cache & Power Rails

```text
Proceed to Stage 4: Peripherals, Wireless/USB Callbacks, Flash XIP Cache, and Hardware Power Rails.

Keep all strict rules from Stage 1 active (TARGET_LILYGO only, live-performance catastrophic failures only, ignore Knob/Editor mode and Saving screens, zero hallucinations, do not generate the final report yet). Cross-check hardware behavior against HARDWARE_REF.md if provided.

For Stage 4, audit how peripheral drivers, asynchronous RTOS tasks, flash operations, and LilyGO T-Display-S3 hardware rails interact during live operation. Inspect:
- src/hardware/BoardHAL.h
- src/hardware/PowerManager.h
- src/hardware/BluetoothManager.h
- src/hardware/USBMscManager.h
- src/system/DisplayManager.h
- src/system/FirmwareManager.h, src/system/SettingsManager.h, src/system/TelemetryManager.h, & src/system/SerialMonitor.h

Specifically hunt for:
1. NimBLE & TinyUSB callback races: Disconnect/reconnect TOCTOU races (`onConnect`, `onDisconnect`, `pedalNotifyCallback`, `onResult`, `onWrite`) dereferencing dangling `NimBLEClient*` or `NimBLERemoteCharacteristic*` pointers while `BluetoothManager::process()` runs in `loop()`, queue overflows in `bleMidiQueue`, or blocking calls inside BLE/USB callbacks.
2. Flash XIP Cache-Disabled panics: Any raw SPI flash erase/write (`USBMscManager` FATFS sector flushes, `FirmwareManager`, or `Preferences`/NVS writes) executing while `AudioDSPTask` (IRAM/flash) or `LUTUpdateTask` or an unparked ISR can access cached flash/PSRAM, or ownership conflicts over `dsp_is_paused` (`msc_paused_dsp` vs. other pause callers).
3. LilyGO T-Display-S3 hardware & pin collisions:
   - UART0 (`Serial0`) writes or re-initialization colliding with Mode 0 I2S `MCLK`/`BCLK` on `GPIO 43` / `GPIO 44`.
   - Standby / wake bugs in `goToLightSleep()`, `turnScreenOff()`, and `turnScreenOn()`: `GPIO 15` (`PWR_EN`, diode-ORed with USB `VBUS`) vs. `GPIO 38` (`TFT_BL` / `AW9364DNR` backlight enable), ST7789 panel state after `V3V` rail cut on battery, `BAT_ADC` (`GPIO 4`) reads while `GPIO 15` is LOW, or ADC/I2S DMA failing to resume cleanly on wake.
   - `TFT_eSPI` 8-bit parallel bus access from any task other than `loopTask`.

Reply with a brief summary of your peripheral and hardware findings (citing exact file paths, function names, and verbatim code snippets), and then end your response exactly with: "Stage 4 complete. Please provide Prompt 5 to generate the Final Consolidated Live-Rig Audit Report."
```

---

## Stage 5 — Final Consolidated Live-Rig Audit Report & Triage

```text
Proceed to Stage 5: Final Consolidated Live-Rig Audit Report.

Synthesize all verified findings from Stages 1 through 4 into the final engineering audit report. Deduplicate overlapping findings and discard any speculative issue that lacks a concrete, reachable trigger path in `TARGET_LILYGO` during live performance (or that falls under Knob/Editor mode, Saving screens, cosmetic UI, or AUDIT_RULES.md FP-01..FP-06 safe behaviors).

Sort all confirmed vulnerabilities strictly by severity:
- **P0-Crash**: Deterministic or triggerable panic/abort (Guru Meditation Error, LoadProhibited/StoreProhibited, LoadStoreAlignment, nullptr dereference, OOB write, XIP cache-disabled fault, heap corruption).
- **P1-Freeze**: Deadlock, infinite spin, Task WDT / Interrupt WDT reset, permanent audio mute/DSP park hang, or failed wake/I2S recovery.
- **P2-Risk**: Confirmed race condition, LilyGO schematic/power-rail control bug, audio/state corruption, or live-session resource leak.

For EVERY confirmed finding, use this exact template:
1. **[ID & Severity]** — Short descriptive title
2. **Location & Context** — File path, class/function symbol, core/task/priority context, and a verbatim 3-8 line code quote from the codebase.
3. **Live-Stage Trigger & Failure Mechanism** — Exact sequence of events while playing/switching/connecting on stage that triggers the failure, and the resulting ESP32-S3 hardware/RTOS fault.
4. **Minimal Production Fix** — Concrete, drop-in C++ fix that resolves the root cause without breaking the Core 0 real-time audio budget.

End the report with a concise **Live-Gig Readiness Verdict** (`GO` / `NO-GO` until P0/P1 items are patched) and a prioritized patch checklist.
```