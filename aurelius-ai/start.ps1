# ───────────────────────────────────────────────────────────────
# Aurelius AI — one-shot dev startup (Windows / PowerShell)
# Starts the FastAPI backend and the Next.js frontend together.
# Run from the project root:   .\start.ps1
# ───────────────────────────────────────────────────────────────
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

Write-Host "> Aurelius AI - starting dev environment" -ForegroundColor Cyan

# ---- Backend ------------------------------------------------------
Set-Location "$Root\backend"
if (-not (Test-Path ".venv")) {
    Write-Host "> Creating Python virtual environment..." -ForegroundColor Cyan
    python -m venv .venv
}
& ".venv\Scripts\python.exe" -m pip install -q -r requirements.txt
New-Item -ItemType Directory -Force -Path "data" | Out-Null

if (-not (Test-Path ".env")) {
    Write-Host "! backend\.env not found - copying from .env.example." -ForegroundColor Yellow
    Write-Host "  Edit backend\.env and add your GROQ_API_KEY and TAVILY_API_KEY." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

Write-Host "> Backend starting on http://localhost:8000" -ForegroundColor Cyan
$backend = Start-Process -PassThru -NoNewWindow ".venv\Scripts\uvicorn.exe" `
    -ArgumentList "app.main:app","--reload","--host","0.0.0.0","--port","8000"

# ---- Frontend -----------------------------------------------------
Set-Location "$Root\frontend"
if (-not (Test-Path "node_modules")) {
    Write-Host "> Installing frontend dependencies..." -ForegroundColor Cyan
    npm install
}
if (-not (Test-Path ".env.local")) {
    Write-Host "! frontend\.env.local not found - copying from .env.local.example." -ForegroundColor Yellow
    Copy-Item ".env.local.example" ".env.local"
}

Write-Host ""
Write-Host "Aurelius AI is running:" -ForegroundColor Green
Write-Host "    Frontend  ->  http://localhost:3000"
Write-Host "    Backend   ->  http://localhost:8000  (API docs at /docs)"
Write-Host "  Close this window or press Ctrl+C to stop."
Write-Host ""

try {
    npm run dev
} finally {
    if ($backend -and -not $backend.HasExited) { Stop-Process -Id $backend.Id -Force }
}
