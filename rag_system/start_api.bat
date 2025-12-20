@echo off
echo ========================================
echo    RAG API Server Launcher
echo ========================================
echo.
echo Starting server on http://127.0.0.1:8001
echo API Docs: http://127.0.0.1:8001/docs
echo.
echo Press CTRL+C to stop the server
echo.

cd /d "%~dp0"
set PYTHONPATH=%~dp0
python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001

pause
