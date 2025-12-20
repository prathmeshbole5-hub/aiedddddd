# 🎯 CRITICAL: Fix RAG System Integration - Always Falling Back to LLM

## **PROBLEM STATEMENT**
The RAG (Retrieval-Augmented Generation) system is **NOT working properly**. Every time a query is made through any feature (Quiz Generation, Lesson Planning, Feynman Explanations, Debate Arena, Language Coach), the **fallback mechanism triggers instead of using RAG-retrieved curriculum content**.

**Current Behavior:** ❌ RAG retrieves documents but confidence is too low → Always falls back to LLM (Gemini)  
**Expected Behavior:** ✅ RAG should retrieve curriculum documents with high confidence → Generate responses based on NCERT curriculum content

---

## **SYSTEM ARCHITECTURE OVERVIEW**

### **RAG Stack:**
- **Vector Store:** ChromaDB (PersistentClient) at `aiedddddd/rag_system/data/vector_store/chroma_db`
- **Collection:** `educational_content` with **196 documents** (VERIFIED - already ingested)
- **Embeddings:** `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (384 dimensions)
- **Reranker:** `cross-encoder/ms-marco-MiniLM-L-6-v2` 
- **LLM:** Groq API (`llama-3.3-70b-versatile`) for generation
- **Confidence Threshold:** 80% minimum (MIN_CONFIDENCE_SCORE = 0.80)

### **Document Content:**
- 196 chunks from NCERT curriculum (Classes 1, 8, 9, 10)
- **Subjects:** Science, Mathematics, English, Social Science
- **Format:** JSON with structured content (see `rag_system/data/documents/class08_science_ch01_json.json`)
- **Metadata Fields:** `grade`, `subject`, `textbook`, `topic`, `chapter`, `chapter_number`

### **Integration Layer:**
1. **Node.js Client:** `aiedddddd/rag-client.cjs` - Handles HTTP calls to RAG API
2. **Express Server:** `aiedddddd/server.cjs` - Integrates RAG with fallback to Gemini LLM
3. **Python RAG API:** `aiedddddd/rag_system/api/rag_endpoints.py` - FastAPI server on port 8001

---

## **ROOT CAUSE ANALYSIS**

### **Issue #1: Metadata Field Mismatch** ⚠️
**Location:** `rag_system/generation/rag_pipeline.py` lines 215-223

```python
# CURRENT CODE (WRONG):
filters = {}
if subject:
    filters['subject'] = subject.capitalize()  # ❌ Stores as 'Science'
if grade_level:
    filters['grade'] = grade_level  # ❌ Uses 'grade' key
