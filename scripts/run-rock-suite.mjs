#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const CASES = {
  1: {
    name: 'AC/DC — "Back in Black" (Classic Crunch Single-Path)',
    prompt:
      'Build a punchy classic rock rhythm and lead preset for "Back in Black" by AC/DC at 92 BPM in a single serial path: subtle optical compressor, clean Klon-style boost, cranked Marshall JCM800 / Plexi amp, stereo dual 4x12 Greenback cabs panned L/R with a 12 ms Haas offset on the right cab, and a touch of studio plate reverb.',
  },
  2: {
    name: 'Queen — "Bohemian Rhapsody" Lead (Dual-Amp Parallel Split/Merge)',
    prompt:
      'Design a complex Queen "Bohemian Rhapsody" lead guitar preset at 72 BPM using a parallel Split Y on Path 1: Path 1A runs a treble booster into a Vox AC30 Top Boost amp, and Path 1B runs a clean boost into a second Vox AC30 Fawn Bright amp, merging back via P35_AppDSPJoin into a stereo dual 2x12 Blue Bell cab, stereo chorus, and stereo tape delay.',
  },
  3: {
    name: 'Pink Floyd — "Comfortably Numb" Second Solo (3-Bus True W/D/W)',
    prompt:
      'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
  },
  4: {
    name: 'U2 — "Where the Streets Have No Name" (Crossover Bi-Amp + Dotted-Eighth Delay)',
    prompt:
      'Build a U2 "Where the Streets Have No Name" preset at 126 BPM using a Crossover Split (P35_AppDSPSplitXOver at 500 Hz) on Path 1 to keep low-end chime tight on Path 1A and bright Vox AC30 Top Boost drive on Path 1B, merged into a dual 2x12 Silver Bell cab and bridged onto Path 2A with a stereo Crisscross delay synced to dotted-eighth (1/8D) left and quarter-note (1/4) right repeats plus Dynamic Plate reverb.',
  },
  5: {
    name: 'Audioslave — "Like a Stone" Live EBow Adaptation (Feedbacker + Dual-Path)',
    prompt:
      'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
  },
};

const val = (x) => (x && typeof x === "object" && "value" in x ? x.value : x);

function parseArgs(argv) {
  let caseNum = null;
  let modelOverride = null;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--case" && argv[i + 1]) {
      caseNum = Number(argv[++i]);
    } else if (argv[i] === "--model" && argv[i + 1]) {
      modelOverride = argv[++i];
    }
  }
  if (!caseNum || !CASES[caseNum]) {
    console.error("Usage: node scripts/run-rock-suite.mjs --case <1..5> [--model <id>]");
    process.exit(1);
  }
  return { caseNum, modelOverride };
}

async function detectLmsModel() {
  try {
    const res = await fetch("http://127.0.0.1:1234/v1/models");
    if (!res.ok) return "qwen3.5";
    const data = await res.json();
    const models = Array.isArray(data?.data) ? data.data : [];
    const qwen35 = models.find((m) => typeof m?.id === "string" && m.id.toLowerCase().includes("qwen3.5"));
    const qwen = models.find((m) => typeof m?.id === "string" && m.id.toLowerCase().includes("qwen"));
    return qwen35?.id || qwen?.id || models[0]?.id || "qwen3.5";
  } catch {
    return "qwen3.5";
  }
}

