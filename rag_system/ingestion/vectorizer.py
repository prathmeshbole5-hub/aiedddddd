"""
Vectorizer - Generate embeddings for text chunks
Uses FREE multilingual embedding model
"""

import logging
from typing import List, Dict
import numpy as np
from sentence_transformers import SentenceTransformer
import torch

logger = logging.getLogger(__name__)


class Vectorizer:
    """Generate embeddings using sentence-transformers (FREE)"""
    
    def __init__(self, model_name: str = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"):
        """
        Initialize vectorizer with embedding model
        
        Args:
            model_name: Name of the sentence-transformers model
        """
        self.model_name = model_name
        logger.info(f"Loading embedding model: {model_name}")
        
        # Determine device (CPU or GPU)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Using device: {self.device}")
        
        # Load model
        try:
            self.model = SentenceTransformer(model_name, device=self.device)
            self.embedding_dimension = self.model.get_sentence_embedding_dimension()
            logger.info(f"Model loaded successfully. Embedding dimension: {self.embedding_dimension}")
        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            raise
    
    def embed_text(self, text: str) -> np.ndarray:
        """
        Generate embedding for a single text
        
        Args:
            text: Text to embed
            
        Returns:
            Embedding vector as numpy array
        """
        if not text or not text.strip():
            logger.warning("Empty text provided for embedding")
            return np.zeros(self.embedding_dimension)
        
        try:
            embedding = self.model.encode(text, convert_to_numpy=True)
            return embedding
        except Exception as e:
            logger.error(f"Error embedding text: {str(e)}")
            return np.zeros(self.embedding_dimension)
    
    def embed_batch(self, texts: List[str], batch_size: int = 32, 
                   show_progress: bool = True) -> np.ndarray:
        """
        Generate embeddings for multiple texts (more efficient)
        
        Args:
            texts: List of texts to embed
            batch_size: Number of texts to process at once
            show_progress: Whether to show progress bar
            
        Returns:
            Array of embeddings
        """
        if not texts:
            logger.warning("Empty text list provided")
            return np.array([])
        
        # Filter out empty texts
        valid_texts = [text if text and text.strip() else " " for text in texts]
        
        try:
            embeddings = self.model.encode(
                valid_texts,
                batch_size=batch_size,
                show_progress_bar=show_progress,
                convert_to_numpy=True
            )
            logger.info(f"Generated embeddings for {len(texts)} texts")
            return embeddings
        except Exception as e:
            logger.error(f"Error embedding batch: {str(e)}")
            return np.zeros((len(texts), self.embedding_dimension))
    
    def embed_chunks(self, chunks: List[Dict], batch_size: int = 32) -> List[Dict]:
        """
        Generate embeddings for processed chunks
        
        Args:
            chunks: List of chunk dictionaries from TextProcessor
            batch_size: Batch size for encoding
            
        Returns:
            Chunks with embeddings added
        """
        if not chunks:
            return []
        
        # Extract texts
        texts = [chunk['text'] for chunk in chunks]
        
        # Generate embeddings
        embeddings = self.embed_batch(texts, batch_size=batch_size)
        
        # Add embeddings to chunks
        for chunk, embedding in zip(chunks, embeddings):
            chunk['embedding'] = embedding.tolist()  # Convert to list for JSON serialization
        
        logger.info(f"Added embeddings to {len(chunks)} chunks")
        return chunks
    
    def compute_similarity(self, embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """
        Compute cosine similarity between two embeddings
        
        Args:
            embedding1: First embedding
            embedding2: Second embedding
            
        Returns:
            Similarity score (0-1)
        """
        # Normalize
        embedding1 = np.array(embedding1)
        embedding2 = np.array(embedding2)
        
        # Compute cosine similarity
        similarity = np.dot(embedding1, embedding2) / (
            np.linalg.norm(embedding1) * np.linalg.norm(embedding2)
        )
        
        return float(similarity)
    
    def find_most_similar(self, query_embedding: np.ndarray, 
                         embeddings: np.ndarray, top_k: int = 5) -> List[int]:
        """
        Find indices of most similar embeddings
        
        Args:
            query_embedding: Query embedding
            embeddings: Array of embeddings to search
            top_k: Number of top results to return
            
        Returns:
            Indices of most similar embeddings
        """
        # Normalize query
        query_embedding = np.array(query_embedding)
        query_norm = query_embedding / np.linalg.norm(query_embedding)
        
        # Normalize embeddings
        embeddings_norm = embeddings / np.linalg.norm(embeddings, axis=1, keepdims=True)
        
        # Compute similarities
        similarities = np.dot(embeddings_norm, query_norm)
        
        # Get top k indices
        top_indices = np.argsort(similarities)[-top_k:][::-1]
        
        return top_indices.tolist()


class EmbeddingCache:
    """Cache embeddings to avoid recomputation"""
    
    def __init__(self, cache_size: int = 1000):
        """
        Initialize embedding cache
        
        Args:
            cache_size: Maximum number of embeddings to cache
        """
        self.cache = {}
        self.cache_size = cache_size
        self.access_count = {}
    
    def get(self, text: str) -> np.ndarray:
        """Get embedding from cache"""
        text_hash = hash(text)
        if text_hash in self.cache:
            self.access_count[text_hash] += 1
            return self.cache[text_hash]
        return None
    
    def set(self, text: str, embedding: np.ndarray):
        """Add embedding to cache"""
        text_hash = hash(text)
        
        # If cache is full, remove least accessed item
        if len(self.cache) >= self.cache_size:
            least_accessed = min(self.access_count.items(), key=lambda x: x[1])[0]
            del self.cache[least_accessed]
            del self.access_count[least_accessed]
        
        self.cache[text_hash] = embedding
        self.access_count[text_hash] = 1
    
    def clear(self):
        """Clear cache"""
        self.cache.clear()
        self.access_count.clear()


# Convenience functions
def create_vectorizer(model_name: str = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2") -> Vectorizer:
    """Create a vectorizer instance"""
    return Vectorizer(model_name)


def embed_text(text: str, vectorizer: Vectorizer = None) -> np.ndarray:
    """Convenience function to embed text"""
    if vectorizer is None:
        vectorizer = Vectorizer()
    return vectorizer.embed_text(text)


if __name__ == "__main__":
    # Test the vectorizer
    logging.basicConfig(level=logging.INFO)
    
    print("Testing Vectorizer...")
    vectorizer = Vectorizer()
    
    # Test single embedding
    test_text = "Photosynthesis is the process by which plants make food using sunlight."
    embedding = vectorizer.embed_text(test_text)
    print(f"Embedding shape: {embedding.shape}")
    
    # Test Hindi text
    hindi_text = "प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा पौधे भोजन बनाते हैं।"
    hindi_embedding = vectorizer.embed_text(hindi_text)
    print(f"Hindi embedding shape: {hindi_embedding.shape}")
    
    # Test similarity
    similarity = vectorizer.compute_similarity(embedding, hindi_embedding)
    print(f"Similarity between English and Hindi: {similarity:.4f}")
    
    print("\nVectorizer test completed successfully!")