```

**Problem:** Documents are stored with different metadata field names during ingestion. Check `rag_system/ingestion/document_processor.py` to see actual field names used.

**Likely Fix:** Documents might use `Subject` (capital S) or `subject_name`, not `subject`. Grade might be stored as `grade_level` or `Grade`, not `grade`.

---

### **Issue #2: Query Construction Not Curriculum-Aligned** ⚠️
**Location:** `aiedddddd/server.cjs` lines 577-591 (Quiz endpoint)

```javascript
// CURRENT QUERY (TOO GENERIC):
query: `Generate ${numberOfQuestions} quiz questions about ${topic} for ${subject}`
```

**Problem:** Query doesn't include context like "NCERT Class 8 Science Chapter 1" or "from curriculum". RAG might not match documents properly.

**Expected Query Format:**
```javascript
query: `Generate ${numberOfQuestions} NCERT quiz questions for Class ${gradeLevel} ${subject} on topic: ${topic}. Use curriculum content from textbook.`
```

---

### **Issue #3: Confidence Scoring Issues** ⚠️
**Location:** `rag_system/retrieval/retriever.py` lines 100-118

Recent fixes converted similarity scores to 0-1 range, but reranker normalization might be incorrect:

```python
# CURRENT CODE:
min_score = min(rerank_scores)
max_score = max(rerank_scores)
score_range = max_score - min_score if max_score != min_score else 1.0
normalized_score = (raw_score - min_score) / score_range
```

**Problem:** If all reranked documents have negative scores (e.g., all between -10 and -2), normalization makes the worst doc score 0.0 and best doc score 1.0, but **all are actually poor matches**.

**Better Approach:** Use sigmoid transformation or fixed thresholds: `max(0, 1 / (1 + abs(raw_score)))`

---

### **Issue #4: Prompt Type Parameter Not Used** ⚠️
**Location:** `rag_system/api/rag_endpoints.py` and `rag_system/generation/prompt_templates.py`

```python
# RAG ENDPOINT receives prompt_type='quiz' but doesn't pass it to pipeline
result = rag_pipeline.generate(
    query=request.query,
    # prompt_type=request.prompt_type,  # ❌ NOT PASSED
)
```

**Problem:** Quiz-specific prompt template (with JSON format requirements) is never used. Generic educational prompt is used instead.

---

### **Issue #5: Subject/Grade Filters Not Applied** ⚠️
**Location:** Check ChromaDB query execution in `rag_system/storage/vector_store.py`

```python
# POTENTIAL ISSUE: Filter building
where_filter = self._build_filter(filters) if filters else None
results = self.collection.query(
    query_embeddings=[query_embedding],
    n_results=top_k,
    where=where_filter  # ❌ Might not work if field names wrong
)
```

**Debug Needed:** Add logging to print:
1. Raw filters dict
2. Built `where_filter` 
3. Number of documents matching filters (before vector search)
4. Actual retrieved document metadata

---

## **FEATURES AFFECTED** (All require RAG integration)

### **1. Quiz Generator** 📝
- **File:** `aiedddddd/server.cjs` (POST `/api/quiz`)
- **Current:** Uses `ragWithFallback()` but always gets fallback
- **Requirements:** 
  - Must generate questions from NCERT curriculum content
  - Filter by grade level (e.g., Class 8) and subject (Science/Math/English)
  - Return questions in selected language (Hindi, Tamil, etc.)

### **2. Lesson Planning** 📚
- **File:** `aiedddddd/server.cjs` (POST `/api/generate-lesson`)
- **Current:** Generates generic lesson plans without curriculum alignment
- **Requirements:**
  - Must use NCERT chapter content for lesson structure
  - Include key concepts from curriculum
  - Grade-appropriate examples

### **3. Feynman Explanations** 🧠
- **File:** `aiedddddd/server.cjs` (POST `/api/feynman-explanation`)
- **Current:** Explanations not based on curriculum
- **Requirements:**
  - Explain concepts using NCERT-aligned terminology
  - Reference textbook examples
  - Match grade-level difficulty

### **4. Debate Arena** 🎤
- **File:** `aiedddddd/server.cjs` (POST `/api/debate`)
- **Current:** Generic debate responses
- **Requirements:**
  - Use curriculum facts to support arguments
  - Reference scientific principles from textbooks

### **5. Topic Content Generation** 📖
- **File:** `aiedddddd/server.cjs` (POST `/api/topic-content`)
- **Current:** Generic topic summaries
- **Requirements:**
  - Pull definitions, key points, examples from NCERT content
  - Match textbook structure (title, definition, keyPoints, examples, funFact)

---

## **DEBUGGING STEPS REQUIRED**

### **Step 1: Verify Document Metadata Structure**
Run this in Python terminal from `rag_system` directory:

```python
import chromadb
from pathlib import Path

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

# Get sample documents
results = collection.get(limit=5, include=['metadatas', 'documents'])

print("=== SAMPLE DOCUMENT METADATA ===")
for i, metadata in enumerate(results['metadatas']):
    print(f"\nDocument {i+1}:")
    print(f"  Keys: {list(metadata.keys())}")
    print(f"  Values: {metadata}")
    print(f"  Text snippet: {results['documents'][i][:100]}...")

# Test a query with filters
query_result = collection.query(
    query_texts=["photosynthesis"],
    n_results=3,
    where={"grade": 8, "subject": "Science"},  # Try different field names
    include=['metadatas', 'distances']
)

