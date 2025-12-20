# Start RAG API Server
# This script starts the RAG API server on port 8001

Write-Host "🚀 Starting RAG API Server..." -ForegroundColor Green
Write-Host ""

# Set working directory
Set-Location $PSScriptRoot

# Set PYTHONPATH
$env:PYTHONPATH = $PSScriptRoot

# Start server
Write-Host "📡 Server will be available at: http://127.0.0.1:8001" -ForegroundColor Cyan
Write-Host "📚 API Documentation: http://127.0.0.1:8001/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press CTRL+C to stop the server" -ForegroundColor Yellow
Write-Host ""

python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001
