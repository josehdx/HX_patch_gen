// [hx-param-researcher-v5-7j-s3]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const getArg = (f, fallback = "") => {
  const i = args.indexOf(f);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};

const REPO_ROOT = process.cwd();
const TARGET = (getArg("--target", "all") || "all").toLowerCase(); // amps | fx | all
const INCLUDE_L6 = hasFlag("--include-line6-originals");
const REFRESH = hasFlag("--refresh");
const DRY_RUN = hasFlag("--dry-run");
const SEARCH_ONLY = hasFlag("--search-only");
const NO_DESKTOP = hasFlag("--no-desktop");
const QUIET = hasFlag("--quiet");
const OVERWRITE = hasFlag("--overwrite");
const APPLY_DRAFT = getArg("--apply-draft", "");
const KNOWLEDGE_FILE = path.resolve(
  REPO_ROOT,
  getArg("--knowledge-file", path.join("lib", "data", "hx-param-knowledge.json"))
);
const OUT_OVERRIDE = getArg("--out", "");
const PROVIDER_ARG = (getArg("--provider", SEARCH_ONLY ? "none" : "auto") || "auto").toLowerCase();
const MODEL_ARG = getArg("--model", "");
const LM_URL = (getArg("--lm-url", process.env.LM_STUDIO_BASE_URL || "http://127.0.0.1:1234/v1") || "http://127.0.0.1:1234/v1").replace(/\/+$/, "");
const rawLimit = Number(getArg("--limit", "12"));
const LIMIT = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : 12;

function log(msg = "") {
  if (!QUIET) console.log(msg);
}

