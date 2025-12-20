import chromadb
import sys

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')

print("Current collections:")
collections = client.list_collections()
for coll in collections:
    print(f"  - {coll.name}: {coll.count()} docs, metadata={coll.metadata}")

print("\n⚠️  WARNING: This will DELETE the 'educational_content' collection!")
print("You will need to re-ingest all 196 documents after this.")
response = input("\nType 'YES' to proceed: ")

if response != 'YES':
    print("Aborted.")
    sys.exit(0)

try:
    client.delete_collection('educational_content')
    print("\n✅ Deleted 'educational_content' collection")
except Exception as e:
    print(f"\n❌ Error: {e}")
    sys.exit(1)

# Recreate with proper settings
try:
    collection = client.create_collection(
        name='educational_content',
        metadata={"hnsw:space": "cosine"}  # USE COSINE SIMILARITY
    )
    print(f"\n✅ Created new 'educational_content' collection")
    print(f"   Metadata: {collection.metadata}")
    print(f"   Distance function: {collection.metadata.get('hnsw:space')}")
    print("\n📌 Next step: Re-run document ingestion to add 196 documents")
    print("   Command: python ingest_documents.py")
except Exception as e:
    print(f"\n❌ Error creating collection: {e}")
    sys.exit(1)
