#!/usr/bin/env bash
set -euo pipefail

# Auto-heal tracked .gitkeep placeholders if logs/ was manually wiped
_HX_SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
_HX_ROOT=$(dirname "${_HX_SCRIPT_DIR}")
mkdir -p "${_HX_ROOT}/logs/lms"
if [ ! -f "${_HX_ROOT}/logs/.gitkeep" ]; then
  touch "${_HX_ROOT}/logs/.gitkeep"
fi
if [ ! -f "${_HX_ROOT}/logs/lms/.gitkeep" ]; then
  touch "${_HX_ROOT}/logs/lms/.gitkeep"
fi

# ==============================================================================
# HX Patch Gen — LM Studio Qwen 3.5 Auto-Loader & Server Log Streamer
# Location: /Users/jose/Documents/Git/HX_patch_gen/scripts/run_lmstudio_qwen.sh
#
# Modes:
#   --auto           Unattended mode (used automatically by ~/Documents/hx_preflight.sh):
#                    Scans downloaded LM Studio models, selects Qwen 3.5 (preferring MLX on
#                    Apple Silicon), starts LM Studio server on :1234, streams server logs to
#                    logs/lms/{lms_server_<ts>.log, lms_server_latest.log}, and loads with
#                    --context-length 24576 (plus --gpu max for GGUF).
#   (default)        Interactive menu mode (pre-selects Qwen 3.5 on Enter, context 24576)
#                    with full logs/lms/ server log streaming and Enter/Ctrl+C cleanup.
#   --detach         Keep LM Studio + log streamer running on exit and write session state
#                    to --state-out <file> (used when supervised by hx_preflight.sh).
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HX_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LMS="${LMS_CLI:-${LMS_BIN:-$HOME/.lmstudio/bin/lms}}"
MODELS_ROOT="${LMS_MODELS_DIR:-$HOME/.lmstudio/models}"
LOG_DIR="${HX_LMS_LOG_DIR:-$HX_ROOT/logs/lms}"

AUTO_MODE=0
DETACH_MODE=0
CLOSE_GUI=1
MODEL_QUERY="${HX_LMS_MODEL_ID:-qwen3.5}"
CTX_LENGTH="${HX_LMS_CTX:-24576}"
LMS_PORT="${HX_LMS_PORT:-1234}"
CUSTOM_ID=""
STATE_OUT=""

usage() {
  cat <<EOF
Usage: $0 [--auto] [--model <pattern_or_key>] [--ctx <tokens>] [--port <port>] [--id <api_id>] [--detach] [--state-out <path>]

Options:
  --auto                Automatically select & load matching model (default query: ${MODEL_QUERY}, ctx: ${CTX_LENGTH})
  --interactive, -i     Force interactive numbered model menu
  --model <query>       Model substring/family or exact LM Studio key (default: ${MODEL_QUERY})
  --ctx <tokens>        Context length in tokens (default: ${CTX_LENGTH})
  --port <port>         LM Studio local HTTP port (default: ${LMS_PORT})
  --id <identifier>     Optional custom API model identifier passed to 'lms load --identifier'
  --keep-gui            Do not quit open LM Studio / Bionic GUI window before headless start
  --detach              Leave server & log streamer running on exit (for hx_preflight.sh orchestration)
  --state-out <file>    Write shell-sourceable session metadata (SELECTED_KEY, LMS_LOGGER_PID, LMS_LOG_FILE)
  -h, --help            Show this help message
EOF
}

while (( $# > 0 )); do
  case "$1" in
    --auto)            AUTO_MODE=1; shift ;;
    --interactive|-i)  AUTO_MODE=0; shift ;;
    --detach)          DETACH_MODE=1; shift ;;
    --keep-gui)        CLOSE_GUI=0; shift ;;
    --model)           MODEL_QUERY="${2:?Missing value for --model}"; shift 2 ;;
    --ctx)             CTX_LENGTH="${2:?Missing value for --ctx}"; shift 2 ;;
    --port)            LMS_PORT="${2:?Missing value for --port}"; shift 2 ;;
    --id|--identifier) CUSTOM_ID="${2:?Missing value for --id}"; shift 2 ;;
    --state-out)       STATE_OUT="${2:?Missing value for --state-out}"; shift 2 ;;
    -h|--help)         usage; exit 0 ;;
    *)
      echo "[ERROR] Unknown option: '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ ! -x "$LMS" ]]; then
  echo "[ERROR] LM Studio CLI not found at: $LMS" >&2
  exit 1
fi

if [[ ! "$CTX_LENGTH" =~ ^[0-9]+$ ]] || (( CTX_LENGTH < 512 )); then
  echo "[ERROR] Invalid context length: '$CTX_LENGTH' (must be integer >= 512)" >&2
  exit 1
fi