function loadEnvFiles() {
  for (const fname of [".env.local", ".env"]) {
    const fpath = path.join(REPO_ROOT, fname);
    if (!fs.existsSync(fpath)) continue;
    const raw = fs.readFileSync(fpath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function applyDraftToKnowledge(draftPath) {
  const absDraft = path.resolve(draftPath);
  if (!fs.existsSync(absDraft)) {
    throw new Error(`Draft file not found: ${absDraft}`);
  }
  if (!fs.existsSync(KNOWLEDGE_FILE)) {
    throw new Error(`Knowledge file not found: ${KNOWLEDGE_FILE}`);
  }
  const draft = JSON.parse(fs.readFileSync(absDraft, "utf8"));
  const knowledge = JSON.parse(fs.readFileSync(KNOWLEDGE_FILE, "utf8"));
  knowledge.models = knowledge.models && typeof knowledge.models === "object" ? knowledge.models : {};
  knowledge.sharedAmpParams = knowledge.sharedAmpParams && typeof knowledge.sharedAmpParams === "object" ? knowledge.sharedAmpParams : {};
  knowledge.sharedFxParams = knowledge.sharedFxParams && typeof knowledge.sharedFxParams === "object" ? knowledge.sharedFxParams : {};

  const items = Array.isArray(draft.results) ? draft.results : Array.isArray(draft.entries) ? draft.entries : [];
  let added = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    if (item.approved === false) {
      skipped++;
      continue;
    }
    const models = Array.isArray(item.models) ? item.models : [];
    const proposed = item.proposedParams && typeof item.proposedParams === "object" ? item.proposedParams : {};
    for (const [pName, rawNote] of Object.entries(proposed)) {
      if (typeof rawNote !== "string") continue;
      const cleanNote = rawNote.replace(/\s+/g, " ").trim().slice(0, 180);
      if (!cleanNote || /^TODO\b/i.test(cleanNote)) {
        skipped++;
        continue;
      }
      for (const mId of models) {
        if (typeof mId !== "string" || !mId.trim()) continue;
        if (!knowledge.models[mId] || typeof knowledge.models[mId] !== "object") {
          knowledge.models[mId] = {};
        }
        const existing = knowledge.models[mId][pName];
        if (existing && !OVERWRITE) {
          skipped++;
        } else {
          knowledge.models[mId][pName] = cleanNote;
          if (existing) updated++;
          else added++;
        }
      }
    }
  }

  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const backupPath = path.join(os.tmpdir(), `hx_param_knowledge_backup_${stamp}.json`);
  fs.copyFileSync(KNOWLEDGE_FILE, backupPath);
  fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(knowledge, null, 2) + "\n", "utf8");

  log("============================================================");
  log(` Applied parameter research draft -> ${KNOWLEDGE_FILE}`);
  log(` Added: ${added} | Updated: ${updated} | Skipped: ${skipped} | Backup: ${backupPath}`);
  log("============================================================");
  return { added, updated, skipped, backupPath };
}

function ensureAuditReport(kind) {
  const relJson = path.join("logs", "audit", kind === "amps" ? "amp_coverage_latest.json" : "fx_coverage_latest.json");
  const absJson = path.join(REPO_ROOT, relJson);
  const shScript = path.join(REPO_ROOT, "scripts", kind === "amps" ? "audit-amp-coverage.sh" : "audit-fx-coverage.sh");
  const needRun = REFRESH || !fs.existsSync(absJson);
  if (needRun && fs.existsSync(shScript)) {
    const shArgs = [shScript, "--no-desktop", "--quiet"];
    if (!INCLUDE_L6) shArgs.push("--skip-line6-originals");
    execFileSync("bash", shArgs, { cwd: REPO_ROOT, stdio: "pipe" });
  }
  if (!fs.existsSync(absJson)) return null;
  return JSON.parse(fs.readFileSync(absJson, "utf8"));
}

function buildSearchQueries(group) {
  const hw = String(group.hardware || "").replace(/\s+/g, " ").trim();
  const sampleParams = (group.missingParams || []).slice(0, 5).join(" ");
  const kindWord = group.kind === "amps" ? "guitar amp" : `${group.category || "guitar effect"} pedal`;
  return [
    `"${hw}" owner's manual controls ${sampleParams}`.trim(),
    `Line 6 Helix "${hw}" ${sampleParams} parameters helixhelp OR fluidsolo`.trim(),
    `${hw} ${kindWord} ${sampleParams} controls explained`.trim(),
  ];
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function searchWeb(query) {
  const tavilyKey = (process.env.TAVILY_API_KEY || "").trim();

  // Tier 1: Keyed Tavily Search (Bearer auth)
  if (tavilyKey) {
    try {
      const resp = await fetchWithTimeout("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tavilyKey}`,
        },
        body: JSON.stringify({
          query,
          search_depth: "basic",
          max_results: 5,
          include_answer: false,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const items = Array.isArray(data?.results) ? data.results : [];
        if (items.length > 0) {
          return {
            engine: "tavily-keyed",
            snippets: items.map((r) => ({
              title: String(r.title || "").slice(0, 140),
              url: String(r.url || ""),
              content: String(r.content || "").replace(/\s+/g, " ").trim().slice(0, 600),
            })),
          };
        }
      }
    } catch {}
  }

  // Tier 2: Tavily Keyless Search fallback (zero-key access mode)
  try {
    const resp = await fetchWithTimeout("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Tavily-Access-Mode": "keyless",
      },
      body: JSON.stringify({
        query,
        search_depth: "basic",
        max_results: 3,
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      const items = Array.isArray(data?.results) ? data.results : [];
      if (items.length > 0) {
        return {
          engine: "tavily-keyless",
          snippets: items.map((r) => ({
            title: String(r.title || "").slice(0, 140),
            url: String(r.url || ""),
            content: String(r.content || "").replace(/\s+/g, " ").trim().slice(0, 600),
          })),
        };
      }
    }
  } catch {}

  // Tier 3: DuckDuckGo HTML fallback
  try {
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const resp = await fetchWithTimeout(ddgUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      },
    });
    if (resp.ok) {
      const html = await resp.text();
      const snippets = [];
      const linkRe = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      const snipRe = /<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>|<div[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/div>/gi;
      const links = [...html.matchAll(linkRe)];
      const snips = [...html.matchAll(snipRe)];
      const stripHtml = (s) =>
        s
          .replace(/<[^>]+>/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&quot;/g, '"')
          .replace(/&#x27;/g, "'")
          .replace(/\s+/g, " ")
          .trim();
      for (let i = 0; i < Math.min(links.length, 5); i++) {
        let rawHref = links[i][1] || "";
        const uddg = /[?&]uddg=([^&]+)/.exec(rawHref);
        if (uddg) {
          try { rawHref = decodeURIComponent(uddg[1]); } catch {}
        }
        const title = stripHtml(links[i][2] || "");
        const content = stripHtml(snips[i]?.[1] || snips[i]?.[2] || "");
        if (title || content) {
          snippets.push({ title: title.slice(0, 140), url: rawHref, content: content.slice(0, 600) });
        }
      }
      if (snippets.length > 0) {
        return { engine: "duckduckgo", snippets };
      }
    }
  } catch {}

  return { engine: "none", snippets: [] };
}

async function resolveSynthesisConfig() {
  if (PROVIDER_ARG === "none" || SEARCH_ONLY) return { provider: "none", model: "" };

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  const openaiKey = (process.env.OPENAI_API_KEY || "").trim();

  if (PROVIDER_ARG === "gemini" || (PROVIDER_ARG === "auto" && geminiKey)) {
    if (!geminiKey) return { provider: "none", model: "" };
    return { provider: "gemini", model: MODEL_ARG || process.env.GEMINI_MODEL || "gemini-3.8-flash" };
  }
  if (PROVIDER_ARG === "openai" || (PROVIDER_ARG === "auto" && openaiKey)) {
    if (!openaiKey) return { provider: "none", model: "" };
    return { provider: "openai", model: MODEL_ARG || process.env.OPENAI_MODEL || "gpt-5-mini" };
  }
  if (PROVIDER_ARG === "local" || PROVIDER_ARG === "auto") {
    try {
      const resp = await fetchWithTimeout(`${LM_URL}/models`, {}, 3000);
      if (resp.ok) {
        const data = await resp.json();
        const firstId = MODEL_ARG || data?.data?.[0]?.id || "";
        if (firstId) return { provider: "local", model: firstId };
      }
    } catch {}
  }
  return { provider: "none", model: "" };
}

function extractJsonObject(text) {
  const cleaned = String(text || "").replace(/```json\s*/gi, "").replace(/```/g, "").trim();
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first < 0 || last <= first) return null;
  try {
    return JSON.parse(cleaned.slice(first, last + 1));
  } catch {
    return null;
  }
}

async function synthesizeParamNotes(group, snippets, synthCfg) {
  if (synthCfg.provider === "none" || snippets.length === 0) return {};

  const evidence = snippets
    .slice(0, 8)
    .map((s, idx) => `[${idx + 1}] ${s.title} (${s.url})\n${s.content}`)
    .join("\n\n");

  const prompt = [
    `You are documenting Line 6 Helix / Stadium ${group.kind === "amps" ? "amp" : "FX"} parameters for real hardware "${group.hardware}" (models: ${group.models.join(", ")}).`,
    `Write a concise, factual <=140-character tooltip note for EACH of these exact parameter names: ${JSON.stringify(group.missingParams)}.`,
    `Base notes strictly on the real hardware behavior shown in the web excerpts below. Return ONLY valid JSON mapping parameter name -> concise string (omit any parameter you cannot verify).`,
    "",
    "Web Excerpts:",
    evidence,
  ].join("\n");

  try {
    if (synthCfg.provider === "gemini") {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(synthCfg.model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
          }),
        },
        45000
      );
      if (resp.ok) {
        const data = await resp.json();
        const txt = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
        return extractJsonObject(txt) || {};
      }
    } else if (synthCfg.provider === "openai" || synthCfg.provider === "local") {
      const base = synthCfg.provider === "openai" ? "https://api.openai.com/v1" : LM_URL;
      const key = synthCfg.provider === "openai" ? (process.env.OPENAI_API_KEY || "").trim() : "local-llm";
      const resp = await fetchWithTimeout(
        `${base}/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: synthCfg.model,
            temperature: 0.2,
            messages: [
              { role: "system", content: "Return ONLY a valid JSON object mapping exact parameter names to concise <=140-char descriptions." },
              { role: "user", content: prompt },
            ],
          }),
        },
        60000
      );
      if (resp.ok) {
        const data = await resp.json();
        const txt = data?.choices?.[0]?.message?.content || "";
        return extractJsonObject(txt) || {};
      }
    }
  } catch {}
  return {};
}

async function main() {
  loadEnvFiles();

  if (APPLY_DRAFT) {
    applyDraftToKnowledge(APPLY_DRAFT);
    process.exit(0);
  }

  const queue = [];
  if (TARGET === "amps" || TARGET === "all") {
    const ampRep = ensureAuditReport("amps");
    for (const g of ampRep?.hardwareGapGroups ?? []) {
      if (!INCLUDE_L6 && /line\s*6\s+original/i.test(g.hardware || "")) continue;
      queue.push({ kind: "amps", category: "amp", ...g });
    }
  }
  if (TARGET === "fx" || TARGET === "all") {
    const fxRep = ensureAuditReport("fx");
    for (const g of fxRep?.hardwareGapGroups ?? []) {
      if (!INCLUDE_L6 && /line\s*6\s+original/i.test(g.hardware || "")) continue;
      queue.push({ kind: "fx", ...g });
    }
  }

  const selected = queue.slice(0, LIMIT);
  const synthCfg = DRY_RUN ? { provider: "dry-run", model: "" } : await resolveSynthesisConfig();

  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const logsAuditDir = path.join(REPO_ROOT, "logs", "audit");
  fs.mkdirSync(logsAuditDir, { recursive: true });
  const latestDraftPath = path.join(logsAuditDir, "param_research_draft_latest.json");
  let desktopDraftPath = "";
  if (!NO_DESKTOP) {
    const deskDir = process.env.HX_DESKTOP || path.join(os.homedir(), "Desktop");
    if (fs.existsSync(deskDir)) {
      desktopDraftPath = path.join(deskDir, `hx_param_research_draft_${stamp}.json`);
    }
  }

  const results = [];
  let interrupted = false;

  const writeDraft = (status) => {
    const payload = {
      timestamp: new Date().toISOString(),
      status,
      dryRun: DRY_RUN,
      target: TARGET,
      includeLine6Originals: INCLUDE_L6,
      synthesis: synthCfg,
      totalGapGroupsAvailable: queue.length,
      selectedCount: selected.length,
      completedCount: results.length,
      howToApply: "Review/edit proposedParams below, set approved: false on any item to skip, then run: scripts/research-missing-params.sh --apply-draft <this-file.json>",
      results,
    };
    const serialized = JSON.stringify(payload, null, 2) + "\n";
    fs.writeFileSync(latestDraftPath, serialized, "utf8");
    if (desktopDraftPath) {
      fs.writeFileSync(desktopDraftPath, serialized, "utf8");
    }
    if (OUT_OVERRIDE) {
      const absOut = path.resolve(OUT_OVERRIDE);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, serialized, "utf8");
    }
    return payload;
  };

  const onSig = (sig, code) => {
    if (interrupted) return;
    interrupted = true;
    writeDraft("interrupted");
    log(`\n[INTERRUPTED ${sig}] Saved partial research draft (${results.length}/${selected.length}) to ${desktopDraftPath || latestDraftPath}`);
    process.exit(code);
  };
  process.on("SIGINT", () => onSig("SIGINT", 130));
  process.on("SIGTERM", () => onSig("SIGTERM", 143));

  log("============================================================");
  log(` HX_patch_gen Web Parameter Researcher (target=${TARGET}, dryRun=${DRY_RUN}, synth=${synthCfg.provider}${synthCfg.model ? `/${synthCfg.model}` : ""})`);
  log(` Gap Queue: ${selected.length}/${queue.length} hardware group(s) selected (Line 6 Originals: ${INCLUDE_L6 ? "included" : "skipped"})`);
  log("============================================================");

  for (let i = 0; i < selected.length; i++) {
    if (interrupted) break;
    const g = selected[i];
    const queries = buildSearchQueries(g);
    if (DRY_RUN) {
      results.push({
        approved: false,
        kind: g.kind,
        category: g.category || "other",
        hardware: g.hardware,
        models: g.models,
        missingParams: g.missingParams,
        queries,
        searchEngines: [],
        sourceUrls: [],
        proposedParams: Object.fromEntries((g.missingParams || []).map((p) => [p, `TODO: research ${p} for ${g.hardware}`])),
      });
      continue;
    }

    log(`\n[${i + 1}/${selected.length}] Researching "${g.hardware}" (${g.models.length} model(s), ${g.missingParams.length} missing param(s))...`);
    const allSnippets = [];
    const enginesUsed = new Set();
    const seenUrls = new Set();

    for (const q of queries.slice(0, 2)) {
      const res = await searchWeb(q);
      if (res.engine !== "none") enginesUsed.add(res.engine);
      for (const s of res.snippets) {
        if (s.url && seenUrls.has(s.url)) continue;
        if (s.url) seenUrls.add(s.url);
        allSnippets.push(s);
      }
    }

    const rawProposed = await synthesizeParamNotes(g, allSnippets, synthCfg);
    const filteredProposed = {};
    for (const pName of g.missingParams) {
      const v = rawProposed?.[pName];
      if (typeof v === "string" && v.trim()) {
        filteredProposed[pName] = v.replace(/\s+/g, " ").trim().slice(0, 160);
      }
    }

    results.push({
      approved: Object.keys(filteredProposed).length > 0,
      kind: g.kind,
      category: g.category || "other",
      hardware: g.hardware,
      models: g.models,
      missingParams: g.missingParams,
      queries,
      searchEngines: [...enginesUsed],
      sourceUrls: allSnippets.map((s) => s.url).filter(Boolean).slice(0, 8),
      snippets: allSnippets.slice(0, 4),
      proposedParams: filteredProposed,
    });

    log(`  -> sources=${allSnippets.length} (${[...enginesUsed].join(",") || "none"}) | drafted=${Object.keys(filteredProposed).length}/${g.missingParams.length} params`);
    writeDraft("running");
  }

  writeDraft("completed");
  log("\n============================================================");
  log(` RESEARCH COMPLETE: ${results.length}/${selected.length} hardware group(s) processed`);
  log(` Repo Latest Draft : ${latestDraftPath}`);
  if (desktopDraftPath) log(` Desktop Draft     : ${desktopDraftPath}`);
  if (OUT_OVERRIDE) log(` Custom Out        : ${path.resolve(OUT_OVERRIDE)}`);
  log("============================================================");
}

main().catch((err) => {
  console.error("[ERROR]", err?.message || err);
  process.exit(1);
});
