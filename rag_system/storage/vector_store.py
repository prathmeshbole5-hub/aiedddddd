"""
Vector Store - ChromaDB and FAISS implementations
Both are FREE and work locally
"""

import logging
from typing import List, Dict, Optional, Tuple
import json
from pathlib import Path
import numpy as np

# ChromaDB
import chromadb
from chromadb.config import Settings

# FAISS
import faiss

logger = logging.getLogger(__name__)


class ChromaVectorStore:
    """Vector store using ChromaDB (FREE, persistent, easy to use)"""
    
    def __init__(self, persist_directory: str, collection_name: str = "educational_content"):
        """
        Initialize ChromaDB vector store
        
        Args:
            persist_directory: Directory to persist the database
            collection_name: Name of the collection
        """
        self.persist_directory = persist_directory
        self.collection_name = collection_name
        
        # Create directory if it doesn't exist
        Path(persist_directory).mkdir(parents=True, exist_ok=True)
        
        # Initialize ChromaDB client with persistence
        self.client = chromadb.PersistentClient(path=persist_directory)
        
        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}  # Use cosine similarity
        )
        
        logger.info(f"ChromaDB initialized: {persist_directory}/{collection_name}")
        logger.info(f"Current document count: {self.collection.count()}")
    
    def add_chunks(self, chunks: List[Dict]):
        """
        Add chunks with embeddings to the vector store
        
        Args:
            chunks: List of chunk dictionaries with 'text', 'embedding', and 'metadata'
        """
        if not chunks:
            logger.warning("No chunks to add")
            return
        
        # Prepare data for ChromaDB
        ids = []
        embeddings = []
        documents = []
        metadatas = []
        
        for idx, chunk in enumerate(chunks):
            # Generate unique ID with timestamp to avoid duplicates
            import time
            import hashlib
            text_hash = hashlib.md5(chunk['text'].encode()).hexdigest()[:8]
            chunk_id = f"{chunk['metadata'].get('source_file', 'unknown')}_{chunk['metadata'].get('chunk_id', idx)}_{text_hash}"
            ids.append(chunk_id)
            
            # Get embedding
            embeddings.append(chunk['embedding'])
            
            # Get text
            documents.append(chunk['text'])
            
            # Get metadata (convert to JSON-serializable format)
            metadata = chunk['metadata'].copy()
            # ChromaDB requires simple types
            for key, value in metadata.items():
                if isinstance(value, (list, dict)):
                    metadata[key] = json.dumps(value)
            metadatas.append(metadata)
        
        # Add to collection
        try:
            self.collection.add(
                ids=ids,
                embeddings=embeddings,
                documents=documents,
                metadatas=metadatas
            )
            logger.info(f"Added {len(chunks)} chunks to ChromaDB")
        except Exception as e:
            logger.error(f"Error adding chunks to ChromaDB: {str(e)}")
            raise
    
    def query(self, query_embedding: List[float], top_k: int = 5, 
             filters: Dict = None) -> List[Dict]:
        """
        Query the vector store
        
        Args:
            query_embedding: Query embedding vector
            top_k: Number of results to return
            filters: Metadata filters
            
        Returns:
            List of results with text, metadata, and distance
        """
        where_filter = self._build_filter(filters) if filters else None
        
        try:
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k,
                where=where_filter
            )
            
            # Format results
            formatted_results = []
            for i in range(len(results['ids'][0])):
                distance = results['distances'][0][i]
                # Convert distance to similarity score (0-1 range)
                # Using inverse relationship: smaller distance = higher similarity
                similarity = 1 / (1 + distance) if distance >= 0 else 0.0
                
                result = {
                    'id': results['ids'][0][i],
                    'text': results['documents'][0][i],
                    'metadata': results['metadatas'][0][i],
                    'distance': distance,
                    'similarity': similarity  # Normalized similarity score (0-1)
                }
                formatted_results.append(result)
            
            logger.info(f"Retrieved {len(formatted_results)} results from ChromaDB")
            return formatted_results
            
        except Exception as e:
            logger.error(f"Error querying ChromaDB: {str(e)}")
            return []
    
    def _build_filter(self, filters: Dict) -> Dict:
        """Build ChromaDB where filter from filters dict"""
        if not filters:
            return None
        
        # Remove None values
        valid_filters = {k: v for k, v in filters.items() if v is not None}
        
        if not valid_filters:
            return None
        
        # If multiple filters, use $and operator
        if len(valid_filters) > 1:
            where_filter = {
                "$and": [
                    {key: value} for key, value in valid_filters.items()
                ]
            }
        else:
            # Single filter doesn't need $and
            where_filter = valid_filters
        
        logger.info(f"🔍 Built ChromaDB filter: {where_filter}")
        return where_filter
    
    def delete_collection(self):
        """Delete the collection"""
        try:
            self.client.delete_collection(self.collection_name)
            logger.info(f"Deleted collection: {self.collection_name}")
        except Exception as e:
            logger.error(f"Error deleting collection: {str(e)}")
    
    def get_count(self) -> int:
        """Get total number of documents in collection"""
        return self.collection.count()


