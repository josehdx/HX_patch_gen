#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";

function postChatJson(urlString, payload, timeoutMs = 900_000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlString);
    const body = Buffer.from(JSON.stringify(payload), "utf8");
    const req = http.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || 80,
        path: `${u.pathname}${u.search}`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": body.length,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const rawText = Buffer.concat(chunks).toString("utf8");
          const status = res.statusCode || 0;
          resolve({ status, ok: status >= 200 && status < 300, rawText });
        });
      }
    );
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`POST ${urlString} timed out after ${timeoutMs}ms`));
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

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

const DEFAULT_LMS_BASE_URL = process.env.HX_LMS_BASE_URL || "http://127.0.0.1:1235/v1";

function parseArgs(argv) {
  let caseNum = null;
  let modelOverride = null;
  let lmsBaseUrl = DEFAULT_LMS_BASE_URL;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--case" && argv[i + 1]) {
      caseNum = Number(argv[++i]);
    } else if (argv[i] === "--model" && argv[i + 1]) {
      modelOverride = argv[++i];
    } else if (argv[i] === "--base-url" && argv[i + 1]) {
      lmsBaseUrl = argv[++i];
    } else if (argv[i] === "--port" && argv[i + 1]) {
      lmsBaseUrl = `http://127.0.0.1:${argv[++i]}/v1`;
    }
  }
  if (!caseNum || !CASES[caseNum]) {
    console.error("Usage: node scripts/run-rock-suite.mjs --case <1..5> [--model <id>] [--base-url <url>] [--port <port>]");
    process.exit(1);
  }
  return { caseNum, modelOverride, lmsBaseUrl };
}

