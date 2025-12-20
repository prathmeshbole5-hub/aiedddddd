"""
Document Ingestion Script for Educational Content
Loads all JSON documents from data/documents folder into the RAG system
"""

import os
import json
import sys
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).parent))

from ingestion import DocumentLoader, TextProcessor, Vectorizer
from storage import VectorStore, MetadataManager
from config import *

def ingest_all_documents():
    """Ingest all JSON documents from data/documents folder"""
    
    print("=" * 60)
    print("📚 STARTING DOCUMENT INGESTION")
    print("=" * 60)
    
    # Initialize components
    print("\n🔧 Initializing RAG components...")
    vectorizer = Vectorizer(EMBEDDING_MODEL)
    vector_store = VectorStore(
        store_type="chromadb",
        persist_directory=CHROMA_PERSIST_DIR,
        collection_name="educational_content"
    )
    metadata_manager = MetadataManager()
    text_processor = TextProcessor()
    
    # Get documents directory
    docs_dir = Path(__file__).parent / "data" / "documents"
    
    if not docs_dir.exists():
        print(f"❌ ERROR: Documents directory not found: {docs_dir}")
        return
    
    # Find all JSON files
    json_files = list(docs_dir.glob("*.json"))
    
    if not json_files:
        print(f"❌ ERROR: No JSON files found in {docs_dir}")
        return
    
    print(f"\n📁 Found {len(json_files)} JSON files to process")
    print("-" * 60)
    
    total_chunks = 0
    successful_files = 0
    failed_files = []
    
    for json_file in json_files:
        try:
            print(f"\n📄 Processing: {json_file.name}")
            
            # Load JSON
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            # Extract metadata from filename
            # Format: class08_science_ch01_json.json
            filename_parts = json_file.stem.replace('_json', '').split('_')
            
            # Default metadata
            file_metadata = {
                "source_file": json_file.name,
                "board": "cbse",
                "language": "en"
            }
            
            # Parse grade/class
            if len(filename_parts) > 0 and filename_parts[0].startswith('class'):
                try:
                    grade = int(filename_parts[0].replace('class', ''))
                    file_metadata["grade"] = grade
                    file_metadata["grade_level"] = grade  # Also add grade_level for filtering
                except:
                    file_metadata["grade"] = 8  # default
                    file_metadata["grade_level"] = 8
            
            # Parse subject
            if len(filename_parts) > 1:
                subject = filename_parts[1]
                file_metadata["subject"] = subject
            
            # Parse chapter
            if len(filename_parts) > 2:
                chapter = filename_parts[2]
                file_metadata["chapter"] = chapter
            
            # Process documents array
            documents_array = data.get("documents", [data])  # Handle both formats
            
            file_chunks = 0
            for doc in documents_array:
                # Merge document metadata with file metadata
                doc_metadata = doc.get("metadata", {})
                merged_metadata = {**file_metadata, **doc_metadata}
                
                # Extract content
                content_obj = doc.get("content", {})
                
                # Build full text from content
                text_parts = []
                
                # Add chapter/title
                if "chapter" in doc:
                    text_parts.append(f"Chapter: {doc['chapter']}")
                if "title" in content_obj:
                    text_parts.append(f"Title: {content_obj['title']}")
                
                # Add all text content recursively
                def extract_text(obj, prefix=""):
                    if isinstance(obj, str):
                        return obj
                    elif isinstance(obj, dict):
                        texts = []
                        for key, value in obj.items():
                            if key not in ['id', 'source', 'page', 'metadata']:
                                result = extract_text(value, f"{prefix}{key}: ")
                                if result:
                                    texts.append(result)
                        return "\n".join(texts)
                    elif isinstance(obj, list):
                        texts = []
                        for item in obj:
                            result = extract_text(item, prefix)
                            if result:
                                texts.append(result)
                        return "\n".join(texts)
                    return ""
                
                content_text = extract_text(content_obj)
                text_parts.append(content_text)
                
                full_text = "\n\n".join(text_parts)
                
                if len(full_text.strip()) < 50:  # Skip very short content
                    continue
                
                # Add source and page info
                if "source" in doc:
                    merged_metadata["source"] = doc["source"]
                if "page" in doc:
                    merged_metadata["page"] = doc["page"]
                if "id" in doc:
                    merged_metadata["doc_id"] = doc["id"]
                
                # Chunk the text
                chunk_texts = text_processor.chunk_text(full_text)
                
                if chunk_texts:
                    # Generate embeddings
                    embeddings = vectorizer.embed_batch(chunk_texts, show_progress=False)
                    
                    # Prepare chunks in the format expected by VectorStore
                    chunks = []
                    for idx, (text, embedding) in enumerate(zip(chunk_texts, embeddings)):
                        chunk_metadata = merged_metadata.copy()
                        chunk_metadata['chunk_id'] = idx
                        chunks.append({
                            'text': text,
                            'embedding': embedding.tolist() if hasattr(embedding, 'tolist') else embedding,
                            'metadata': chunk_metadata
                        })
                    
                    # Add to vector store
                    vector_store.add_chunks(chunks)
                    
                    file_chunks += len(chunk_texts)
                    total_chunks += len(chunk_texts)
            
            print(f"   ✅ Successfully processed: {file_chunks} chunks")
            successful_files += 1
            
        except Exception as e:
            print(f"   ❌ ERROR processing {json_file.name}: {str(e)}")
            failed_files.append(json_file.name)
    
    # Final summary
    print("\n" + "=" * 60)
    print("📊 INGESTION SUMMARY")
    print("=" * 60)
    print(f"✅ Successful files: {successful_files}/{len(json_files)}")
    print(f"📦 Total chunks created: {total_chunks}")
    print(f"💾 Vector store document count: {vector_store.get_count()}")
    
    if failed_files:
        print(f"\n❌ Failed files ({len(failed_files)}):")
        for failed in failed_files:
            print(f"   - {failed}")
    
    print("\n" + "=" * 60)
    print("🎉 INGESTION COMPLETE!")
    print("=" * 60)
    print("\n💡 Your RAG system is now ready to use!")
    print("   Start the API server: python -m uvicorn api.rag_endpoints:app --host 127.0.0.1 --port 8001")
    print()

if __name__ == "__main__":
    ingest_all_documents()
