# InfoShield — Start Backend
Set-Location "$PSScriptRoot\backend"

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "[InfoShield] Created .env from template. Edit backend/.env to add API keys." -ForegroundColor Yellow
}

Write-Host "[InfoShield] Starting FastAPI backend on http://localhost:8000" -ForegroundColor Green
Write-Host "[InfoShield] API docs: http://localhost:8000/api/docs" -ForegroundColor Cyan
.\venv\Scripts\uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
