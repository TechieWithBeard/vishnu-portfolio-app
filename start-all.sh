#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

PIDS=()

cleanup() {
  echo ""
  echo "Stopping all Vishnu Portfolio services..."
  for pid in "${PIDS[@]:-}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
}

trap cleanup EXIT INT TERM

echo "=================================================="
echo "  Vishnu Portfolio — Full-Stack Local Launcher"
echo "=================================================="
echo "  • NestJS API + WebMCP : http://localhost:3000/api"
echo "  • Angular 22 Shell    : http://localhost:4200"
echo "  • React Admin Studio  : http://localhost:5173"
echo "  • React Chat Cockpit  : http://localhost:5174"
echo "=================================================="

PORT=3000 npm run start:api &
PIDS+=($!)

npm run start:admin &
PIDS+=($!)

npm run start:chat &
PIDS+=($!)

PORT=4200 npm run start:shell &
PIDS+=($!)

wait