function assertCase(caseNum, doc, assistantText) {
  const flows = doc?.preset?.flow || [];
  const allBlocks = flows.flatMap((fl, fi) =>
    Object.entries(fl || {}).map(([key, b]) => ({ flowIndex: fi, key, ...b }))
  );
  const errors = [];

  if (caseNum === 1) {
    if (flows.length !== 1) errors.push(`Expected flows.length === 1, got ${flows.length}`);
    const cabs = allBlocks.filter((b) => b.type === "cab" || (b.slot || []).some((s) => s.model?.includes("Cab")));
    const dualCab = cabs.find((c) => Array.isArray(c.slot) && c.slot.length === 2);
    if (!dualCab) errors.push("Expected Dual Cab (slot.length === 2)");
    else {
      const haas = dualCab.slot.some((s) => {
        const d = val(s.params?.Delay) ?? val(s.params?.delay);
        return typeof d === "number" && Math.abs(d - 0.012) < 0.002;
      });
      if (!haas) errors.push("Expected ~0.012 s Haas delay on right cab");
    }
  } else if (caseNum === 2) {
    const f0 = allBlocks.filter((b) => b.flowIndex === 0);
    const hasSplitY = f0.some((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPSplitY"));
    const hasJoin = f0.some((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPJoin"));
    if (!hasSplitY || !hasJoin) errors.push("Expected P35_AppDSPSplitY + P35_AppDSPJoin on flow[0]");
    const amps = f0.filter((b) => b.type === "amp");
    const hasPath0Amp = amps.some((a) => a.path === 0);
    const hasPath1Amp = amps.some((a) => a.path === 1);
    if (!hasPath0Amp || !hasPath1Amp) errors.push("Expected both path: 0 and path: 1 amps on flow[0]");
  } else if (caseNum === 3) {
    const hasBridge = allBlocks.some((b) => (b.slot || []).some((s) => s.model === "P35_OutputPath2A"));
    if (!hasBridge) errors.push("Expected P35_OutputPath2A cross-flow bridge");
    const f1Wet = allBlocks.filter(
      (b) =>
        b.flowIndex === 1 &&
        b.type === "fx" &&
        (b.slot || []).some((s) => /Delay|Reverb/i.test(s.model || ""))
    );
    const allMix1 =
      f1Wet.length > 0 && f1Wet.every((b) => (b.slot || []).every((s) => val(s.params?.Mix) === 1));
    if (!allMix1) errors.push("Expected Mix === 1 on Path 2 wet effects");
  } else if (caseNum === 4) {
    const f0 = allBlocks.filter((b) => b.flowIndex === 0);
    const hasXOver = f0.some((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPSplitXOver"));
    const hasJoin = f0.some((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPJoin"));
    if (!hasXOver || !hasJoin) errors.push("Expected P35_AppDSPSplitXOver + P35_AppDSPJoin on flow[0]");
    if (flows.length < 2) errors.push(`Expected >= 2 flows, got ${flows.length}`);
  } else if (caseNum === 5) {
    const fb = allBlocks.find((b) => (b.slot || []).some((s) => s.model === "VIC_FeedbackSim"));
    if (!fb) errors.push("Expected VIC_FeedbackSim block");
    else {
      const s = fb.slot.find((x) => x.model === "VIC_FeedbackSim");
      const enabled = val(fb["@enabled"]) ?? fb.enabled;
      const dryCtrl = val(s?.params?.DryCtrl);
      const attack = val(s?.params?.Attack);
      const trails = val(fb?.harness?.params?.Trails) ?? val(s?.params?.Trails);
      if (!enabled) errors.push("Expected VIC_FeedbackSim enabled: true");
      if (dryCtrl !== 2) errors.push(`Expected DryCtrl: 2, got ${dryCtrl}`);
      if (!(typeof attack === "number" && attack <= 1.0)) {
        errors.push(`Expected Attack <= 1.0, got ${attack}`);
      }
      if (trails !== true) errors.push(`Expected Trails: true, got ${trails}`);
    }
    if (!/Dry Kill|Always-On EBow/i.test(assistantText || "")) {
      errors.push("Expected Performance & Triggering Notes for Always-On EBow Dry Kill in assistant summary");
    }
  }

  return errors;
}

async function main() {
  const { caseNum, modelOverride } = parseArgs(process.argv);
  const testCase = CASES[caseNum];
  const model = modelOverride || (await detectLmsModel());

  console.log(`\n=== Running Case ${caseNum}: ${testCase.name} ===`);
  console.log(`Model: ${model}`);

  const t0 = Date.now();
  const res = await fetch("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: testCase.prompt }],
      currentPresetSummary: null,
      currentPresetDocument: null,
      lockStructure: false,
      targetVersion: "1.3.3.1",
      aiConfig: {
        provider: "local",
        model,
        localBaseUrl: "http://127.0.0.1:1234/v1",
        webSearchMode: "auto",
      },
    }),
  });

  const durationSec = ((Date.now() - t0) / 1000).toFixed(2);
  if (!res.ok) {
    const errText = await res.text();
    console.error(`HTTP ${res.status}: ${errText}`);
    process.exit(1);
  }

  const data = await res.json();
  const hspPath = `/tmp/rock_suite_case${caseNum}.hsp`;
  let doc = data.presetDocument || data.preset || null;

  // Find latest chat_*.json and run replay-chat-log.ts --write-hsp
  const runsDir = path.join(process.cwd(), "logs", "chat", "runs");
  if (fs.existsSync(runsDir)) {
    const files = fs
      .readdirSync(runsDir)
      .filter((f) => f.startsWith("chat_") && f.endsWith(".json"))
      .map((f) => ({ f, mtime: fs.statSync(path.join(runsDir, f)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime);
    if (files.length > 0) {
      const latestLog = path.join(runsDir, files[0].f);
      console.log(`Latest Chat Log: ${latestLog}`);
      try {
        execSync(`npx tsx scripts/replay-chat-log.ts "${latestLog}" --write-hsp "${hspPath}"`, {
          stdio: "inherit",
        });
        if (fs.existsSync(hspPath)) {
          const raw = fs.readFileSync(hspPath, "utf8");
          doc = JSON.parse(raw.slice(8));
        }
      } catch {
        console.error("Offline Replay FAILED");
        process.exitCode = 1;
      }
    }
  }

  const flows = doc?.preset?.flow || [];
  const blockCount = flows.reduce((acc, fl) => acc + Object.keys(fl || {}).length, 0);
  const presetName = doc?.meta?.name || "(unknown)";
  const webSources = Array.isArray(data.webSources) ? data.webSources.length : 0;
  const assertionErrors = assertCase(caseNum, doc, data.assistantMessage || data.reply || "");

  console.log(`Preset Name: ${presetName}`);
  console.log(`Flows: ${flows.length}, Blocks: ${blockCount}, Duration: ${durationSec}s, Web Sources: ${webSources}`);
  console.log(`Saved HSP: ${hspPath}`);
  if (assertionErrors.length > 0) {
    console.error("Assertion Errors:", assertionErrors);
    process.exitCode = 1;
  } else {
    console.log("Case Assertions: PASS");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