print("\n=== QUERY TEST RESULTS ===")
print(f"Found {len(query_result['ids'][0])} documents")
for i, (doc_id, metadata, distance) in enumerate(zip(
    query_result['ids'][0], 
    query_result['metadatas'][0],
    query_result['distances'][0]
)):
    print(f"\nResult {i+1}:")
    print(f"  ID: {doc_id}")
    print(f"  Metadata: {metadata}")
    print(f"  Distance: {distance}")
```

**Expected Output:** Should show actual metadata field names used in documents.

---

### **Step 2: Test RAG API Directly**
Run this command to test RAG endpoint:

```bash
curl -X POST http://127.0.0.1:8001/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Generate 5 quiz questions about photosynthesis for Class 8 Science from NCERT curriculum",
    "grade_level": 8,
    "subject": "Science",
    "language": "en",
    "prompt_type": "quiz",
    "num_questions": 5,
    "temperature": 0.7,
    "use_reranking": true
  }'
```

**Check Response For:**
- `metadata.retrieved_count`: Should be > 0
- `confidence`: Should be > 0.80 (80%)
- `response`: Should NOT be `null`
- `sources`: Should contain curriculum documents

---

### **Step 3: Add Debug Logging**
Insert these console.log statements in `aiedddddd/rag-client.cjs` (line 75):

```javascript
// BEFORE checking fallback
console.log('🔍 RAG RESPONSE DEBUG:');
console.log('  - Response data:', JSON.stringify(response.data, null, 2));
console.log('  - Retrieved count:', response.data.metadata?.retrieved_count);
console.log('  - Confidence:', response.data.confidence);
console.log('  - Should fallback?', shouldFallback);
console.log('  - Response is null?', response.data.response === null);
```

---

## **REQUIRED FIXES** (In Priority Order)

### **FIX #1: Correct Metadata Field Names** 🔴 CRITICAL
**File:** `rag_system/generation/rag_pipeline.py`

```python
# FIND: Lines 215-223
if subject:
    filters['subject'] = subject.capitalize()
if grade_level:
    filters['grade'] = grade_level

# REPLACE WITH: (after verifying actual field names from Step 1)
if subject:
    # Check document ingestion to confirm field name
    filters['Subject'] = subject  # or 'subject' or 'subject_name' - VERIFY THIS
if grade_level:
    # Match the actual field name in documents
    filters['Grade'] = int(grade_level)  # or 'grade' or 'grade_level' - VERIFY THIS
```

---

### **FIX #2: Improve Query Construction** 🔴 CRITICAL
**File:** `aiedddddd/server.cjs` (multiple endpoints)

**Quiz Endpoint (line 577):**
```javascript
// CURRENT:
query: `Generate ${numberOfQuestions} quiz questions about ${topic} for ${subject}`

// REPLACE WITH:
query: `Generate ${numberOfQuestions} NCERT-based multiple choice quiz questions for Class ${gradeLevel} ${subject} students on the topic "${topic}". Base all questions strictly on NCERT textbook curriculum content. Include exactly 4 options (A, B, C, D) per question and mark the correct answer.`
```

**Topic Content Endpoint (line 887):**
```javascript
// CURRENT:
query: `Explain ${topic} comprehensively for students.`

// REPLACE WITH:
query: `Explain the concept of "${topic}" using NCERT Class ${grade} ${subject} curriculum content. Include the NCERT textbook definition, key points, relevant formulas or diagrams, practical examples suitable for Indian students, and an interesting fact. Structure the explanation according to NCERT teaching standards.`
```

---

### **FIX #3: Pass prompt_type Through Pipeline** 🟡 HIGH
**File:** `rag_system/api/rag_endpoints.py`

```python
# FIND: Line ~240
result = rag_pipeline.generate(
    query=request.query,
    grade_level=request.grade_level,
    language=request.language,
    subject=request.subject,
    # ... other params
)

# ADD: prompt_type parameter
result = rag_pipeline.generate(
    query=request.query,
    grade_level=request.grade_level,
    language=request.language,
    subject=request.subject,
    prompt_type=request.prompt_type,  # ADD THIS
    topic=getattr(request, 'topic', None),  # ADD THIS for quiz
    num_questions=getattr(request, 'num_questions', 5),  # ADD THIS for quiz
    # ... other params
)
```

---

### **FIX #4: Improve Reranker Score Normalization** 🟡 HIGH
**File:** `rag_system/retrieval/retriever.py`

```python
# FIND: Lines 100-118 (reranking section)

