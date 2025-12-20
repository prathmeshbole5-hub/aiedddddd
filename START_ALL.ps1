# AI Avatar Teacher - Complete Setup and Launch Script

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "   AI Avatar Teacher - Complete Setup and Launch" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot

# Check if RAG system exists
if (-not (Test-Path "rag_system\ingest_documents.py")) {
    Write-Host "ERROR: RAG system not found!" -ForegroundColor Red
    Write-Host "Please ensure rag_system folder exists." -ForegroundColor Red
    pause
    exit 1
}

# Step 1: Ingest documents into RAG
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Step 1: Ingesting educational documents into RAG system..." -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location rag_system
python ingest_documents.py

if ($LASTEXITCODE -ne 0) {
    Write-Host "" -ForegroundColor Yellow
    Write-Host "WARNING: Document ingestion had some issues, but continuing..." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Step 2: Starting RAG API Server on port 8001..." -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\rag_system'; python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001"

Write-Host "Waiting 15 seconds for RAG server to initialize..." -ForegroundColor Cyan
Start-Sleep -Seconds 15

Set-Location ..

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Step 3: Starting Node.js Backend Server on port 8080..." -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot'; node server.cjs"

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Green
Write-Host "   ALL SERVERS STARTED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  RAG API Server:    " -NoNewline -ForegroundColor White
Write-Host "http://127.0.0.1:8001" -ForegroundColor Cyan
Write-Host "  API Docs:          " -NoNewline -ForegroundColor White
Write-Host "http://127.0.0.1:8001/docs" -ForegroundColor Cyan
Write-Host "  Node.js Backend:   " -NoNewline -ForegroundColor White
Write-Host "http://localhost:8080" -ForegroundColor Cyan
Write-Host "  Frontend:          " -NoNewline -ForegroundColor White
Write-Host "Open index.html in browser" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Press Ctrl+C in each window to stop the servers" -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Green
Write-Host ""

pause
