#!/usr/bin/env bash
# [hx-fx-coverage-audit-v5-7i-s2]
# HX_patch_gen Complete FX & Parameter Coverage Audit Wrapper
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${HX_PATCH_GEN_ROOT:-$(cd "${SCRIPT_DIR}/.." && pwd)}"

usage() {
  cat <<EOF
Usage: $(basename "$0") [options]

Audits every verified FX block and every FX parameter in HX_patch_gen across all
FX categories (distortion, dynamics, eq, modulation, delay, reverb, pitch, filter,
wah, volume, synth, etc.) for schema integrity, parameter hints, guards, and tests.

Options:
  --repo <path>           Override HX_patch_gen repository path (default: ${REPO})
  --category <name>       Filter to a single FX category (e.g. delay, reverb, distortion)
  --skip-line6-originals  Exclude Line 6 Original FX models to focus on real hardware
  --fail-on-schema-errors Exit non-zero if any FX parameter schema error is found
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

if [[ ! -f "${REPO}/scripts/audit-fx-coverage.ts" ]]; then
  echo "[ERROR] Missing ${REPO}/scripts/audit-fx-coverage.ts" >&2
  exit 1
fi

cd "${REPO}"
if [[ -x "${REPO}/node_modules/.bin/tsx" ]]; then
  exec "${REPO}/node_modules/.bin/tsx" "${REPO}/scripts/audit-fx-coverage.ts" ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}
else
  exec npx tsx "${REPO}/scripts/audit-fx-coverage.ts" ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}
fi
