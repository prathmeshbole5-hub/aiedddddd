"""
Test that the corrected filters now match documents
"""
import chromadb
from pathlib import Path

# Connect to ChromaDB
persist_dir = Path(__file__).parent / "data" / "vector_store" / "chroma_db"
client = chromadb.PersistentClient(path=str(persist_dir))
collection = client.get_or_create_collection("educational_content")

print("🔍 Testing CORRECTED filters...")
print("="*60)

# Test with corrected filters: 'grade' (not 'grade_level') and 'Science' (capitalized)
matching_docs = collection.get(
    where={"$and": [
        {"grade": 8},
        {"subject": "Science"}
    ]},
    limit=5,
    include=['metadatas', 'documents']
)

print(f"\n✅ Found {len(matching_docs['ids'])} matching documents with grade=8, subject='Science'!")

if matching_docs['ids']:
    print("\n📄 Sample matching documents:")
    for i, (doc_id, metadata, text) in enumerate(zip(matching_docs['ids'][:3], matching_docs['metadatas'][:3], matching_docs['documents'][:3]), 1):
        print(f"\n{i}. ID: {doc_id}")
        print(f"   Metadata: grade={metadata.get('grade')}, subject={metadata.get('subject')}, chapter={metadata.get('chapter')}")
        print(f"   Text: {text[:150]}...")
    print("\n🎉 RAG WILL NOW WORK!")
else:
    print("❌ Still no matches - something else is wrong")
