@echo off
echo ====================================================================
echo    AI Avatar Teacher - Complete Setup and Launch
echo ====================================================================
echo.

cd /d "%~dp0"

REM Check if RAG system exists
if not exist "rag_system\ingest_documents.py" (
    echo ERROR: RAG system not found!
    echo Please ensure rag_system folder exists.
    pause
    exit /b 1
)

REM Step 1: Ingest documents into RAG
echo ====================================================================
echo Step 1: Ingesting educational documents into RAG system...
echo ====================================================================
echo.

cd rag_system
python ingest_documents.py

if errorlevel 1 (
    echo.
    echo WARNING: Document ingestion had some issues, but continuing...
    echo.
)

echo.
echo ====================================================================
echo Step 2: Starting RAG API Server on port 8001...
echo ====================================================================
echo.

start "RAG API Server" cmd /k "python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001"

echo Waiting 15 seconds for RAG server to initialize...
timeout /t 15 /nobreak

cd ..

echo.
echo ====================================================================
echo Step 3: Starting Node.js Backend Server on port 8080...
echo ====================================================================
echo.

start "Node.js Backend" cmd /k "node server.cjs"

echo.
echo ====================================================================
echo    ALL SERVERS STARTED SUCCESSFULLY!
echo ====================================================================
echo.
echo   RAG API Server:    http://127.0.0.1:8001
echo   API Docs:          http://127.0.0.1:8001/docs
echo   Node.js Backend:   http://localhost:8080
echo   Frontend:          Open index.html in browser
echo.
echo   Press Ctrl+C in each window to stop the servers
echo ====================================================================
echo.

pause
