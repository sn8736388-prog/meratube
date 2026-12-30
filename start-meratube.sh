#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PORT="${1:-8000}"
URL="http://localhost:$PORT"
echo "Starting MeraTube at $URL ..."
(sleep 1 && (command -v xdg-open >/dev/null && xdg-open "$URL" || command -v open >/dev/null && open "$URL")) >/dev/null 2>&1 &
python3 -m http.server "$PORT" --bind 127.0.0.1