async function detectLmsModel(lmsBaseUrl) {
  try {
    const res = await fetch(`${lmsBaseUrl}/models`);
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

  // All Cases (1..5): Require at least 1 active C63_OutputHost and zero Output blocks at positions 1..12
  const hostOutputs = allBlocks.filter((b) => (b.slot || []).some((s) => s.model === "C63_OutputHost"));
  if (hostOutputs.length === 0) {
    errors.push("Expected at least 1 active C63_OutputHost output block");
  }
  const midFlowOutputs = allBlocks.filter(
    (b) =>
      b.position >= 1 &&
      b.position <= 12 &&
      (b.slot || []).some((s) => /^(?:P35|C63)_Output/.test(s.model || ""))
  );
  if (midFlowOutputs.length > 0) {
    errors.push(`Found Output blocks at processing positions 1..12: ${midFlowOutputs.map((b) => b.key).join(",")}`);
  }

  if (caseNum === 1) {
    if (flows.length !== 1) errors.push(`Expected flows.length === 1, got ${flows.length}`);
    const f0 = allBlocks.filter((b) => b.flowIndex === 0);
    const ampIdx = f0.find((b) => b.type === "amp")?.position ?? 99;
    const preAmpNonMono = f0.filter(
      (b) => b.type === "fx" && b.position < ampIdx && (b.slot || []).some((s) => !String(s.model || "").endsWith("Mono"))
    );
    if (preAmpNonMono.length > 0) errors.push("Expected pre-amp FX to end in Mono");
    const cabs = f0.filter((b) => b.type === "cab" || (b.slot || []).some((s) => s.model?.includes("Cab")));
    const dualCab = cabs.find((c) => Array.isArray(c.slot) && c.slot.length === 2);
    if (!dualCab) errors.push("Expected Dual Cab (slot.length === 2)");
    else {
      const p0 = val(dualCab.slot[0]?.params?.Pan);
      const p1 = val(dualCab.slot[1]?.params?.Pan);
      const d0 = val(dualCab.slot[0]?.params?.Delay) ?? 0;
      const d1 = val(dualCab.slot[1]?.params?.Delay);
      if (p0 !== 0 || p1 !== 1) errors.push(`Expected Dual Cab Pan 0 & 1, got ${p0} & ${p1}`);
      if (d0 !== 0 || !(typeof d1 === "number" && Math.abs(d1 - 0.012) < 0.002)) {
        errors.push(`Expected Dual Cab Delay 0 & ~0.012s, got ${d0} & ${d1}`);
      }
    }
    const hasStereoReverb = f0.some(
      (b) => b.type === "fx" && (b.slot || []).some((s) => /Reverb.*Stereo$/i.test(s.model || ""))
    );
    if (!hasStereoReverb) errors.push("Expected post-cab *Stereo reverb");
  } else if (caseNum === 2) {
    if (flows.length !== 1) errors.push(`Expected flows.length === 1, got ${flows.length}`);
    const f0 = allBlocks.filter((b) => b.flowIndex === 0);
    const inputs = f0.filter((b) => (b.slot || []).some((s) => s.model === "C63_InputHost"));
    if (inputs.length !== 1) errors.push(`Expected exactly 1 C63_InputHost on flow[0], got ${inputs.length}`);
    const splitBlk = f0.find((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPSplitY"));
    const joinBlk = f0.find((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPJoin"));
    if (!splitBlk || !joinBlk) errors.push("Expected P35_AppDSPSplitY + P35_AppDSPJoin on flow[0]");
    const amps = f0.filter((b) => b.type === "amp");
    const amp0 = amps.find((a) => a.path === 0);
    const amp1 = amps.find((a) => a.path === 1);
    if (!amp0 || !amp1) {
      errors.push("Expected both path: 0 and path: 1 amps on flow[0]");
    } else if (splitBlk && joinBlk) {
      if (!(amp0.position > splitBlk.position && amp0.position < joinBlk.position)) {
        errors.push(`Expected path: 0 amp inside Split..Join (${splitBlk.position}..${joinBlk.position}), got pos ${amp0.position}`);
      }
      if (!(amp1.position > splitBlk.position && amp1.position < joinBlk.position)) {
        errors.push(`Expected path: 1 amp inside Split..Join (${splitBlk.position}..${joinBlk.position}), got pos ${amp1.position}`);
      }
    }
    const cabs = f0.filter((b) => b.type === "cab");
    if (cabs.length !== 1 || !Array.isArray(cabs[0].slot) || cabs[0].slot.length !== 2) {
      errors.push(`Expected exactly 1 post-join Dual Cab on flow[0], got ${cabs.length} cab block(s)`);
    } else if (joinBlk && !(cabs[0].position > joinBlk.position)) {
      errors.push(`Expected Dual Cab after Join (pos > ${joinBlk.position}), got pos ${cabs[0].position}`);
    }
    const hasStereoChorus = f0.some((b) => joinBlk && b.position > joinBlk.position && (b.slot || []).some((s) => /Chorus.*Stereo$/i.test(s.model || "")));
    const hasStereoDelay = f0.some((b) => joinBlk && b.position > joinBlk.position && (b.slot || []).some((s) => /Delay.*Stereo$/i.test(s.model || "")));
    if (!hasStereoChorus || !hasStereoDelay) errors.push("Expected post-join *Stereo chorus + *Stereo delay");
  } else if (caseNum === 3) {
    if (flows.length !== 2) errors.push(`Expected flows.length === 2, got ${flows.length}`);
    if (hostOutputs.length !== 3) errors.push(`Expected 3 active C63_OutputHost outputs total, got ${hostOutputs.length}`);
    const offCenterHost = hostOutputs.filter((b) => val(b.slot?.[0]?.params?.pan) !== 0.5);
    if (offCenterHost.length > 0) {
      errors.push(`Expected all 3 W/D/W C63_OutputHost buses centered at pan=0.5, found ${offCenterHost.map((b) => `${b.flowIndex}:${b.key}=${val(b.slot?.[0]?.params?.pan)}`).join(",")}`);
    }
    const hasBridge = allBlocks.some(
      (b) => b.flowIndex === 0 && (b.slot || []).some((s) => /^P35_OutputPath2A/.test(s.model || ""))
    );
    if (!hasBridge) errors.push("Expected P35_OutputPath2A* bridge on flow[0]");
    const f1 = allBlocks.filter((b) => b.flowIndex === 1);
    const f1HasJoin = f1.some((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPJoin"));
    if (f1HasJoin) errors.push("Expected no P35_AppDSPJoin on flow[1] for 3-bus W/D/W");
    const f1Wet = f1.filter(
      (b) => b.type === "fx" && (b.slot || []).some((s) => /Delay|Reverb/i.test(s.model || ""))
    );
    const allMix1 = f1Wet.length > 0 && f1Wet.every((b) => (b.slot || []).every((s) => val(s.params?.Mix) === 1));
    if (!allMix1) errors.push("Expected Mix === 1 on all Path 2 delay/reverb slots");
  } else if (caseNum === 4) {
    const f0 = allBlocks.filter((b) => b.flowIndex === 0);
    const xoverBlk = f0.find((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPSplitXOver"));
    const joinBlk = f0.find((b) => (b.slot || []).some((s) => s.model === "P35_AppDSPJoin"));
    if (!xoverBlk || !joinBlk) errors.push("Expected P35_AppDSPSplitXOver + P35_AppDSPJoin on flow[0]");
    const amps = f0.filter((b) => b.type === "amp");
    if (!amps.some((a) => a.path === 0) || !amps.some((a) => a.path === 1)) {
      errors.push("Expected both path: 0 and path: 1 amp blocks on flow[0]");
    }
    const f0Cab = f0.find((b) => b.type === "cab");
    if (!f0Cab || (joinBlk && !(f0Cab.position > joinBlk.position))) {
      errors.push(`Expected shared Cab after P35_AppDSPJoin (pos > ${joinBlk?.position}), got pos ${f0Cab?.position}`);
    }
    if (flows.length < 2) errors.push(`Expected >= 2 flows, got ${flows.length}`);
    const f1 = allBlocks.filter((b) => b.flowIndex === 1);
    const hasCrisscross = f1.some((b) =>
      (b.slot || []).some((s) => {
        if (s.model !== "HD2_DelayCrissCrossStereo") return false;
        const s1 = val(s.params?.SyncSelect1);
        const s2 = val(s.params?.SyncSelect2);
        return (s1 === 6 && s2 === 8) || (s1 === 8 && s2 === 6);
      })
    );
    const hasDynPlate = f1.some((b) => (b.slot || []).some((s) => s.model === "VIC_DynPlateStereo"));
    if (!hasCrisscross) errors.push("Expected tempo-synced HD2_DelayCrissCrossStereo (SyncSelect 6 & 8) on flow[1]");
    if (!hasDynPlate) errors.push("Expected VIC_DynPlateStereo on flow[1]");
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
      if (!(typeof attack === "number" && attack <= 1.0)) errors.push(`Expected Attack <= 1.0, got ${attack}`);
      if (trails !== true) errors.push(`Expected Trails: true, got ${trails}`);
    }
    const dualCab = allBlocks.find((b) => b.type === "cab" && Array.isArray(b.slot) && b.slot.length === 2);
    if (!dualCab) errors.push("Expected Dual Cab (slot.length === 2)");
    else {
      const d1 = val(dualCab.slot[1]?.params?.Delay);
      if (!(typeof d1 === "number" && Math.abs(d1 - 0.018) < 0.002)) {
        errors.push(`Expected ~0.018s Haas delay on right cab, got ${d1}`);
      }
    }
    if (!/dry[-\s]*kill|always[-\s]*on\s+ebow/i.test(assistantText || "")) {
      errors.push("Expected assistant summary matching /dry[-\\s]*kill|always[-\\s]*on\\s+ebow/i");
    }
  }

  return errors;
}

async function main() {
  const { caseNum, modelOverride, lmsBaseUrl } = parseArgs(process.argv);
  const testCase = CASES[caseNum];
  const model = modelOverride || (await detectLmsModel(lmsBaseUrl));

  console.log(`\n=== Running Case ${caseNum}: ${testCase.name} ===`);
  console.log(`LM Studio URL: ${lmsBaseUrl}`);
  console.log(`Model: ${model}`);

  const t0 = Date.now();
  const res = await postChatJson("http://localhost:3000/api/chat", {
    messages: [{ role: "user", content: testCase.prompt }],
    currentPresetSummary: null,
    currentPresetDocument: null,
    lockStructure: false,
    targetVersion: "1.3.3.1",
    aiConfig: {
      provider: "local",
      model,
      localBaseUrl: lmsBaseUrl,
      webSearchMode: "auto",
    },
  });

  const durationSec = ((Date.now() - t0) / 1000).toFixed(2);
  if (!res.ok) {
    console.error(`HTTP ${res.status}: ${res.rawText}`);
    process.exit(1);
  }

  const data = JSON.parse(res.rawText);
  const hspPath = `/tmp/rock_suite_case${caseNum}.hsp`;
  let doc = data.hsp?.document || data.presetDocument || data.preset || null;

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
      } catch {
        console.error("Offline Replay FAILED");
        process.exitCode = 1;
      }
      if (fs.existsSync(hspPath)) {
        const raw = fs.readFileSync(hspPath, "utf8");
        doc = JSON.parse(raw.slice(8));
      }
    }
  }

  const flows = doc?.preset?.flow || [];
  const blockCount = flows.reduce((acc, fl) => acc + Object.keys(fl || {}).length, 0);
  const presetName = doc?.meta?.name || "(unknown)";
  const webSources = Array.isArray(data.sources)
    ? data.sources.length
    : Array.isArray(data.webSources)
      ? data.webSources.length
      : 0;
  const assistantText = data.message || data.assistantMessage || data.reply || "";
  const assertionErrors = assertCase(caseNum, doc, assistantText);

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
