#!/usr/bin/env bash
# [hx-param-researcher-v5-7j-s3]
# HX_patch_gen Dev-Time Full-Web Parameter Researcher & Safe Knowledge Merger
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${HX_PATCH_GEN_ROOT:-$(cd "${SCRIPT_DIR}/.." && pwd)}"

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Reads deduplicated hardware gap groups from logs/audit/*_latest.json, searches
full-web OEM manuals / HelixHelp / FluidSolo via Tavily (keyed or keyless) with
DuckDuckGo fallback, drafts concise parameter notes into a reviewable JSON file,
and optionally merges an approved draft into lib/data/hx-param-knowledge.json.

Options:
  --repo <path>              Override HX_patch_gen repository path (default: ${REPO})
  --target <amps|fx|all>     Which audit gap queue to research (default: all)
  --limit <N>                Max hardware groups to research per run (default: 12)
  --refresh                  Re-run Amp/FX audits first to refresh logs/audit/*_latest.json
  --include-line6-originals  Include Line 6 Original models (skipped by default)
  --provider <auto|gemini|openai|local|none>
                             LLM used to synthesize notes from web snippets (default: auto)
  --model <name>             Override LLM model name
  --lm-url <url>             Local LM Studio URL (default: http://127.0.0.1:1234/v1)
  --search-only              Collect raw web snippets & URLs without calling an LLM
  --dry-run                  Preview gap queue & search queries with zero network calls
  --apply-draft <file.json>  Safely merge a reviewed draft JSON into hx-param-knowledge.json
  --overwrite                With --apply-draft, overwrite existing notes in knowledge JSON
  --knowledge-file <file>    Override target knowledge JSON path (default: lib/data/hx-param-knowledge.json)
  --out <file.json>          Write an additional draft JSON copy to <file.json>
  --no-desktop               Skip writing timestamped copy to ~/Desktop
  --quiet                    Suppress console output
  -h, --help                 Show this help message
EOF
}

PASS_ARGS=()
while (( $# > 0 )); do
  case "$1" in
    --repo)
      REPO="${2:?Missing value for --repo}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      PASS_ARGS+=("$1")
      shift
      ;;
  esac
done

if [[ ! -f "${REPO}/scripts/research-missing-params.mjs" ]]; then
  echo "[ERROR] Missing ${REPO}/scripts/research-missing-params.mjs" >&2
  exit 1
fi

cd "${REPO}"
exec node "${REPO}/scripts/research-missing-params.mjs" ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}
