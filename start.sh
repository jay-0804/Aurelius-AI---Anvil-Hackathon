#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────
# Aurelius AI — one-shot dev startup (macOS / Linux)
# Starts the FastAPI backend and the Next.js frontend together.
# ───────────────────────────────────────────────────────────────
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "▸ Aurelius AI — starting dev environment"

# ---- Backend ------------------------------------------------------
cd "$ROOT/backend"
if [ ! -d ".venv" ]; then
  echo "▸ Creating Python virtual environment..."
  python3 -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate
echo "▸ Installing backend dependencies..."
pip install -q -r requirements.txt
mkdir -p data

if [ ! -f ".env" ]; then
  echo "⚠  backend/.env not found — copying from .env.example."
  echo "   Edit backend/.env and add your GROQ_API_KEY and TAVILY_API_KEY."
  cp .env.example .env
fi

echo "▸ Backend starting on http://localhost:8000"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# ---- Frontend -----------------------------------------------------
cd "$ROOT/frontend"
if [ ! -d "node_modules" ]; then
  echo "▸ Installing frontend dependencies..."
  npm install
fi
if [ ! -f ".env.local" ]; then
  echo "⚠  frontend/.env.local not found — copying from .env.local.example."
  cp .env.local.example .env.local
fi

echo "▸ Frontend starting on http://localhost:3000"
npm run dev &
FRONTEND_PID=$!

trap "echo; echo '▸ Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT INT TERM
echo
echo "✓ Aurelius AI is running:"
echo "    Frontend  →  http://localhost:3000"
echo "    Backend   →  http://localhost:8000  (API docs at /docs)"
echo "  Press Ctrl+C to stop."
wait
