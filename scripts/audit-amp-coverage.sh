#!/usr/bin/env bash
# [hx-amp-coverage-audit-v5-7i-s1]
# HX_patch_gen Amp & Preamp Coverage Audit Wrapper
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${HX_PATCH_GEN_ROOT:-$(cd "${SCRIPT_DIR}/.." && pwd)}"

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Audits every verified amp model in HX_patch_gen (Agoura, HX/HD2 Guitar, and Bass)
for parameter schema integrity, gain classification, user-facing special control notes/hints,
Stage 4 & Sonic Linter guards, and playbook/E2E/benchmark coverage.

Options:
  --repo <path>           Override HX_patch_gen repository path (default: ${REPO})
  --include-preamps       Also include verified Preamp models in the main coverage table
  --skip-line6-originals  Exclude Line 6 Original amp models to focus on real hardware
  --smoke-encode          Deterministically encode a test preset for every audited amp
  --fail-on-schema-errors Exit non-zero if any amp parameter schema error is found
  --fail-under <pct>      Exit non-zero if average coverage % is below <pct>
  --out-dir <dir>         Custom directory for timestamped .md/.json reports (default: ~/Desktop)
  --json-out <file>       Write an additional JSON copy to <file>
  --no-desktop            Skip writing timestamped copies to ~/Desktop (still updates logs/audit/)
  --quiet                 Suppress console table output
  -h, --help              Show this help message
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

if [[ ! -f "${REPO}/scripts/audit-amp-coverage.ts" ]]; then
  echo "[ERROR] Missing ${REPO}/scripts/audit-amp-coverage.ts" >&2
  exit 1
fi

cd "${REPO}"
if [[ -x "${REPO}/node_modules/.bin/tsx" ]]; then
  exec "${REPO}/node_modules/.bin/tsx" "${REPO}/scripts/audit-amp-coverage.ts" ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}
else
  exec npx tsx "${REPO}/scripts/audit-amp-coverage.ts" ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}
fi
