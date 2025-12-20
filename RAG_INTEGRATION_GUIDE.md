# 🚀 RAG System Integration - Complete Guide

## ✅ What Was Integrated

Your AI Avatar Teacher now uses **Retrieval-Augmented Generation (RAG)** for all educational features, with automatic fallback to LLM when RAG data is not available.

---

## 📊 Integration Summary

### Features with RAG Integration:
1. **Quiz Generation** (`/api/quiz`) - Uses curriculum data to generate accurate quizzes
2. **Topic Content** (`/api/generate-topic-content`) - Curriculum-based explanations
3. **Feynman Method** (`/api/feynman-evaluate`) - Fact-checks student explanations
4. **Debate Mode** (`/api/debate-start`) - Uses curriculum facts for evidence-based debates

### How It Works:
```
User Request
    ↓
Check RAG System Available?
    ↓
  YES → Query RAG with curriculum data
    ↓
  Sources Found? → Use RAG Response ✅
    ↓
  NO → Fallback to LLM (Gemini) ⚠️
    ↓
Response with Metadata (source: RAG or FALLBACK_LLM)
```

---

## 🎯 Terminal Logging

All requests now show detailed logging in terminal:

### Example Output:
```
============================================================
🎯 QUIZ GENERATION (SCIENCE - PHOTOSYNTHESIS)
============================================================
🔍 RAG System: ✅ AVAILABLE
🔄 Attempting RAG retrieval...

📚 RAG Query: {
  query: 'Generate a quiz with 5 multiple-choice questions on...',
  grade: 8,
  language: 'en',
  subject: 'science'
}

✅ RAG SUCCESS (1842ms)
   📖 Sources: 3
   🎯 Confidence: 0.89
   📝 Response length: 1456 chars

✅ Using RAG (Curriculum-based response)
============================================================
```

### Fallback Example:
```
============================================================
🎯 TOPIC CONTENT (ATOMIC STRUCTURE)
============================================================
🔍 RAG System: ✅ AVAILABLE
🔄 Attempting RAG retrieval...

⚠️ RAG failed or no relevant sources found
🔄 Falling back to LLM...

✅ Using FALLBACK (LLM-generated response)
============================================================
```

### RAG Unavailable:
```
============================================================
🎯 QUIZ GENERATION (SCIENCE - CELLS)
============================================================
🔍 RAG System: ❌ UNAVAILABLE (Server not running)
🔄 Falling back to LLM...

✅ Using FALLBACK (LLM-generated response)
============================================================
```

---

## 🚀 How to Start Everything

### Option 1: Automatic Setup (Recommended)
**Windows:**
```batch
Double-click: START_ALL.bat
```

**PowerShell:**
```powershell
.\START_ALL.ps1
```

This will automatically:
1. Ingest all JSON documents from `rag_system/data/documents/`
2. Start RAG API server on port 8001
3. Start Node.js backend on port 8080

### Option 2: Manual Setup

**Step 1: Ingest Documents**
```bash
cd rag_system
python ingest_documents.py
```

**Step 2: Start RAG Server**
```bash
cd rag_system
python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001
```

**Step 3: Start Node.js Backend**
```bash
node server.cjs
```

---

## 📁 Your Document Data

Located in: `rag_system/data/documents/`

### Documents Included:
- **Class 8 Science**: Chapters 1-13 (JSON format)
- **Class 8 Math**: Chapters 1-5 (JSON format)
- **Class 8 English**: Units 1, 3, 4 (JSON format)
- **Class 10 English**: Chapters 1-8 (JSON format)
- **Class 10 Math**: Chapters 1-5 (JSON format)

Total: **37+ documents** with structured curriculum content

---

## 🔍 How Each Feature Uses RAG

### 1. Quiz Generation
- **RAG Query**: "Generate quiz on [topic] for [subject]"
- **Uses**: Curriculum facts to create accurate questions
- **Fallback**: LLM generates generic quiz
- **Metadata**: `_ragMetadata.source` indicates RAG or FALLBACK

### 2. Topic Content (Blackboard)
- **RAG Query**: "Explain [topic] comprehensively for students"
- **Uses**: Textbook definitions, key points, examples
- **Fallback**: LLM generates educational content
- **Metadata**: Includes source confidence and citations

### 3. Feynman Method
- **RAG Query**: "Is this explanation correct: [student's answer] about [topic]"
- **Uses**: Fact-checks against curriculum
- **Fallback**: LLM evaluates based on general knowledge
- **Metadata**: Shows curriculum source if used

