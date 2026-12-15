#!/usr/bin/env node
/**
 * HX_patch_gen Automated 11-Case Preset Creation & Validation Suite
 * Replaces the legacy 5-preset rock suite with:
 *   Case  1: Multi-path Split & Merge routing preset
 *   Case  2: Santana — Black Magic Woman solo
 *   Case  3: Peter Green / Fleetwood Mac — Black Magic Woman 1st solo (0:59–1:20) [Out-of-Phase audit]
 *   Case  4: Peter Green / Fleetwood Mac — Black Magic Woman 2nd solo (1:22–1:43) [Out-of-Phase audit]
 *   Case  5: Steve Vai — For the Love of God
 *   Case  6: Eric Clapton (Cream) — Woman Tone
 *   Case  7: Yngwie Malmsteen — Far Beyond the Sun
 *   Case  8: Los Lobos — Canción del Mariachi
 *   Case  9: EBow effect emulation
 *   Case 10: Natural feedback simulation
 *   Case 11: Slash — Welcome to the Jungle
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
function getArg(flag, fallback = "") {
  const idx = args.indexOf(flag);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}

// [hx-final-polish-s1-rock-suite]
const APP_URL = (getArg("--url", process.env.HX_APP_URL || "http://localhost:3000")).replace(/\/$/, "");
const PROVIDER = getArg("--provider", process.env.HX_PROVIDER || "local");
const MODEL = getArg("--model", process.env.HX_MODEL || "");
const LM_URL =
  getArg("--lm-url", "") ||
  getArg("--base-url", "") ||
  process.env.HX_LM_URL ||
  "http://127.0.0.1:1234/v1";
const WEB_MODE = getArg("--web", process.env.HX_WEB_MODE || "auto");
const TARGET_VERSION = getArg("--version", process.env.HX_TARGET_VERSION || "1.4.0");
const CASES_FILTER =
  getArg("--cases", "") ||
  getArg("--case", "") ||
  process.env.HX_CASES ||
  "";
const rawTimeoutMs = Number(getArg("--timeout-ms", process.env.HX_TIMEOUT_MS || "600000"));
const TIMEOUT_MS = Number.isFinite(rawTimeoutMs) && rawTimeoutMs >= 5000 ? rawTimeoutMs : 600000;

const TEST_CASES = [
  {
    num: 1,
    id: "routing_split_merge",
    title: "Multi-Path Signal Routing (Splits & Merge)",
    prompt:
      "Create a guitar preset involving multiple signal paths with a Split Y and Merge block: run an overdrive and main amp+cab on Path A, a parallel ambient stereo delay and lush reverb on Path B (100% wet), and merge them cleanly back together.",
    expectSplitMerge: true,
    auditOutOfPhase: false,
  },
  {
    num: 2,
    id: "santana_bmw_solo",
    title: "Santana — Black Magic Woman Solo",
    prompt: "Create a tone similar to Black Magic Woman solo by Santana.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 3,
    id: "peter_green_bmw_solo1",
    title: "Peter Green / Fleetwood Mac — Black Magic Woman 1st Solo (0:59–1:20)",
    prompt:
      "Create a tone similar to Black Magic Woman 1st solo by Peter Green / Fleetwood Mac (0:59 to 1:20).",
    expectSplitMerge: false,
    auditOutOfPhase: true,
  },
  {
    num: 4,
    id: "peter_green_bmw_solo2",
    title: "Peter Green / Fleetwood Mac — Black Magic Woman 2nd Solo (1:22–1:43)",
    prompt:
      "Create a tone similar to Black Magic Woman 2nd solo by Peter Green / Fleetwood Mac (1:22 to 1:43).",
    expectSplitMerge: false,
    auditOutOfPhase: true,
  },
  {
    num: 5,
    id: "steve_vai_ftlog",
    title: "Steve Vai — For the Love of God",
    prompt: "Create a tone similar to For the Love of God by Steve Vai.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 6,
    id: "clapton_cream_woman_tone",
    title: "Eric Clapton (Cream) — Woman Tone",
    prompt: "Create a tone similar to the Woman Tone that Eric Clapton used on Cream.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 7,
    id: "malmsteen_far_beyond_the_sun",
    title: "Yngwie Malmsteen — Far Beyond the Sun",
    prompt: "Create a tone similar to Far Beyond the Sun by Malmsteen.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 8,
    id: "los_lobos_cancion_del_mariachi",
    title: "Los Lobos — Canción del Mariachi",
    prompt: "Create a tone similar to Canción del Mariachi by Los Lobos.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 9,
    id: "ebow_emulation",
    title: "EBow Effect Emulation",
    prompt: "Create a tone that emulates an EBow effect.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 10,
    id: "natural_feedback_simulation",
    title: "Natural Feedback Simulation",
    prompt: "Create a tone that simulates natural feedback.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
  {
    num: 11,
    id: "slash_welcome_to_the_jungle",
    title: "Slash — Welcome to the Jungle",
    prompt: "Create a tone similar to Slash tone in Welcome to the Jungle.",
    expectSplitMerge: false,
    auditOutOfPhase: false,
  },
];

function selectCases(filterStr) {
  if (!filterStr.trim()) return TEST_CASES;
  const wanted = new Set(
    filterStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  return TEST_CASES.filter(
    (c) => wanted.has(String(c.num)) || wanted.has(c.id)
  );
}

function extractHsp(resJson) {
  const cand =
    resJson?.hsp ||
    resJson?.generatedHsp ||
    resJson?.preset ||
    resJson?.outputPreset;
  if (!cand) return { raw: null, doc: null };
  if (typeof cand === "string" && cand.includes("{")) {
    const raw = cand.startsWith("rpshnosj") ? cand : "rpshnosj" + cand.slice(cand.indexOf("{"));
    try {
      return { raw, doc: JSON.parse(raw.slice(raw.indexOf("{"))) };
    } catch {
      return { raw, doc: null };
    }
  }
  if (typeof cand === "object") {
    let raw = null;
    for (const k of ["hspString", "content", "hsp", "raw", "hspContent", "serialized"]) {
      if (typeof cand[k] === "string" && cand[k].includes("{")) {
        raw = cand[k].startsWith("rpshnosj") ? cand[k] : "rpshnosj" + cand[k].slice(cand[k].indexOf("{"));
        break;
      }
    }
    const doc =
      cand.document && typeof cand.document === "object"
        ? cand.document
        : cand.preset && cand.meta
          ? cand
          : raw
            ? (() => {
                try {
                  return JSON.parse(raw.slice(raw.indexOf("{")));
                } catch {
                  return null;
                }
              })()
            : null;
    if (doc && !raw) raw = "rpshnosj" + JSON.stringify(doc, null, 2);
    return { raw, doc };
  }
  return { raw: null, doc: null };
}

function inspectPreset(doc, replyText, tc) {
  const flows = doc?.preset?.flow;
  if (!Array.isArray(flows) || flows.length === 0) {
    return { ok: false, reason: "Missing or empty preset.flow[]" };
  }
  const blocks = [];
  let hasSplit = false;
  let hasMerge = false;
  let hasPhaseOrNotch = false;

  for (const fl of flows) {
    if (!fl || typeof fl !== "object") continue;
    for (const blk of Object.values(fl)) {
      if (!blk || typeof blk !== "object") continue;
      if (blk.type === "split") hasSplit = true;
      if (blk.type === "merge" || blk.type === "join") hasMerge = true;
      if (blk.type !== "input" && blk.type !== "output") {
        const models = Array.isArray(blk.slot) ? blk.slot.map((s) => s?.model || "").join("+") : "";
        blocks.push(`${blk.type}:${models}`);
        const blob = JSON.stringify(blk).toLowerCase();
        if (
          blob.includes("polarity") ||
          blob.includes("phase") ||
          blob.includes("invert") ||
          blob.includes("parametric") ||
          blob.includes("notch") ||
          blob.includes("10band")
        ) {
          hasPhaseOrNotch = true;
        }
      }
    }
  }

  if (blocks.length === 0) {
    return { ok: false, reason: "Preset contains zero processing blocks" };
  }
  if (tc.expectSplitMerge && !(hasSplit && hasMerge)) {
    return {
      ok: false,
      reason: `Expected Split & Merge routing (hasSplit=${hasSplit}, hasMerge=${hasMerge})`,
    };
  }

  let oopNote = "";
  if (tc.auditOutOfPhase) {
    const mentionedOop = /out[\s-]of[\s-]phase|flipped magnet|polarity|phase[\s-]cancel|hollow|nasal/i.test(
      replyText || ""
    );
    oopNote = `outOfPhaseMentioned=${mentionedOop}, phaseOrEqBlock=${hasPhaseOrNotch}`;
  }

  return {
    ok: true,
    flowCount: flows.length,
    blockCount: blocks.length,
    hasSplit,
    hasMerge,
    oopNote,
    presetName: doc?.meta?.name || "(unnamed)",
  };
}

async function resolveModel() {
  if (MODEL) return MODEL;
  if (PROVIDER === "anthropic") return "claude-sonnet-4-6";
  if (PROVIDER === "openai") return "gpt-5-mini";
  if (PROVIDER !== "local") return "gemini-3.5-flash-lite";
  try {
    const r = await fetch(`${LM_URL.replace(/\/$/, "")}/models`, {
      signal: AbortSignal.timeout(3000),
    });
    if (r.ok) {
      const j = await r.json();
      const ids = (j?.data || [])
        .filter((m) => String(m?.type || "").toLowerCase() !== "embedding")
        .map((m) => m?.id)
        .filter((id) => id && !/embed|nomic|phonon/i.test(id));
      if (ids.length > 0) return ids[0];
    }
  } catch {}
  return "qwen3.5";
}

async function main() {
  const selected = selectCases(CASES_FILTER);
  if (selected.length === 0) {
    console.error(`[ERROR] No test cases matched --cases "${CASES_FILTER}"`);
    process.exit(1);
  }

  const activeModel = await resolveModel();
  console.log("============================================================");
  console.log(`  HX Patch Gen 11-Case Automated Suite (${selected.length}/${TEST_CASES.length} selected)`);
  console.log(`  App: ${APP_URL} | Provider: ${PROVIDER} | Model: ${activeModel} | Web: ${WEB_MODE}`);
  console.log("============================================================");

  const results = [];
  let passed = 0;

  for (const tc of selected) {
    const t0 = Date.now();
    console.log(`\n[CASE ${tc.num}/${TEST_CASES.length}] ${tc.title}`);
    console.log(`  Prompt: ${tc.prompt}`);

    const payload = {
      provider: PROVIDER,
      model: activeModel,
      localBaseUrl: LM_URL,
      targetVersion: TARGET_VERSION,
      lockStructure: false,
      webSearchMode: WEB_MODE,
      aiConfig: {
        provider: PROVIDER,
        model: activeModel,
        apiKey: PROVIDER === "local" ? "local-llm" : "",
        localBaseUrl: LM_URL,
        webSearchMode: WEB_MODE,
      },
      messages: [{ role: "user", content: tc.prompt }],
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const resp = await fetch(`${APP_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
      if (!resp.ok) {
        const errText = await resp.text();
        console.error(`  [FAIL] Case ${tc.num} HTTP ${resp.status} (${elapsedSec}s): ${errText.slice(0, 300)}`);
        results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: `HTTP ${resp.status}` });
        continue;
      }

      const resJson = await resp.json();
      const replyText = resJson?.message || resJson?.reply || resJson?.assistantMessage || "";
      const { raw, doc } = extractHsp(resJson);
      if (!raw || !doc) {
        console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): No valid .hsp returned in response.`);
        results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: "No .hsp returned" });
        continue;
      }

      const outFile = path.join("/tmp", `rock_suite_case_${tc.num}_${tc.id}.hsp`);
      fs.writeFileSync(outFile, raw, "utf8");

      const check = inspectPreset(doc, replyText, tc);
      if (!check.ok) {
        console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${check.reason}`);
        results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: check.reason, file: outFile });
        continue;
      }

      passed++;
      console.log(
        `  [PASS] Case ${tc.num} (${elapsedSec}s) -> "${check.presetName}" | flows=${check.flowCount} blocks=${check.blockCount} | saved=${outFile}`
      );
      if (check.oopNote) {
        console.log(`  [OUT-OF-PHASE AUDIT] Case ${tc.num}: ${check.oopNote}`);
      }
      results.push({ case: tc.num, id: tc.id, ok: true, elapsedSec, ...check, file: outFile });
    } catch (err) {
      clearTimeout(timer);
      const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
      console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${err?.message || err}`);
      results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: String(err?.message || err) });
    }
  }

  const summaryPath = "/tmp/rock_suite_summary.json";
  fs.writeFileSync(summaryPath, JSON.stringify({ total: selected.length, passed, results }, null, 2), "utf8");
  console.log("\n============================================================");
  console.log(`  SUITE SUMMARY: ${passed}/${selected.length} PASSED | Report: ${summaryPath}`);
  console.log("============================================================");
  process.exit(passed === selected.length ? 0 : 1);
}

main();