class FAISSVectorStore:
    """Vector store using FAISS (FREE, very fast, good for large datasets)"""
    
    def __init__(self, index_path: str, dimension: int = 384):
        """
        Initialize FAISS vector store
        
        Args:
            index_path: Path to save/load FAISS index
            dimension: Dimension of embeddings
        """
        self.index_path = index_path
        self.dimension = dimension
        self.metadata_path = f"{index_path}_metadata.json"
        
        # Create directory
        Path(index_path).parent.mkdir(parents=True, exist_ok=True)
        
        # Initialize or load index
        if Path(index_path).exists():
            self.index = faiss.read_index(index_path)
            logger.info(f"Loaded existing FAISS index: {index_path}")
        else:
            # Create new index (using cosine similarity)
            self.index = faiss.IndexFlatIP(dimension)  # Inner product for normalized vectors
            logger.info(f"Created new FAISS index: {index_path}")
        
        # Load metadata
        self.metadata = []
        if Path(self.metadata_path).exists():
            with open(self.metadata_path, 'r', encoding='utf-8') as f:
                self.metadata = json.load(f)
            logger.info(f"Loaded {len(self.metadata)} metadata entries")
    
    def add_chunks(self, chunks: List[Dict]):
        """
        Add chunks with embeddings to the vector store
        
        Args:
            chunks: List of chunk dictionaries
        """
        if not chunks:
            logger.warning("No chunks to add")
            return
        
        # Extract embeddings and normalize
        embeddings = np.array([chunk['embedding'] for chunk in chunks], dtype=np.float32)
        
        # Normalize for cosine similarity
        faiss.normalize_L2(embeddings)
        
        # Add to index
        self.index.add(embeddings)
        
        # Store metadata
        for chunk in chunks:
            self.metadata.append({
                'text': chunk['text'],
                'metadata': chunk['metadata']
            })
        
        # Save index and metadata
        self.save()
        
        logger.info(f"Added {len(chunks)} chunks to FAISS index")
    
    def query(self, query_embedding: List[float], top_k: int = 5, 
             filters: Dict = None) -> List[Dict]:
        """
        Query the vector store
        
        Args:
            query_embedding: Query embedding vector
            top_k: Number of results to return
            filters: Metadata filters (post-filtering)
            
        Returns:
            List of results
        """
        # Normalize query
        query_vec = np.array([query_embedding], dtype=np.float32)
        faiss.normalize_L2(query_vec)
        
        # Search (get more if we need to filter)
        search_k = top_k * 5 if filters else top_k
        distances, indices = self.index.search(query_vec, min(search_k, self.index.ntotal))
        
        # Format results
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx == -1:  # FAISS returns -1 for empty results
                continue
            
            metadata_entry = self.metadata[idx]
            result = {
                'text': metadata_entry['text'],
                'metadata': metadata_entry['metadata'],
                'similarity': float(dist)  # Already cosine similarity
            }
            
            # Apply filters
            if filters and not self._matches_filters(result['metadata'], filters):
                continue
            
            results.append(result)
            
            if len(results) >= top_k:
                break
        
        logger.info(f"Retrieved {len(results)} results from FAISS")
        return results
    
    def _matches_filters(self, metadata: Dict, filters: Dict) -> bool:
        """Check if metadata matches filters"""
        for key, value in filters.items():
            if key not in metadata or metadata[key] != value:
                return False
        return True
    
    def save(self):
        """Save index and metadata"""
        faiss.write_index(self.index, self.index_path)
        with open(self.metadata_path, 'w', encoding='utf-8') as f:
            json.dump(self.metadata, f, ensure_ascii=False, indent=2)
        logger.info(f"Saved FAISS index and metadata")
    
    def get_count(self) -> int:
        """Get total number of vectors in index"""
        return self.index.ntotal


class VectorStore:
    """Unified interface for vector stores"""
    
    def __init__(self, store_type: str = "chromadb", **kwargs):
        """
        Initialize vector store
        
        Args:
            store_type: Type of vector store ('chromadb' or 'faiss')
            **kwargs: Arguments for the specific store
        """
        self.store_type = store_type
        
        if store_type == "chromadb":
            self.store = ChromaVectorStore(**kwargs)
        elif store_type == "faiss":
            self.store = FAISSVectorStore(**kwargs)
        else:
            raise ValueError(f"Unsupported store type: {store_type}")
        
        logger.info(f"Initialized {store_type} vector store")
    
    def add_chunks(self, chunks: List[Dict]):
        """Add chunks to the store"""
        return self.store.add_chunks(chunks)
    
    def query(self, query_embedding: List[float], top_k: int = 5, 
             filters: Dict = None) -> List[Dict]:
        """Query the store"""
        return self.store.query(query_embedding, top_k, filters)
    
    def get_count(self) -> int:
        """Get document count"""
        return self.store.get_count()


if __name__ == "__main__":
    # Test vector stores
    logging.basicConfig(level=logging.INFO)
    
    print("Testing Vector Stores...")
    
    # Test ChromaDB
    print("\n1. Testing ChromaDB...")
    chroma_store = ChromaVectorStore(
        persist_directory="./test_chroma",
        collection_name="test_collection"
    )
    print(f"ChromaDB initialized. Count: {chroma_store.get_count()}")
    
    # Test FAISS
    print("\n2. Testing FAISS...")
    faiss_store = FAISSVectorStore(
        index_path="./test_faiss/index.faiss",
        dimension=384
    )
    print(f"FAISS initialized. Count: {faiss_store.get_count()}")
    
    print("\nVector store tests completed!")
