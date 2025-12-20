"""
Retriever - Hybrid search with vector similarity and keyword matching
Includes reranking for better results
"""

import logging
from typing import List, Dict, Optional
import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import CrossEncoder

logger = logging.getLogger(__name__)


class Retriever:
    """Hybrid retrieval system with vector search and keyword matching"""
    
    def __init__(self, vector_store, vectorizer, reranker_model: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"):
        """
        Initialize retriever
        
        Args:
            vector_store: VectorStore instance
            vectorizer: Vectorizer instance
            reranker_model: Cross-encoder model for reranking
        """
        self.vector_store = vector_store
        self.vectorizer = vectorizer
        
        # Initialize reranker
        try:
            self.reranker = CrossEncoder(reranker_model)
            logger.info(f"Loaded reranker model: {reranker_model}")
        except Exception as e:
            logger.warning(f"Failed to load reranker: {str(e)}. Reranking disabled.")
            self.reranker = None
    
    def retrieve(self, query: str, top_k: int = 5, filters: Dict = None,
                use_reranking: bool = True) -> List[Dict]:
        """
        Retrieve relevant documents
        
        Args:
            query: Search query
            top_k: Number of results to return
            filters: Metadata filters
            use_reranking: Whether to use reranking
            
        Returns:
            List of retrieved documents with scores
        """
        logger.info(f"Retrieving documents for query: {query[:50]}...")
        logger.info(f"🔍 Filters being applied: {filters}")
        
        # Generate query embedding
        query_embedding = self.vectorizer.embed_text(query)
        logger.info(f"📊 Generated embedding shape: {query_embedding.shape}, first 3 values: {query_embedding[:3]}")
        
        # Get more candidates if we're going to rerank
        retrieval_k = top_k * 3 if use_reranking and self.reranker else top_k
        
        logger.info(f"📚 Querying vector store with top_k={retrieval_k}, filters={filters}")
        
        # Vector search
        results = self.vector_store.query(
            query_embedding=query_embedding.tolist(),
            top_k=retrieval_k,
            filters=filters
        )
        
        logger.info(f"📦 Vector store returned {len(results)} results")
        
        if not results:
            logger.warning("No results found")
            return []
        
        # Add retrieval scores
        for result in results:
            result['retrieval_score'] = result.get('similarity', 0.0)
        
        # Rerank if enabled
        if use_reranking and self.reranker and len(results) > 1:
            results = self._rerank(query, results, top_k)
        else:
            results = results[:top_k]
        
        logger.info(f"Retrieved {len(results)} documents")
        return results
    
    def _rerank(self, query: str, results: List[Dict], top_k: int) -> List[Dict]:
        """
        Rerank results using cross-encoder
        
        Args:
            query: Search query
            results: Retrieved results
            top_k: Number of results to return
            
        Returns:
            Reranked results
        """
        try:
            # Prepare pairs for reranking
            pairs = [[query, result['text']] for result in results]
            
            # Get reranking scores
            rerank_scores = self.reranker.predict(pairs)
            
            # Apply sigmoid-based normalization to handle negative scores properly
            import math
            
            # Add reranking scores to results
            for result, raw_score in zip(results, rerank_scores):
                # Sigmoid transformation: maps (-inf, +inf) to (0, 1)
                # Score > 0 → similarity > 0.5, Score < 0 → similarity < 0.5
                normalized_score = 1 / (1 + math.exp(-raw_score))
                
                result['rerank_score'] = float(normalized_score)
                result['raw_rerank_score'] = float(raw_score)
                
                # Combined score (weighted average)
                # Only combine if retrieval_score is reasonable
                if result['retrieval_score'] > 0.3:  # Minimum retrieval threshold
                    result['combined_score'] = (
                        0.6 * result['retrieval_score'] + 
                        0.4 * result['rerank_score']
                    )
                else:
                    # Poor initial retrieval, downweight heavily
                    result['combined_score'] = 0.3 * result['retrieval_score'] + 0.1 * result['rerank_score']
                
                logger.debug(f"Reranked doc: raw={raw_score:.3f}, norm={normalized_score:.3f}, combined={result['combined_score']:.3f}")
            
            # Sort by combined score
            results.sort(key=lambda x: x['combined_score'], reverse=True)
            
            logger.info(f"Reranked {len(results)} results")
            return results[:top_k]
            
        except Exception as e:
            logger.error(f"Error during reranking: {str(e)}")
            return results[:top_k]
    
    def hybrid_search(self, query: str, corpus_texts: List[str], 
                     top_k: int = 5) -> List[int]:
        """
        Hybrid search combining vector similarity and BM25
        (Useful when corpus is available)
        
        Args:
            query: Search query
            corpus_texts: List of texts to search
            top_k: Number of results
            
        Returns:
            Indices of top results
        """
        # Vector search
        query_embedding = self.vectorizer.embed_text(query)
        corpus_embeddings = self.vectorizer.embed_batch(corpus_texts, show_progress=False)
        
        vector_scores = []
        for emb in corpus_embeddings:
            similarity = self.vectorizer.compute_similarity(query_embedding, emb)
            vector_scores.append(similarity)
        
        # BM25 search
        tokenized_corpus = [text.lower().split() for text in corpus_texts]
        bm25 = BM25Okapi(tokenized_corpus)
        bm25_scores = bm25.get_scores(query.lower().split())
        
        # Normalize scores
        vector_scores = np.array(vector_scores)
        vector_scores = (vector_scores - vector_scores.min()) / (vector_scores.max() - vector_scores.min() + 1e-10)
        
        bm25_scores = np.array(bm25_scores)
        bm25_scores = (bm25_scores - bm25_scores.min()) / (bm25_scores.max() - bm25_scores.min() + 1e-10)
        
        # Combine scores (60% vector, 40% BM25)
        combined_scores = 0.6 * vector_scores + 0.4 * bm25_scores
        
        # Get top k
        top_indices = np.argsort(combined_scores)[-top_k:][::-1]
        
        return top_indices.tolist()


class MultiQueryRetriever:
    """Generate multiple queries for better retrieval"""
    
    def __init__(self, retriever: Retriever):
        """
        Initialize multi-query retriever
        
        Args:
            retriever: Base retriever instance
        """
        self.retriever = retriever
    
    def generate_queries(self, query: str) -> List[str]:
        """
        Generate multiple variations of the query
        
        Args:
            query: Original query
            
        Returns:
            List of query variations
        """
        queries = [query]
        
        # Simple query expansion strategies
        # 1. Add question words if not present
        question_words = ['what', 'how', 'why', 'when', 'where', 'explain']
        has_question = any(word in query.lower() for word in question_words)
        
        if not has_question:
            queries.append(f"What is {query}?")
            queries.append(f"Explain {query}")
        
        # 2. Add context
        if 'class' not in query.lower() and 'grade' not in query.lower():
            queries.append(f"{query} for students")
        
        # 3. Add educational context
        queries.append(f"{query} in education")
        
        return queries[:3]  # Limit to 3 variations
    
    def retrieve(self, query: str, top_k: int = 5, filters: Dict = None) -> List[Dict]:
        """
        Retrieve using multiple query variations
        
        Args:
            query: Search query
            top_k: Number of results
            filters: Metadata filters
            
        Returns:
            Deduplicated results
        """
        queries = self.generate_queries(query)
        logger.info(f"Generated {len(queries)} query variations")
        
        all_results = []
        seen_texts = set()
        
        for q in queries:
            results = self.retriever.retrieve(q, top_k=top_k, filters=filters)
            
            for result in results:
                # Deduplicate by text
                text_hash = hash(result['text'][:100])  # Use first 100 chars
                if text_hash not in seen_texts:
                    seen_texts.add(text_hash)
                    all_results.append(result)
        
        # Sort by score and return top k
        all_results.sort(key=lambda x: x.get('combined_score', x.get('retrieval_score', 0)), reverse=True)
        
        return all_results[:top_k]


if __name__ == "__main__":
    # Test retriever
    logging.basicConfig(level=logging.INFO)
    
    print("Retriever module loaded successfully!")
    print("Components: Retriever, MultiQueryRetriever")
