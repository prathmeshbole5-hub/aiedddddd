import sys
sys.path.insert(0, 'C:\\Users\\pc\\OneDrive\\Desktop\\AIEDUTHON-IIT2\\aiedddddd\\rag_system')

from storage.vector_store import VectorStore
from ingestion.vectorizer import Vectorizer
from retrieval.retriever import Retriever
from generation.rag_pipeline import RAGPipeline, GroqProvider
import os

print("=" * 60)
print("COMPREHENSIVE RAG TEST")
print("=" * 60)

# Initialize components
print("\n1. Initializing components...")
vectorizer = Vectorizer()
vector_store = VectorStore(store_type="chromadb", persist_directory='data/vector_store/chroma_db', collection_name="educational_content")
retriever = Retriever(vector_store, vectorizer)

# Check document count
print(f"   Documents in store: {vector_store.store.collection.count()}")

# Test 1: Query WITHOUT filters
print("\n2. Testing retrieval WITHOUT filters...")
results = retriever.retrieve(
    query="photosynthesis",
    top_k=5,
    filters=None,
    use_reranking=False
)
print(f"   Results: {len(results)} documents")
if results:
    print(f"   Top score: {results[0].get('retrieval_score', 0):.3f}")

# Test 2: Query WITH filters (grade=8, subject=Science)
print("\n3. Testing retrieval WITH filters (grade=8, subject=Science)...")
filters = {'grade': 8, 'subject': 'Science'}
results = retriever.retrieve(
    query="photosynthesis",
    top_k=5,
    filters=filters,
    use_reranking=False
)
print(f"   Results: {len(results)} documents")
if results:
    print(f"   Top score: {results[0].get('retrieval_score', 0):.3f}")
    print(f"   Metadata: {results[0].get('metadata', {})}")

# Test 3: Full RAG pipeline with GROQ (if API key available)
print("\n4. Testing FULL RAG pipeline...")
try:
    groq_key = os.getenv('GROQ_API_KEY')
    if groq_key:
        llm = GroqProvider(groq_key)
        rag = RAGPipeline(retriever, llm, min_confidence=0.40)
        
        result = rag.generate(
            query="Generate 5 quiz questions about photosynthesis for Class 8 Science students",
            grade_level=8,
            subject="Science",
            language="en",
            prompt_type="quiz",
            topic="Photosynthesis",
            num_questions=5,
            return_sources=True
        )
        
        print(f"   Retrieved: {result.get('metadata', {}).get('retrieved_count', 0)} documents")
        print(f"   Confidence: {result.get('confidence', 0):.2%}")
        print(f"   Response: {'YES' if result.get('response') else 'NO'}")
        print(f"   Should fallback: {result.get('metadata', {}).get('should_fallback', False)}")
    else:
        print("   SKIPPED - No GROQ_API_KEY found")
except Exception as e:
    print(f"   ERROR: {e}")

print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)
