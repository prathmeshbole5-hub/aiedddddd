import chromadb
from pathlib import Path

client = chromadb.PersistentClient(path='data/vector_store/chroma_db')
collection = client.get_collection('educational_content')

# Get sample documents
results = collection.get(limit=5, include=['metadatas', 'documents'])

print('=== SAMPLE DOCUMENT METADATA ===')
for i, metadata in enumerate(results['metadatas']):
    print(f'\nDocument {i+1}:')
    print(f'  Keys: {list(metadata.keys())}')
    print(f'  Values: {metadata}')
    doc_text = results['documents'][i][:100] if results['documents'][i] else ''
    print(f'  Text snippet: {doc_text}...')

# Test queries with different field names
print('\n=== TESTING FILTER QUERIES ===')

# Test 1: grade + subject (lowercase)
try:
    query_result = collection.query(
        query_texts=['photosynthesis'],
        n_results=3,
        where={'grade': 8, 'subject': 'Science'},
        include=['metadatas', 'distances']
    )
    print(f'\nTest 1 (grade=8, subject=Science): Found {len(query_result["ids"][0])} documents')
except Exception as e:
    print(f'\nTest 1 FAILED: {e}')

# Test 2: Grade + Subject (capitalized)
try:
    query_result = collection.query(
        query_texts=['photosynthesis'],
        n_results=3,
        where={'Grade': 8, 'Subject': 'Science'},
        include=['metadatas', 'distances']
    )
    print(f'\nTest 2 (Grade=8, Subject=Science): Found {len(query_result["ids"][0])} documents')
except Exception as e:
    print(f'\nTest 2 FAILED: {e}')

# Test 3: No filters
query_result = collection.query(
    query_texts=['photosynthesis'],
    n_results=3,
    include=['metadatas', 'distances']
)
print(f'\nTest 3 (No filters): Found {len(query_result["ids"][0])} documents')
for i, (doc_id, metadata, distance) in enumerate(zip(
    query_result['ids'][0], 
    query_result['metadatas'][0],
    query_result['distances'][0]
)):
    print(f'\nResult {i+1}:')
    print(f'  ID: {doc_id[:50]}...')
    print(f'  Metadata: {metadata}')
    print(f'  Distance: {distance:.4f}')
