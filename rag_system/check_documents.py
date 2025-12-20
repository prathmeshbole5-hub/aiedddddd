"""
Quick script to check what documents are in ChromaDB and their metadata
"""
import chromadb
from pathlib import Path

# Connect to ChromaDB
persist_dir = Path(__file__).parent / "data" / "vector_store" / "chroma_db"
client = chromadb.PersistentClient(path=str(persist_dir))

# Get collection
collection = client.get_or_create_collection("educational_content")

print(f"📊 Total documents in ChromaDB: {collection.count()}")
print("\n" + "="*60)

# Get first 5 documents to see their metadata
results = collection.get(limit=5, include=['metadatas', 'documents'])

print("📄 Sample Documents and their Metadata:")
print("="*60)

for i, (doc_id, metadata, text) in enumerate(zip(results['ids'], results['metadatas'], results['documents']), 1):
    print(f"\n{i}. Document ID: {doc_id}")
    print(f"   Metadata: {metadata}")
    print(f"   Text preview: {text[:100]}...")
    print("-"*60)

# Check unique values for key fields
print("\n" + "="*60)
print("📋 Checking metadata field values...")
print("="*60)

all_results = collection.get(include=['metadatas'])
metadatas = all_results['metadatas']

# Extract unique values
subjects = set()
grades = set()
grade_levels = set()

for meta in metadatas:
    if 'subject' in meta:
        subjects.add(meta['subject'])
    if 'grade' in meta:
        grades.add(str(meta['grade']))
    if 'grade_level' in meta:
        grade_levels.add(str(meta['grade_level']))

print(f"\n✅ Unique 'subject' values: {subjects}")
print(f"✅ Unique 'grade' values: {grades}")
print(f"✅ Unique 'grade_level' values: {grade_levels}")

# Check if documents match query filters
print("\n" + "="*60)
print("🔍 Testing filter: grade_level=8, subject='science'")
print("="*60)

matching_docs = collection.get(
    where={"$and": [
        {"grade_level": 8},
        {"subject": "science"}
    ]},
    limit=10,
    include=['metadatas']
)

print(f"\n✅ Found {len(matching_docs['ids'])} matching documents!")

if matching_docs['ids']:
    print("\nSample matching metadata:")
    for i, metadata in enumerate(matching_docs['metadatas'][:3], 1):
        print(f"{i}. {metadata}")
else:
    print("❌ NO DOCUMENTS MATCHED! This is why RAG is failing!")
    print("\nTrying without filters to see what we have...")
    
    # Try to get any document
    any_doc = collection.get(limit=1, include=['metadatas'])
    if any_doc['ids']:
        print(f"\nExample document metadata: {any_doc['metadatas'][0]}")
