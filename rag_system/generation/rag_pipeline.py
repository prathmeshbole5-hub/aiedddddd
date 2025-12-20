"""
RAG Pipeline - Main orchestrator integrating retrieval and generation
Supports multiple FREE LLM providers
"""

import logging
from typing import List, Dict, Optional, Tuple
import os
import json

# LLM imports (all FREE)
import httpx  # For Groq, Together API

# Optional Gemini support
GEMINI_AVAILABLE = False
genai = None
try:
    import google.genai as genai  # New Gemini SDK
    GEMINI_AVAILABLE = True
except ImportError:
    try:
        import google.generativeai as genai  # Legacy Gemini SDK
        GEMINI_AVAILABLE = True
    except Exception:
        pass  # Gemini not available

from .prompt_templates import create_rag_prompt, PromptTemplate

logger = logging.getLogger(__name__)


class LLMProvider:
    """Base class for LLM providers"""
    
    def generate(self, prompt: str, **kwargs) -> str:
        """Generate response from LLM"""
        raise NotImplementedError


class GroqProvider(LLMProvider):
    """Groq API provider (FREE - very fast)"""
    
    def __init__(self, api_key: str, model: str = "llama-3.3-70b-versatile"):
        self.api_key = api_key
        self.model = model
        self.base_url = "https://api.groq.com/openai/v1/chat/completions"
    
    def generate(self, prompt: str, temperature: float = 0.3, 
                max_tokens: int = 2000) -> str:
        """Generate response using Groq API"""
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            payload = {
                "model": self.model,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": temperature,
                "max_tokens": max_tokens
            }
            
            response = httpx.post(
                self.base_url,
                headers=headers,
                json=payload,
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_detail = response.text
                logger.error(f"Groq API error response: {error_detail}")
                logger.error(f"Prompt length: {len(prompt)} characters")
                
            response.raise_for_status()
            
            result = response.json()
            return result['choices'][0]['message']['content']
            
        except httpx.HTTPStatusError as e:
            error_msg = f"Groq API error: {str(e)}"
            if hasattr(e.response, 'text'):
                error_msg += f"\nResponse: {e.response.text}"
            logger.error(error_msg)
            raise
        except Exception as e:
            logger.error(f"Groq API error: {str(e)}")
            raise


class GoogleGeminiProvider(LLMProvider):
    """Google Gemini provider (FREE)"""
    
    def __init__(self, api_key: str, model: str = "gemini-pro"):
        if not GEMINI_AVAILABLE:
            raise ImportError("Google Gemini SDK not installed. Install with: pip install google-generativeai")
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(model)
    
    def generate(self, prompt: str, temperature: float = 0.3,
                max_tokens: int = 2000) -> str:
        """Generate response using Gemini API"""
        try:
            generation_config = {
                "temperature": temperature,
                "max_output_tokens": max_tokens,
            }
            
            response = self.model.generate_content(
                prompt,
                generation_config=generation_config
            )
            
            return response.text
            
        except Exception as e:
            logger.error(f"Gemini API error: {str(e)}")
            raise


class TogetherProvider(LLMProvider):
    """Together AI provider (FREE tier available)"""
    
    def __init__(self, api_key: str, model: str = "meta-llama/Llama-3-70b-chat-hf"):
        self.api_key = api_key
        self.model = model
        self.base_url = "https://api.together.xyz/v1/chat/completions"
    
    def generate(self, prompt: str, temperature: float = 0.3,
                max_tokens: int = 2000) -> str:
        """Generate response using Together API"""
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            payload = {
                "model": self.model,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": temperature,
                "max_tokens": max_tokens
            }
            
            response = httpx.post(
                self.base_url,
                headers=headers,
                json=payload,
                timeout=30.0
            )
            response.raise_for_status()
            
            result = response.json()
            return result['choices'][0]['message']['content']
            
        except Exception as e:
            logger.error(f"Together API error: {str(e)}")
            raise


class RAGPipeline:
    """Main RAG pipeline integrating retrieval and generation"""
    
    def __init__(self, retriever, llm_provider: LLMProvider,
                 min_confidence: float = 0.40):
        """
        Initialize RAG pipeline
        
        Args:
            retriever: Retriever instance
            llm_provider: LLM provider instance
            min_confidence: Minimum confidence score threshold (default 0.40 for 384-dim embeddings)
        """
        self.retriever = retriever
        self.llm_provider = llm_provider
        self.min_confidence = min_confidence
        
        logger.info("RAG Pipeline initialized")
    
    def generate(
        self,
        query: str,
        grade_level: int,
        language: str = "english",
        subject: Optional[str] = None,
        filters: Optional[Dict] = None,
        prompt_type: str = "educational",
        return_sources: bool = True,
        **kwargs
    ) -> Dict:
        """
        Generate RAG-enhanced response
        
        Args:
            query: User's question
            grade_level: Target grade level
            language: Target language
            subject: Subject filter
            filters: Additional metadata filters
            prompt_type: Type of prompt to use
            return_sources: Whether to return source documents
            **kwargs: Additional arguments for prompt generation
            
        Returns:
            Dictionary with response, sources, and metadata
        """
        logger.info(f"Generating RAG response for: {query[:50]}...")
        
        # Build filters - clean approach
        if filters is None:
            filters = {}
        
        # Add grade filter if provided
        if grade_level is not None:
            filters['grade'] = int(grade_level)
        
        # Add subject filter if provided - make it case-insensitive by storing uppercase
        if subject is not None and subject.strip():
            # Normalize subject: capitalize first letter, handle multi-word subjects
            subject_clean = subject.strip().title()  # 'science' -> 'Science', 'social science' -> 'Social Science'
            filters['subject'] = subject_clean
        
        # Remove any None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        # If no filters worked, try without subject filter as fallback
        filters_without_subject = {k: v for k, v in filters.items() if k != 'subject'}
        
        logger.info(f"🎯 RAG Pipeline - Filters: {filters}")
        logger.info(f"🎯 RAG Pipeline - Grade: {grade_level}, Subject: {subject}, Language: {language}")
        logger.info(f"🔍 Query (first 100 chars): {query[:100]}...")
        
        # Retrieve relevant documents - try with filters first
        retrieved_docs = self.retriever.retrieve(
            query=query,
            top_k=kwargs.get('top_k', 5),
            filters=filters if filters else None,  # Pass None if empty dict
            use_reranking=True
        )
        
        logger.info(f"📚 Retrieved {len(retrieved_docs)} documents with filters")
        
        # If no documents found and we had a subject filter, retry without it
        if not retrieved_docs and 'subject' in filters:
            logger.warning("⚠️ No documents found with subject filter, retrying without subject...")
            retrieved_docs = self.retriever.retrieve(
                query=query,
                top_k=kwargs.get('top_k', 5),
                filters=filters_without_subject if filters_without_subject else None,
                use_reranking=True
            )
            logger.info(f"📚 Retrieved {len(retrieved_docs)} documents without subject filter")
        
        # Debug: Log top retrieved documents
        if retrieved_docs:
            for i, doc in enumerate(retrieved_docs[:3]):  # Top 3
                logger.info(f"   Doc {i+1}: score={doc.get('combined_score', 0):.3f}, "
                           f"metadata={doc.get('metadata', {})}, "
                           f"text={doc.get('text', '')[:80]}...")
        
        if not retrieved_docs:
            logger.warning("❌ No documents retrieved - RAG cannot answer this query")
            return {
                'response': None,  # Signal fallback is needed
                'sources': [],
                'confidence': 0.0,
                'metadata': {
                    'retrieved_count': 0,
                    'error': 'no_documents_found',
                    'should_fallback': True
                }
            }
        
        # Calculate confidence based on retrieval scores
        # Use hybrid approach: best score weighted more heavily, with multi-doc boost
        scores = [doc.get('combined_score', doc.get('retrieval_score', 0)) for doc in retrieved_docs]
        best_score = max(scores) if scores else 0.0
        avg_score = sum(scores) / len(scores) if scores else 0.0
        
        # Weight best score more heavily (80%) since top match is most relevant for small embeddings
        confidence = (0.8 * best_score + 0.2 * avg_score)
        
        # Boost if multiple strong matches (3+ docs with score > 0.35 for 384-dim embeddings)
        strong_matches = len([s for s in scores if s > 0.35])
        if strong_matches >= 3:
            confidence = min(1.0, confidence * 1.15)  # 15% boost for multiple good matches
        
        # Additional boost if we have many relevant docs (5+ with reasonable scores)
        if len([s for s in scores if s > 0.25]) >= 5:
            confidence = min(1.0, confidence * 1.08)  # 8% boost for broad coverage
        
        logger.info(f"🎯 Confidence: best={best_score:.2%}, avg={avg_score:.2%}, strong_matches={strong_matches}, final={confidence:.2%}")
        
        # If confidence is too low, signal fallback
        if confidence < self.min_confidence:
            logger.warning(f"⚠️ Low confidence ({confidence:.2%}) - suggesting fallback to LLM")
            return {
                'response': None,  # Signal fallback is needed
                'sources': retrieved_docs if return_sources else [],
                'confidence': confidence,
                'metadata': {
                    'retrieved_count': len(retrieved_docs),
                    'error': 'low_confidence',
                    'should_fallback': True,
                    'confidence_threshold': self.min_confidence
                }
            }
        
        # Create prompt - filter out retrieval-specific kwargs
        prompt_kwargs = {
            'grade_level': grade_level,
            'language': language,
        }
        
        # Add other kwargs but exclude retrieval-specific, LLM-specific, and prompt-creation parameters
        excluded_params = {'top_k', 'use_reranking', 'filters', 'return_sources', 'max_sources', 'prompt_type', 'temperature', 'max_tokens'}
        for key, value in kwargs.items():
            if key not in excluded_params and value is not None:
                prompt_kwargs[key] = value
        
        logger.info(f"🎨 Creating {prompt_type or 'educational'} prompt with {len(retrieved_docs)} docs, kwargs: {list(prompt_kwargs.keys())}")
        
        prompt = create_rag_prompt(
            prompt_type=prompt_type,
            query=query,
            retrieved_docs=retrieved_docs,
            **prompt_kwargs
        )
        
        # Generate response
        try:
            if self.llm_provider is None:
                # Retrieval-only mode - return sources without generation
                response_text = "RAG retrieval successful. Sources available but no LLM configured for generation."
                logger.info("⚠️ Retrieval-only mode: No LLM provider configured")
            else:
                response_text = self.llm_provider.generate(
                    prompt,
                    temperature=kwargs.get('temperature', 0.3),
                    max_tokens=kwargs.get('max_tokens', 2000)
                )
        except Exception as e:
            logger.error(f"Generation error: {str(e)}")
            return {
                'response': f"Error generating response: {str(e)}",
                'sources': retrieved_docs if return_sources else [],
                'confidence': confidence,
                'metadata': {
                    'retrieved_count': len(retrieved_docs),
                    'error': 'generation_failed'
                }
            }
        
        # Prepare response
        result = {
            'response': response_text,
            'confidence': confidence,
            'metadata': {
                'retrieved_count': len(retrieved_docs),
                'query': query,
                'grade_level': grade_level,
                'language': language,
                'prompt_type': prompt_type
            }
        }
        
        # Add sources if requested
        if return_sources:
            result['sources'] = self._format_sources(retrieved_docs)
        
        # Add confidence warning if below threshold
        if confidence < self.min_confidence:
            result['metadata']['warning'] = f"Low confidence ({confidence:.2%}). Results may not be fully accurate."
            logger.warning(f"Low confidence response: {confidence:.2%}")
        
        logger.info(f"Generated response with {confidence:.2%} confidence")
        return result
    
    def _format_sources(self, retrieved_docs: List[Dict]) -> List[Dict]:
        """Format source documents for response"""
        sources = []
        
        for idx, doc in enumerate(retrieved_docs, 1):
            source = {
                'source_number': idx,
                'text_snippet': doc['text'][:200] + "..." if len(doc['text']) > 200 else doc['text'],
                'metadata': doc.get('metadata', {}),
                'relevance_score': doc.get('combined_score', doc.get('retrieval_score', 0))
            }
            sources.append(source)
        
        return sources
    
    def batch_generate(self, queries: List[Dict]) -> List[Dict]:
        """
        Generate responses for multiple queries
        
        Args:
            queries: List of query dictionaries
            
        Returns:
            List of response dictionaries
        """
        results = []
        
        for query_data in queries:
            try:
                result = self.generate(**query_data)
                results.append(result)
            except Exception as e:
                logger.error(f"Error processing query: {str(e)}")
                results.append({
                    'response': f"Error: {str(e)}",
                    'confidence': 0.0,
                    'sources': [],
                    'metadata': {'error': str(e)}
                })
        
        return results


def create_rag_pipeline(
    retriever,
    provider: str = "groq",
    api_key: Optional[str] = None,
    model: Optional[str] = None,
    **kwargs
) -> RAGPipeline:
    """
    Factory function to create RAG pipeline
    
    Args:
        retriever: Retriever instance
        provider: LLM provider (groq, google, together)
        api_key: API key for the provider
        model: Model name
        **kwargs: Additional arguments
        
    Returns:
        RAGPipeline instance
    """
    # Get API key from environment if not provided
    if api_key is None:
        if provider == "groq":
            api_key = os.getenv("GROQ_API_KEY")
        elif provider == "google":
            api_key = os.getenv("GOOGLE_API_KEY")
        elif provider == "together":
            api_key = os.getenv("TOGETHER_API_KEY")
    
    if not api_key:
        logger.warning(f"⚠️ No API key provided for {provider}. RAG will work in retrieval-only mode.")
        # Create a dummy LLM provider that returns sources only
        llm = None
    else:
        # Create LLM provider
        if provider == "groq":
            llm = GroqProvider(api_key, model or "llama-3.3-70b-versatile")
        elif provider == "google":
            llm = GoogleGeminiProvider(api_key, model or "gemini-pro")
        elif provider == "together":
            llm = TogetherProvider(api_key, model or "meta-llama/Llama-3-70b-chat-hf")
        else:
            raise ValueError(f"Unknown provider: {provider}")
    
    return RAGPipeline(retriever, llm, **kwargs)


if __name__ == "__main__":
    # Test RAG pipeline
    logging.basicConfig(level=logging.INFO)
    
    print("RAG Pipeline module loaded successfully!")
    print("Supported providers: Groq, Google Gemini, Together AI")
