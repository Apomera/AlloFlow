#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PORT="${ALLOFLOW_PORT:-4173}"

if [[ $# -ge 1 && -n "$1" ]]; then
  WORK_ROOT="$1"
elif [[ -d "$HOME/Desktop/AlloFlow-PPS-Evidence-Package-UPDATED-v9" ]]; then
  WORK_ROOT="$HOME/Desktop/AlloFlow-PPS-Evidence-Package-UPDATED-v9"
else
  WORK_ROOT="$REPO_ROOT/review_workbench_local"
fi

echo "============================================================================"
echo " AlloFlow Zero-Terminal Review Workbench (Localhost Only - 127.0.0.1)"
echo " Root: $WORK_ROOT"
echo " URL : http://127.0.0.1:$PORT/"
echo " Advisory human-review workbench only (never certifies legal compliance)."
echo " Press Ctrl+C to stop."
echo "============================================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js was not found on PATH. Install Node.js 20+ and try again."
  exit 1
fi

(sleep 2 && (open "http://127.0.0.1:$PORT/" 2>/dev/null || xdg-open "http://127.0.0.1:$PORT/" 2>/dev/null || true)) &
exec node "$REPO_ROOT/dev-tools/day2_review_server.cjs" --root "$WORK_ROOT" --port "$PORT" --host 127.0.0.1
