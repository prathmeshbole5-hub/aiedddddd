import chromadb

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

# Test with proper $and operator
where_filter = {
    "$and": [
        {"grade": 8},
        {"subject": "Science"}
    ]
}

print(f"Testing filter: {where_filter}")

query_result = collection.query(
    query_texts=['photosynthesis'],
    n_results=5,
    where=where_filter,
    include=['metadatas', 'distances']
)

print(f"\n✅ SUCCESS: Found {len(query_result['ids'][0])} documents")

for i, (doc_id, metadata, distance) in enumerate(zip(
    query_result['ids'][0], 
    query_result['metadatas'][0],
    query_result['distances'][0]
)):
    print(f'\nResult {i+1}:')
    print(f'  Grade: {metadata.get("grade")}')
    print(f'  Subject: {metadata.get("subject")}')
    print(f'  Topic: {metadata.get("topic")}')
    print(f'  Chapter: {metadata.get("chapter")}')
    print(f'  Distance: {distance:.4f}')
    print(f'  Similarity: {(1 / (1 + distance)):.4f}')
