@echo off
cd /d C:\Users\pc\OneDrive\Desktop\AIEDUTHON-IIT2\aiedddddd\rag_system
python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001
