#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd -- "$project_dir"

if [[ ! -x .venv/bin/python || ! -x frontend/node_modules/.bin/vite ]]; then
  printf '%s\n' 'RedPath AI bağımlılıkları eksik. Kurulum için README.md dosyasına bakın.' >&2
  exit 1
fi

backend_pid=
frontend_pid=
cleanup() {
  local pid
  for pid in "$frontend_pid" "$backend_pid"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}
trap cleanup EXIT
trap 'exit 0' INT TERM

.venv/bin/python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 &
backend_pid=$!
(
  cd frontend
  exec ./node_modules/.bin/vite --host 127.0.0.1 --port 5173 --strictPort
) &
frontend_pid=$!

wait -n "$backend_pid" "$frontend_pid"