# REPLACE NORMALIZATION LOGIC:
# Get reranking scores
rerank_scores = self.reranker.predict(pairs)

# Apply sigmoid-based normalization to handle negative scores properly
import math

for result, raw_score in zip(results, rerank_scores):
    # Sigmoid transformation: maps (-inf, +inf) to (0, 1)
    # Score > 0 → similarity > 0.5, Score < 0 → similarity < 0.5
    normalized_score = 1 / (1 + math.exp(-raw_score))
    
    result['rerank_score'] = float(normalized_score)
    result['raw_rerank_score'] = float(raw_score)
    
    # Combined score (weighted average)
    # Only combine if retrieval_score is reasonable
    if result['retrieval_score'] > 0.3:  # Minimum retrieval threshold
        result['combined_score'] = (
            0.6 * result['retrieval_score'] + 
            0.4 * result['rerank_score']
        )
    else:
        # Poor initial retrieval, downweight heavily
        result['combined_score'] = 0.3 * result['retrieval_score'] + 0.1 * result['rerank_score']
    
    logger.debug(f"Reranked doc {result['id'][:20]}: raw={raw_score:.3f}, norm={normalized_score:.3f}, combined={result['combined_score']:.3f}")
```

---

### **FIX #5: Lower Confidence Threshold OR Improve Scoring** 🟡 HIGH
**Option A:** Temporarily lower threshold to see if retrieval works

**File:** `rag_system/generation/rag_pipeline.py`

```python
# FIND: Line ~13
self.min_confidence = min_confidence or 0.80

# TEMPORARILY CHANGE TO:
self.min_confidence = min_confidence or 0.50  # Lower to 50% for testing
# TODO: Improve scoring logic to achieve 80%+ confidence
```

**Option B:** Improve confidence calculation

```python
# FIND: Lines 245-253
avg_score = sum(
    doc.get('combined_score', doc.get('retrieval_score', 0))
    for doc in retrieved_docs
) / len(retrieved_docs)
confidence = float(avg_score)

# REPLACE WITH: Better confidence calculation
# Take best document score (not average) and apply boost if multiple docs match
best_score = max(doc.get('combined_score', 0) for doc in retrieved_docs)
avg_score = sum(doc.get('combined_score', 0) for doc in retrieved_docs) / len(retrieved_docs)

# Hybrid: Best score weighted more, with multi-doc boost
confidence = (0.7 * best_score + 0.3 * avg_score)

# Boost if we have multiple good matches
if len([d for d in retrieved_docs if d.get('combined_score', 0) > 0.6]) >= 3:
    confidence = min(1.0, confidence * 1.1)  # 10% boost, cap at 100%

logger.info(f"🎯 Confidence calculation: best={best_score:.2%}, avg={avg_score:.2%}, final={confidence:.2%}")
```

---

### **FIX #6: Add Comprehensive Logging** 🟢 MEDIUM
**File:** `rag_system/generation/rag_pipeline.py`

Add after line 253:

```python
# Enhanced logging for debugging
logger.info(f"🔍 RETRIEVAL DEBUG:")
logger.info(f"   Query: {query[:100]}...")
logger.info(f"   Filters Applied: {filters}")
logger.info(f"   Documents Retrieved: {len(retrieved_docs)}")

if retrieved_docs:
    for i, doc in enumerate(retrieved_docs[:3]):  # Log top 3
        logger.info(f"   Doc {i+1}:")
        logger.info(f"      Score: {doc.get('combined_score', 0):.3f}")
        logger.info(f"      Metadata: {doc.get('metadata', {})}")
        logger.info(f"      Text snippet: {doc.get('text', '')[:100]}...")

