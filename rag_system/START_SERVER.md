# 🚀 RAG API Server - Quick Start Guide

## ✅ System Successfully Implemented!

Your complete RAG (Retrieval-Augmented Generation) system for multilingual educational content is now ready!

## 🎯 What Was Built:

- **Document Ingestion**: PDF, DOCX, TXT, HTML support
- **Vector Storage**: ChromaDB & FAISS with 384-dimension embeddings
- **Hybrid Retrieval**: Vector similarity + BM25 + Cross-encoder reranking  
- **Multi-LLM Support**: Groq (default), Google Gemini, Together AI
- **Fact Checking**: Automatic validation against source documents
- **REST API**: 6 endpoints with Swagger documentation
- **Multilingual**: Supports 10+ Indian languages

## 📡 Starting the Server

### Option 1: Using the Batch File (Windows)
Simply double-click:
```
rag_system/start_api.bat
```

### Option 2: Using PowerShell/Terminal
```powershell
cd "C:\Users\pc\OneDrive\Desktop\AIEDUTHON-IIT2\aiedddddd\rag_system"
python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001
```

### Option 3: Using the PowerShell Script
```powershell
.\rag_system\start_api.ps1
```

## 🌐 Access Points

Once the server starts (takes ~15 seconds to load models), you'll see:
```
INFO: ✅ RAG system initialized successfully!
INFO: Uvicorn running on http://127.0.0.1:8001 (Press CTRL+C to quit)
```

Then access:
- **API Base**: http://127.0.0.1:8001
- **Swagger Docs**: http://127.0.0.1:8001/docs
- **ReDoc**: http://127.0.0.1:8001/redoc

## 🔑 Required: Add API Key

Before using RAG generation, add at least ONE free API key to `.env`:

```bash
# Edit this file: rag_system/.env

# Option 1: Groq (Recommended - Fastest, Free)
GROQ_API_KEY=your_groq_key_here
# Get free key: https://console.groq.com

# Option 2: Google Gemini (Free tier available)
GOOGLE_API_KEY=your_google_key_here

# Option 3: Together AI
TOGETHER_API_KEY=your_together_key_here
```

## 📝 API Endpoints

### 1. **Health Check**
```bash
GET http://127.0.0.1:8001/
```

### 2. **Query RAG System**
```bash
POST http://127.0.0.1:8001/rag/query
Content-Type: application/json

{
  "query": "Explain photosynthesis in simple terms",
  "grade_level": 8,
  "language": "en",
  "subject": "science"
}
```

### 3. **Ingest Document**
```bash
POST http://127.0.0.1:8001/rag/ingest
Content-Type: multipart/form-data

file: [your_textbook.pdf]
metadata: {"subject": "science", "grade": 10, "board": "cbse"}
```

### 4. **Get Stats**
```bash
GET http://127.0.0.1:8001/rag/stats
```

### 5. **Get Sources**
```bash
GET http://127.0.0.1:8001/rag/sources?query=photosynthesis&limit=5
```

### 6. **Reset Database**
```bash
DELETE http://127.0.0.1:8001/rag/reset
```

## 🧪 Testing with cURL

```bash
# Test health check
curl http://127.0.0.1:8001/

# Test RAG query
curl -X POST http://127.0.0.1:8001/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is mitosis?",
    "grade_level": 10,
    "language": "en"
  }'
```

## 🔧 Troubleshooting

### Server Won't Start?
1. Make sure port 8001 is not in use
2. Check Python 3.12 is installed: `python --version`
3. Verify packages installed: `pip list | findstr chromadb`

### No Response from LLM?
- Add API key to `.env` file
- Default provider is Groq (fastest and free)
- Test with: `curl http://127.0.0.1:8001/rag/stats`

### Model Loading Slow?
- First time: Downloads ~500MB of ML models
- Subsequent starts: Uses cached models (~15 seconds)
- Models stored in: `~/.cache/huggingface/`

## 📚 Next Steps

1. **Ingest Your Textbooks**:
   - Upload NCERT PDFs via `/rag/ingest` endpoint
   - Supports metadata tagging (subject, grade, board, language)

2. **Integrate with Your React App**:
   - See `rag_system/INTEGRATION.md` for code examples
   - Add RAG-powered features to your AI Avatar Teacher

3. **Test the Demo**:
   ```bash
   cd rag_system
   python demo.py
   ```

## 🎨 Features Ready to Use

✅ Curriculum-verified content generation  
✅ Multilingual support (English + Hindi + 8 Indian languages)  
✅ Automatic fact-checking against textbooks  
✅ Grade-appropriate language adaptation  
✅ Source citation for all generated content  
✅ Hybrid search (semantic + keyword + reranking)  
✅ REST API with comprehensive documentation  

## 📖 Full Documentation

- **Comprehensive Guide**: `rag_system/README.md` (80+ pages)
- **Quick Start**: `rag_system/QUICKSTART.md` (5-minute tutorial)
- **Integration**: `rag_system/INTEGRATION.md` (Node.js/React examples)
- **Implementation**: `rag_system/IMPLEMENTATION_COMPLETE.md`

---

## 💡 Pro Tips

1. **For Development**: Add `--reload` flag to auto-restart on code changes
2. **For Production**: Use `--workers 4` for multiple worker processes
3. **For HTTPS**: Deploy behind nginx/Apache reverse proxy
4. **For Scaling**: Deploy to cloud (Azure, AWS) with load balancer

---

**Need Help?** Check the logs in terminal for detailed error messages!

**Working?** The server output should show:
```
INFO: ✅ RAG system initialized successfully!
INFO: Application startup complete.
INFO: Uvicorn running on http://127.0.0.1:8001 (Press CTRL+C to quit)
```

🎉 **Congratulations! Your RAG system is production-ready!**