mkdir -p "$LOG_DIR"
TS="$(date '+%Y%m%d_%H%M%S')"
LMS_LOG_FILE="$LOG_DIR/lms_server_${TS}.log"
LMS_LATEST_LOG="$LOG_DIR/lms_server_latest.log"
LMS_LOGGER_PID=""
CLEANED_UP=0
SERVER_STARTED=0

stop_lms_logger() {
  if [[ -n "$LMS_LOGGER_PID" && "$LMS_LOGGER_PID" =~ ^[0-9]+$ ]]; then
    pkill -P "$LMS_LOGGER_PID" 2>/dev/null || true
    kill "$LMS_LOGGER_PID" 2>/dev/null || true
    wait "$LMS_LOGGER_PID" 2>/dev/null || true
    LMS_LOGGER_PID=""
  fi
  if [[ -f "$LMS_LOG_FILE" ]]; then
    printf ">>> [%s] LM Studio session closed\n" "$(date '+%Y-%m-%d %H:%M:%S')" >> "$LMS_LOG_FILE"
    if [[ ! "$LMS_LOG_FILE" -ef "$LMS_LATEST_LOG" ]]; then
      cp -f "$LMS_LOG_FILE" "$LMS_LATEST_LOG" 2>/dev/null || true
    fi
  fi
}

cleanup() {
  if (( CLEANED_UP == 1 || DETACH_MODE == 1 )); then
    return
  fi
  CLEANED_UP=1

  if (( SERVER_STARTED == 1 )); then
    echo ""
    echo "Unloading models and stopping LM Studio server..."
    "$LMS" unload --all 2>/dev/null || true
    "$LMS" server stop 2>/dev/null || pkill -f "$LMS server" 2>/dev/null || true
    "$LMS" daemon down 2>/dev/null || pkill -f "$LMS daemon" 2>/dev/null || true
    echo "LM Studio unloaded and stopped."
  fi
  stop_lms_logger
}

trap cleanup EXIT INT TERM

if (( CLOSE_GUI == 1 )) && pgrep -f "Bionic Helper|LM Studio Helper" >/dev/null 2>&1; then
  echo "Closing open LM Studio / Bionic GUI window to run strictly headless..."
  "$LMS" unload --all >/dev/null 2>&1 || true
  osascript -e 'tell application "Bionic" to quit' >/dev/null 2>&1 || true
  osascript -e 'tell application "LM Studio" to quit' >/dev/null 2>&1 || true
  for _ in 1 2 3 4 5; do
    pgrep -f "Bionic Helper|LM Studio Helper" >/dev/null 2>&1 || break
    sleep 1
  done
  "$LMS" daemon down >/dev/null 2>&1 || true
  sleep 1
fi

echo "Starting LM Studio daemon and scanning downloaded models..."
"$LMS" daemon up >/dev/null 2>&1 || true

LMS_JSON="$("$LMS" ls --llm --json 2>/dev/null || true)"

MODEL_KEYS=()
MODEL_FMTS=()
MODEL_LABELS=()
MODEL_SCORES=()
model_count=0
best_idx=-1
best_score=-1

while IFS=$'\t' read -r key fmt score label; do
  [[ -z "$key" ]] && continue
  MODEL_KEYS+=("$key")
  MODEL_FMTS+=("$fmt")
  MODEL_SCORES+=("$score")
  MODEL_LABELS+=("$label")
  if (( score > best_score )); then
    best_score="$score"
    best_idx="$model_count"
  fi
  model_count=$((model_count + 1))
