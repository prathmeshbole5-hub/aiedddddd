import chromadb
import sys

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

# Test 1: Query WITHOUT filters
print("=== TEST 1: Query without filters ===")
result = collection.query(
    query_texts=["Generate quiz questions about photosynthesis for Class 8 Science students"],
    n_results=5,
    include=['metadatas', 'distances']
)
print(f"Found: {len(result['ids'][0])} documents")
if result['ids'][0]:
    print(f"Top distance: {result['distances'][0][0]:.4f}")
    print(f"Top metadata: {result['metadatas'][0][0]}")

# Test 2: Query WITH filters (using $and)
print("\n=== TEST 2: Query WITH filters (grade=8, subject=Science) ===")
result = collection.query(
    query_texts=["Generate quiz questions about photosynthesis for Class 8 Science students"],
    n_results=5,
    where={"$and": [{"grade": 8}, {"subject": "Science"}]},
    include=['metadatas', 'distances']
)
print(f"Found: {len(result['ids'][0])} documents")
if result['ids'][0]:
    for i in range(min(3, len(result['ids'][0]))):
        print(f"\nDoc {i+1}:")
        print(f"  Distance: {result['distances'][0][i]:.4f}")
        print(f"  Grade: {result['metadatas'][0][i].get('grade')}")
        print(f"  Subject: {result['metadatas'][0][i].get('subject')}")

# Test 3: Check total documents with these filters
print("\n=== TEST 3: Count docs with grade=8, subject=Science ===")
try:
    # Get all docs matching filters
    all_docs = collection.get(
        where={"$and": [{"grade": 8}, {"subject": "Science"}]},
        limit=100
    )
    print(f"Total documents with grade=8 AND subject=Science: {len(all_docs['ids'])}")
except Exception as e:
    print(f"Error: {e}")

# Test 4: Try simpler query
print("\n=== TEST 4: Simple query (just 'photosynthesis') ===")
result = collection.query(
    query_texts=["photosynthesis"],
    n_results=5,
    where={"$and": [{"grade": 8}, {"subject": "Science"}]},
    include=['metadatas', 'distances']
)
print(f"Found: {len(result['ids'][0])} documents")

# Test 5: Query with only grade filter
print("\n=== TEST 5: Query with ONLY grade=8 filter ===")
result = collection.query(
    query_texts=["photosynthesis"],
    n_results=5,
    where={"grade": 8},
    include=['metadatas', 'distances']
)
print(f"Found: {len(result['ids'][0])} documents")
