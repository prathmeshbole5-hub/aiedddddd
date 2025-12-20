import sys
sys.path.insert(0, 'C:\\Users\\pc\\OneDrive\\Desktop\\AIEDUTHON-IIT2\\aiedddddd\\rag_system')

from ingestion.vectorizer import Vectorizer
import chromadb

# Test if embeddings are being generated
vectorizer = Vectorizer()

query = "Generate 5 NCERT quiz questions about photosynthesis for Class 8 Science students"
print(f"Query: {query[:80]}...")

embedding = vectorizer.embed_text(query)
print(f"\nEmbedding shape: {embedding.shape}")
print(f"Embedding type: {type(embedding)}")
print(f"First 5 values: {embedding[:5]}")

# Convert to list and test with ChromaDB directly
embedding_list = embedding.tolist()
print(f"\nAs list length: {len(embedding_list)}")

# Test with ChromaDB
client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

print("\n=== Direct ChromaDB query with generated embedding ===")
result = collection.query(
    query_embeddings=[embedding_list],
    n_results=5,
    where={"$and": [{"grade": 8}, {"subject": "Science"}]},
    include=['metadatas', 'distances']
)
print(f"Found: {len(result['ids'][0])} documents")
if result['ids'][0]:
    print(f"Top distance: {result['distances'][0][0]:.4f}")
    print(f"Top metadata: {result['metadatas'][0][0]}")