done < <(
  LMS_RAW_JSON="$LMS_JSON" LMS_SCAN_DIR="$MODELS_ROOT" LMS_QUERY="$MODEL_QUERY" node -e '
    const fs = require("fs");
    const path = require("path");
    const os = require("os");

    const raw = (process.env.LMS_RAW_JSON || "").trim();
    const queryRaw = (process.env.LMS_QUERY || "qwen3.5").trim().toLowerCase();
    const norm = (s) => String(s || "").toLowerCase().replace(/[\s_-]+/g, "");
    const queryNorm = norm(queryRaw);
    const isQwen35Query = queryNorm === "qwen3.5" || queryNorm === "qwen35";

    function scoreCandidate(key, fmt) {
      const kLow = String(key || "").toLowerCase();
      const kNorm = norm(kLow);
      let matched = false;
      if (kLow === queryRaw) return 2000 + (fmt === "MLX" ? 100 : 0);
      if (kLow.includes(queryRaw) || kNorm.includes(queryNorm)) {
        matched = true;
      } else if (isQwen35Query && /qwen[\s_-]*3\.5/i.test(kLow)) {
        matched = true;
      }
      if (!matched) return 0;
      let s = 500;
      if (fmt === "MLX") s += 120;
      if (/instruct|coder|chat/i.test(kLow)) s += 30;
      if (/14b|15b|27b|32b|35b/i.test(kLow)) s += 15;
      return s;
    }

    let discovered = [];
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const items = Array.isArray(parsed) ? parsed : (parsed.models || parsed.llms || []);
        for (const m of items) {
          if (m.type && String(m.type).toLowerCase() === "embedding") continue;
          const key = m.modelKey || m.path || m.indexedModelIdentifier || m.key || m.id;
          if (!key) continue;
          const hint = `${m.format || ""} ${m.architecture || ""} ${m.path || ""} ${key}`.toLowerCase();
          const fmt = hint.includes("mlx") ? "MLX" : "GGUF";
          const size = typeof m.sizeBytes === "number" ? `${(m.sizeBytes / 1e9).toFixed(1)} GB` : "";
          const params = m.paramsString || m.params || "";
          const meta = [fmt, params, size].filter(Boolean).join(" · ");
          discovered.push({ key, fmt, label: `${key}  [${meta}]` });
        }
      } catch {}
    }

    if (discovered.length === 0) {
      const roots = [
        process.env.LMS_SCAN_DIR,
        path.join(os.homedir(), ".lmstudio", "models"),
        path.join(os.homedir(), ".cache", "lm-studio", "models"),
      ].filter(Boolean);

      const root = roots.find((r) => fs.existsSync(r));
      if (root) {
        const seen = new Set();
        function walk(dir) {
          let entries;
          try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
          const files = entries.filter((e) => e.isFile()).map((e) => e.name);

          if (files.includes("config.json") && files.some((f) => f.endsWith(".safetensors"))) {
            const rel = path.relative(root, dir);
            if (rel && !seen.has(rel)) {
              seen.add(rel);
              discovered.push({ key: rel, fmt: "MLX", label: `${rel}  [MLX]` });
            }
            return;
          }

          for (const f of files) {
            if (f.toLowerCase().endsWith(".gguf") && !f.toLowerCase().includes("mmproj")) {
              const rel = path.relative(root, path.join(dir, f));
              if (!seen.has(rel)) {
                seen.add(rel);
                discovered.push({ key: rel, fmt: "GGUF", label: `${rel}  [GGUF]` });
              }
            }
          }

          for (const e of entries) {
            if (e.isDirectory() && !e.name.startsWith(".")) {
              walk(path.join(dir, e.name));
            }
          }
        }
        walk(root);
      }
    }

    for (const d of discovered) {
      const sc = scoreCandidate(d.key, d.fmt);
      console.log(`${d.key}\t${d.fmt}\t${sc}\t${d.label}`);
    }
  '
)

if (( model_count == 0 )); then
  echo "[ERROR] No downloaded LLMs found via 'lms ls' or in $MODELS_ROOT" >&2
  "$LMS" daemon down 2>/dev/null || true
  exit 1
fi

SELECTED_KEY=""
SELECTED_FMT="MLX"

if (( AUTO_MODE == 1 )); then
  if (( best_score <= 0 || best_idx < 0 )); then
    echo "[ERROR] No downloaded LM Studio model matched '${MODEL_QUERY}'." >&2
    echo "Available downloaded models:" >&2
    for (( i = 0; i < model_count; i++ )); do
      printf "  - %s\n" "${MODEL_LABELS[$i]}" >&2
    done
    DETACH_MODE=0
    "$LMS" daemon down 2>/dev/null || true
    exit 1
  fi
  SELECTED_KEY="${MODEL_KEYS[$best_idx]}"
  SELECTED_FMT="${MODEL_FMTS[$best_idx]}"
  echo "[AUTO] Selected '${SELECTED_KEY}' (${SELECTED_FMT}) for query '${MODEL_QUERY}' (context=${CTX_LENGTH})"
