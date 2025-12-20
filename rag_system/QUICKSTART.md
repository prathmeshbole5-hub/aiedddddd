# QUICKSTART GUIDE - RAG System

## 🚀 Get Started in 5 Minutes

### Step 1: Install (2 minutes)
```bash
cd rag_system
python setup.py
```

### Step 2: Add API Key (1 minute)
Edit `.env` file and add your FREE API key:
```
GROQ_API_KEY=your_groq_key_here
```

Get free key from: https://console.groq.com (no credit card needed)

### Step 3: Run Demo (2 minutes)
```bash
python demo.py
```

That's it! 🎉

## 📝 Basic Usage

### Simple Query
```python
from rag_system.generation import create_rag_pipeline
from rag_system.retrieval import Retriever
from rag_system.storage import VectorStore
from rag_system.ingestion import Vectorizer

# Setup (do once)
vectorizer = Vectorizer()
vector_store = VectorStore(store_type="chromadb", persist_directory="./data/vector_store")
retriever = Retriever(vector_store, vectorizer)
rag_pipeline = create_rag_pipeline(retriever, provider="groq")

# Query
result = rag_pipeline.generate(
    query="Explain photosynthesis in Hindi",
    grade_level=8,
    language="hindi"
)

print(result['response'])
```

### Add Documents
```python
from rag_system.ingestion import DocumentLoader, TextProcessor
from rag_system.storage import create_metadata_template

# Load PDF
loader = DocumentLoader()
doc = loader.load_document("textbook.pdf")

# Create metadata
metadata = create_metadata_template(
    subject="science",
    grade_level=8,
    language="hindi"
)

# Process
processor = TextProcessor()
chunks = processor.process_document(doc, metadata)
chunks = vectorizer.embed_chunks(chunks)
vector_store.add_chunks(chunks)
```

### Start API
```bash
python api/rag_endpoints.py
```

Visit: http://localhost:8000/docs

## 🎯 Common Tasks

### Task 1: Multilingual Content
```python
result = rag_pipeline.generate(
    query="What is democracy?",
    grade_level=7,
    language="hindi",  # Change to: tamil, bengali, etc.
    subject="civics"
)
```

### Task 2: Grade-Appropriate Content
```python
# For younger students
result = rag_pipeline.generate(
    query="What are fractions?",
    grade_level=4,  # Simpler explanation
    language="english"
)

# For older students
result = rag_pipeline.generate(
    query="What are fractions?",
    grade_level=10,  # More advanced
    language="english"
)
```

### Task 3: Generate Quiz
```python
result = rag_pipeline.generate(
    query="Photosynthesis",
    grade_level=8,
    language="english",
    prompt_type="quiz",
    num_questions=5
)
```

### Task 4: Validate Content
```python
from rag_system.validation import FactChecker

checker = FactChecker()
validation = checker.validate_response(
    response=generated_text,
    retrieved_docs=sources,
    query=original_query
)

if validation['status'] == 'verified':
    print("✅ Content verified against curriculum!")
```

## 🔧 Configuration

Edit `config.py` for:
- **Vector Store**: ChromaDB (default) or FAISS
- **LLM Provider**: Groq (default), Google Gemini, or Together AI
- **Languages**: Add more Indian languages
- **Grade Levels**: Customize range (default: 3-12)

## 📚 Documentation

- **Full Guide**: See README.md
- **API Docs**: Run API and visit /docs
- **Examples**: See demo.py

## ❓ Need Help?

1. **API key not working**: Make sure it's in .env file
2. **No results**: Check if documents are ingested
3. **Memory issues**: Use FAISS instead of ChromaDB
4. **Slow responses**: Reduce TOP_K_RETRIEVAL in config.py

## 🎓 Next Steps

1. ✅ Run demo.py to see it in action
2. 📚 Add your NCERT textbooks to data/documents/
3. 🚀 Start the API server
4. 🔗 Integrate with your frontend

**Time to first query: 5 minutes**
**Cost: $0 (Forever FREE)**
**Supported languages: 10+ Indian languages**

Happy coding! 🚀
