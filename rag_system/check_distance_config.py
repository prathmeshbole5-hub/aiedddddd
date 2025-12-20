import chromadb

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

print(f"Collection name: {collection.name}")
print(f"Collection metadata: {collection.metadata}")
print(f"Collection count: {collection.count()}")

# Check distance function
print(f"\nDistance function (hnsw:space): {collection.metadata.get('hnsw:space', 'NOT SET')}")