else
  echo ""
  echo "Available LM Studio Models:"
  echo "------------------------------------------------------------"
  default_choice=""
  if (( best_score > 0 && best_idx >= 0 )); then
    default_choice="$((best_idx + 1))"
  fi
  for (( i = 0; i < model_count; i++ )); do
    marker=" "
    [[ "$((i + 1))" == "$default_choice" ]] && marker="*"
    printf " %s%2d) %s\n" "$marker" "$((i + 1))" "${MODEL_LABELS[$i]}"
  done
  echo "------------------------------------------------------------"

  prompt_hint="1-${model_count}"
  [[ -n "$default_choice" ]] && prompt_hint="${prompt_hint}, Enter for #${default_choice} (${MODEL_KEYS[$best_idx]})"
  while true; do
    read -r -p "Select a model [${prompt_hint}, or q to quit]: " choice
    choice="$(printf '%s' "${choice:-$default_choice}" | tr -d '[:space:]')"
    if [[ "$choice" == "q" || "$choice" == "Q" ]]; then
      DETACH_MODE=0
      "$LMS" daemon down 2>/dev/null || true
      echo "Cancelled."
      exit 0
    fi
    if [[ "$choice" =~ ^[0-9]+$ ]] && (( choice >= 1 && choice <= model_count )); then
      idx=$((choice - 1))
      SELECTED_KEY="${MODEL_KEYS[$idx]}"
      SELECTED_FMT="${MODEL_FMTS[$idx]}"
      break
    fi
    echo "Invalid choice. Enter a number between 1 and ${model_count}."
  done

  read -r -p "Context length [default: ${CTX_LENGTH}]: " ctx_input
  CTX_LENGTH="$(printf '%s' "${ctx_input:-$CTX_LENGTH}" | tr -d '[:space:]')"
  if [[ ! "$CTX_LENGTH" =~ ^[0-9]+$ ]] || (( CTX_LENGTH < 512 )); then
    echo "[ERROR] Invalid context length: '$CTX_LENGTH'" >&2
    DETACH_MODE=0
    "$LMS" daemon down 2>/dev/null || true
    exit 1
  fi

  read -r -p "Custom API identifier [Enter to keep default '${CUSTOM_ID:-$SELECTED_KEY}']: " cid_input
  CUSTOM_ID="$(printf '%s' "${cid_input:-$CUSTOM_ID}" | tr -d '[:space:]')"
fi

# Start live LM Studio server log streaming BEFORE server start & model load
printf ">>> [%s] Starting LM Studio server (port=%s, model=%s, fmt=%s, ctx=%s)\n" \
  "$(date '+%Y-%m-%d %H:%M:%S')" "$LMS_PORT" "$SELECTED_KEY" "$SELECTED_FMT" "$CTX_LENGTH" > "$LMS_LOG_FILE"
rm -f "$LMS_LATEST_LOG"
ln "$LMS_LOG_FILE" "$LMS_LATEST_LOG" 2>/dev/null || cp -f "$LMS_LOG_FILE" "$LMS_LATEST_LOG"

if (( DETACH_MODE == 1 )); then
  nohup "$LMS" log stream --source server < /dev/null >> "$LMS_LOG_FILE" 2>&1 &
  LMS_LOGGER_PID=$!
else
  "$LMS" log stream --source server < /dev/null >> "$LMS_LOG_FILE" 2>&1 &
  LMS_LOGGER_PID=$!
fi

SERVER_STARTED=1
if ! "$LMS" server start --port "$LMS_PORT" >> "$LMS_LOG_FILE" 2>&1; then
  "$LMS" server start >> "$LMS_LOG_FILE" 2>&1
fi
"$LMS" unload --all >> "$LMS_LOG_FILE" 2>&1 || true

LOAD_ARGS=("$SELECTED_KEY" --context-length "$CTX_LENGTH")
if [[ "$SELECTED_FMT" == "GGUF" ]]; then
  LOAD_ARGS+=(--gpu max)
fi
if [[ -n "$CUSTOM_ID" ]]; then
  LOAD_ARGS+=(--identifier "$CUSTOM_ID")
fi

EFFECTIVE_ID="${CUSTOM_ID:-$SELECTED_KEY}"
echo "Loading ${SELECTED_KEY} (${SELECTED_FMT}, context=${CTX_LENGTH})..."
"$LMS" load "${LOAD_ARGS[@]}"

echo ""
"$LMS" ps || true
echo "[OK] LM Studio server log streaming to: $LMS_LATEST_LOG"
echo "     (Archive copy: $LMS_LOG_FILE)"

if [[ -n "$STATE_OUT" ]]; then
  cat > "$STATE_OUT" <<EOF
LMS_SELECTED_KEY=$(printf '%q' "$SELECTED_KEY")
LMS_EFFECTIVE_ID=$(printf '%q' "$EFFECTIVE_ID")
LMS_SELECTED_FMT=$(printf '%q' "$SELECTED_FMT")
LMS_CTX_LOADED=$(printf '%q' "$CTX_LENGTH")
LMS_ACTIVE_PORT=$(printf '%q' "$LMS_PORT")
LMS_LOGGER_PID=$(printf '%q' "$LMS_LOGGER_PID")
LMS_LOG_FILE=$(printf '%q' "$LMS_LOG_FILE")
LMS_LATEST_LOG=$(printf '%q' "$LMS_LATEST_LOG")
EOF
fi

if (( DETACH_MODE == 1 )); then
  exit 0
fi

echo ""
if [[ -t 0 ]]; then
  printf "Model ready on http://127.0.0.1:%s/v1 — press Enter (or Ctrl+C) to unload and stop LM Studio..." "$LMS_PORT"
  read -r _
else
  echo "Model ready on http://127.0.0.1:${LMS_PORT}/v1 — waiting for SIGINT/SIGTERM..."
  while true; do sleep 3600; done
fi
