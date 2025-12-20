import sys
sys.path.insert(0, 'C:\\Users\\pc\\OneDrive\\Desktop\\AIEDUTHON-IIT2\\aiedddddd\\rag_system')

from storage.vector_store import VectorStore
from ingestion.vectorizer import Vectorizer
from retrieval.retriever import Retriever

# Initialize components
print("Initializing components...")
vectorizer = Vectorizer()
vector_store = VectorStore(store_type="chromadb", persist_directory='data/vector_store/chroma_db', collection_name="educational_content")
retriever = Retriever(vector_store, vectorizer)

# Test retrieval with filters
query = "Generate 5 quiz questions about photosynthesis for Class 8 Science students"
filters = {
    'grade': 8,
    'subject': 'Science'
}

print(f"\nQuery: {query}")
print(f"Filters: {filters}")

results = retriever.retrieve(query=query, top_k=5, filters=filters, use_reranking=True)

print(f"\nRESULTS:")
print(f"  Retrieved: {len(results)} documents")

if results:
    for i, result in enumerate(results[:3], 1):
        print(f"\n  Doc {i}:")
        print(f"    Score: {result.get('combined_score', result.get('retrieval_score', 0)):.3f}")
        print(f"    Metadata: {result.get('metadata', {})}")
        print(f"    Text: {result.get('text', '')[:100]}...")
else:
    print("  ❌ No documents retrieved!")

