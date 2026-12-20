#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${1:-8080}"

echo "MANALAB を起動しています: http://localhost:${PORT}/"
echo "停止するには Ctrl+C を押してください。"

(sleep 1 && open "http://localhost:${PORT}/") >/dev/null 2>&1 &
cd "$SCRIPT_DIR"
exec python3 -m http.server "$PORT"