logger.info(f"   Final Confidence: {confidence:.2%} (threshold: {self.min_confidence:.2%})")
logger.info(f"   Will use: {'RAG' if confidence >= self.min_confidence else 'FALLBACK'}")
```

---

## **TESTING CHECKLIST**

After applying fixes, verify each feature works with RAG:

### **✅ Quiz Generation Test**
```bash
# Expected: RAG confidence > 80%, quiz based on NCERT content
curl -X POST http://localhost:8080/api/quiz \
  -H "Content-Type: application/json" \
  -d '{
    "studentClass": "8",
    "subject": "Science",
    "topic": "Photosynthesis",
    "language": "English",
    "numberOfQuestions": 5
  }'
```

**Verify:**
- Response includes `_ragMetadata.source: 'RAG'` (not 'FALLBACK_LLM')
- Questions reference NCERT concepts
- Server logs show: "✅ RAG SUCCESS" and confidence > 80%

---

### **✅ Lesson Planning Test**
```bash
curl -X POST http://localhost:8080/api/generate-lesson \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Science",
    "topic": "Force and Pressure",
    "gradeLevel": "8",
    "language": "English"
  }'
```

**Verify:**
- Lesson content matches NCERT curriculum structure
- Uses NCERT terminology
- RAG metadata shows curriculum sources

---

### **✅ Feynman Explanation Test**
```bash
curl -X POST http://localhost:8080/api/feynman-explanation \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Microorganisms",
    "gradeLevel": "8"
  }'
```

**Verify:**
- Explanation uses NCERT content
- Grade-appropriate language
- References textbook examples

---

## **SUCCESS CRITERIA**

✅ **RAG retrieves documents with 80%+ confidence for curriculum topics**  
✅ **All features (Quiz, Lesson, Feynman, Debate) use RAG when topic is curriculum-related**  
✅ **Fallback only triggers for NON-curriculum topics** (e.g., "Quantum Computing" for Class 8)  
✅ **Generated content matches NCERT textbook accuracy and terminology**  
✅ **Metadata correctly shows source as 'RAG' with confidence scores**  
✅ **Server logs show: "✅ RAG SUCCESS" not "⚠️ RAG SUGGESTS FALLBACK"**

---

## **FILES TO MODIFY** (Summary)

1. ✅ `rag_system/generation/rag_pipeline.py` - Fix filters, confidence calculation, logging
2. ✅ `rag_system/retrieval/retriever.py` - Fix reranker normalization
3. ✅ `rag_system/api/rag_endpoints.py` - Pass prompt_type parameter
4. ✅ `aiedddddd/server.cjs` - Improve query construction (all endpoints)
5. ✅ `aiedddddd/rag-client.cjs` - Add debug logging

---

## **IMPORTANT NOTES**

⚠️ **Before making changes:** Run Step 1 debugging script to identify actual metadata field names  
⚠️ **Test incrementally:** Apply one fix at a time and test  
⚠️ **Check server logs:** RAG API should log retrieval details  
⚠️ **Don't modify document ingestion:** 196 documents are already correctly ingested  
⚠️ **Keep fallback mechanism:** It should still work for non-curriculum topics

---

## **EXPECTED FINAL BEHAVIOR**

**When student asks:** "Generate quiz on Photosynthesis for Class 8 Science"

**RAG Should:**
1. ✅ Query ChromaDB with filters: `grade=8`, `subject='Science'`
2. ✅ Retrieve 5-15 documents about photosynthesis from NCERT curriculum
3. ✅ Calculate confidence > 80% based on retrieval + reranking scores
4. ✅ Generate quiz using QuizPromptTemplate with curriculum context
5. ✅ Return response with `source: 'RAG'` and high confidence

**Logs Should Show:**
```
📚 RAG Query: Generate 5 NCERT-based multiple choice quiz...
🔍 RAG Pipeline - Filters: {'grade': 8, 'subject': 'Science'}
📚 Retrieved 8 documents
🎯 Average retrieval confidence: 85.34%
✅ RAG SUCCESS (1850ms)
   📖 Sources: 8
   🎯 Confidence: 85.34%
   📝 Response length: 1247 chars
```

---

**PRIORITY:** Fix metadata field names first (FIX #1), then improve queries (FIX #2). Test after each fix.