### 4. Debate Mode
- **RAG Query**: "Provide balanced overview of [topic] with key facts"
- **Uses**: Curriculum facts for evidence-based arguments
- **Fallback**: LLM provides general knowledge
- **Metadata**: Indicates if using curriculum sources

---

## 💡 Adding More Documents

### Supported Formats:
- JSON (structured educational content)
- PDF (textbooks, study materials)
- DOCX (word documents)
- TXT (plain text notes)

### To Add New Documents:

1. **Place files in**: `rag_system/data/documents/`

2. **Run ingestion**:
```bash
cd rag_system
python ingest_documents.py
```

3. **Restart RAG server** (if running)

### JSON Format Example:
```json
{
  "documents": [
    {
      "id": "doc_001",
      "chapter": "Chapter Name",
      "content": {
        "title": "Topic Title",
        "text": "Educational content here..."
      },
      "metadata": {
        "grade": 8,
        "subject": "science",
        "board": "cbse"
      }
    }
  ]
}
```

---

## 🛠️ Configuration

### RAG Client Settings
File: `rag-client.js`

```javascript
const ragClient = new RAGClient('http://127.0.0.1:8001');
```

Change port if needed.

### Query Parameters:
- `grade_level`: 1-12 (adjusts language complexity)
- `language`: en, hi, ta, te, etc. (11 languages supported)
- `subject`: science, math, english, etc.
- `max_sources`: Number of curriculum sources to retrieve
- `min_confidence`: Minimum confidence threshold (0-1)
- `temperature`: LLM creativity (0-1, lower = more factual)

---

## 🎨 API Response Format

### With RAG:
```json
{
  "title": "Quiz on Photosynthesis",
  "questions": [...],
  "_ragMetadata": {
    "source": "RAG",
    "sources": [
      {
        "text": "Photosynthesis is the process...",
        "metadata": {
          "chapter": "Life Processes",
          "grade": 8,
          "subject": "science"
        }
      }
    ],
    "confidence": 0.89
  }
}
```

### With Fallback:
```json
{
  "title": "Quiz on Photosynthesis",
  "questions": [...],
  "_ragMetadata": {
    "source": "FALLBACK_LLM"
  }
}
```

---

## 📊 Monitoring RAG Usage

### Check RAG Stats:
```bash
curl http://127.0.0.1:8001/rag/stats
```

Response:
```json
{
  "document_count": 156,
  "embedding_model": "paraphrase-multilingual-MiniLM-L12-v2",
  "vector_store": "chromadb",
  "languages_supported": ["en", "hi", "ta", ...]
}
```

### Search Sources:
```bash
curl "http://127.0.0.1:8001/rag/sources?query=photosynthesis&limit=5"
```

---

## 🐛 Troubleshooting

### RAG Shows "UNAVAILABLE"
- **Check**: Is RAG server running on port 8001?
- **Fix**: Run `START_ALL.bat` or start manually
- **Test**: Visit http://127.0.0.1:8001 (should show health check)

### No Sources Found
- **Check**: Are documents ingested?
- **Fix**: Run `python ingest_documents.py` in rag_system folder
- **Verify**: Check terminal output for document count

### LLM Always Used (Never RAG)
- **Check**: Document content matches query topic
- **Fix**: Add more relevant documents to data/documents/
- **Adjust**: Lower `min_confidence` parameter

### Port Conflicts
- **Error**: Port 8001 already in use
- **Fix**: Change port in `rag-client.js` and startup scripts
- **Alternative**: Kill existing process using port

---

## ✅ Verification Checklist

- [ ] RAG server running on port 8001
- [ ] Documents ingested (check terminal for count)
- [ ] Node.js backend running on port 8080
- [ ] Terminal shows RAG logging for requests
- [ ] Quiz generation shows RAG metadata
- [ ] Topic content uses curriculum sources

---

## 🎉 Success Indicators

When everything is working:
1. ✅ Terminal shows "RAG System: ✅ AVAILABLE"
2. ✅ Requests show "Using RAG (Curriculum-based response)"
3. ✅ Responses include `_ragMetadata.source: "RAG"`
4. ✅ Quiz questions match curriculum content
5. ✅ Fact-checking uses textbook sources

---

## 📞 Quick Reference

| Component | URL | Purpose |
|-----------|-----|---------|
| RAG API | http://127.0.0.1:8001 | RAG system backend |
| API Docs | http://127.0.0.1:8001/docs | Swagger documentation |
| Node Backend | http://localhost:8080 | Main application server |
| Frontend | index.html | User interface |

---

**Status**: ✅ **RAG FULLY INTEGRATED WITH FALLBACK SUPPORT**

All features now use curriculum data when available, with automatic fallback to LLM!
