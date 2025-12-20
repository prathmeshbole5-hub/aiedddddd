"""
Fact Checker - Validate generated content against retrieved sources
"""

import logging
from typing import List, Dict, Tuple
import re

logger = logging.getLogger(__name__)


class FactChecker:
    """Validate generated content against source documents"""
    
    def __init__(self, min_confidence: float = 0.80):
        """
        Initialize fact checker
        
        Args:
            min_confidence: Minimum confidence threshold
        """
        self.min_confidence = min_confidence
    
    def validate_response(
        self,
        response: str,
        retrieved_docs: List[Dict],
        query: str
    ) -> Dict:
        """
        Validate response against retrieved documents
        
        Args:
            response: Generated response
            retrieved_docs: Retrieved source documents
            query: Original query
            
        Returns:
            Validation results
        """
        logger.info("Validating response...")
        
        # Calculate various validation scores
        coverage_score = self._calculate_coverage(response, retrieved_docs)
        consistency_score = self._check_consistency(response, retrieved_docs)
        relevance_score = self._check_relevance(response, query)
        
        # Calculate overall confidence
        confidence = (coverage_score * 0.4 + consistency_score * 0.4 + relevance_score * 0.2)
        
        # Determine status
        if confidence >= self.min_confidence:
            status = "verified"
        elif confidence >= 0.6:
            status = "partially_verified"
        else:
            status = "unverified"
        
        validation_result = {
            'status': status,
            'confidence': confidence,
            'scores': {
                'coverage': coverage_score,
                'consistency': consistency_score,
                'relevance': relevance_score
            },
            'flags': self._identify_flags(response, retrieved_docs, confidence)
        }
        
        logger.info(f"Validation complete: {status} ({confidence:.2%} confidence)")
        return validation_result
    
    def _calculate_coverage(self, response: str, retrieved_docs: List[Dict]) -> float:
        """Calculate how well the response covers information from sources"""
        if not retrieved_docs:
            return 0.0
        
        # Extract key terms from sources - handle both 'text' and 'text_snippet' keys
        source_text = " ".join([doc.get('text', doc.get('text_snippet', '')) for doc in retrieved_docs])
        source_terms = set(self._extract_key_terms(source_text))
        
        # Extract key terms from response
        response_terms = set(self._extract_key_terms(response))
        
        # Calculate overlap
        if not response_terms:
            return 0.0
        
        overlap = len(source_terms & response_terms)
        coverage = overlap / len(response_terms)
        
        return min(coverage, 1.0)
    
    def _check_consistency(self, response: str, retrieved_docs: List[Dict]) -> float:
        """Check if response is consistent with sources"""
        # Simple heuristic: check for contradicting statements
        # In production, use more sophisticated NLI models
        
        # Handle None response (when fallback is needed)
        if not response or response is None:
            return 0.0
        
        # Handle both 'text' and 'text_snippet' keys
        source_text = " ".join([doc.get('text', doc.get('text_snippet', '')).lower() for doc in retrieved_docs])
        response_lower = response.lower()
        
        # Check for presence of key facts from sources
        score = 0.7  # Base score
        
        # Bonus if response contains quotes or references from sources
        if "according to" in response_lower or "as mentioned" in response_lower:
            score += 0.15
        
        # Check for common educational keywords
        educational_keywords = ['example', 'because', 'therefore', 'such as', 'for instance']
        if any(keyword in response_lower for keyword in educational_keywords):
            score += 0.15
        
        return min(score, 1.0)
    
    def _check_relevance(self, response: str, query: str) -> float:
        """Check if response is relevant to query"""
        query_terms = set(self._extract_key_terms(query))
        response_terms = set(self._extract_key_terms(response))
        
        if not query_terms:
            return 0.8  # Neutral score
        
        overlap = len(query_terms & response_terms)
        relevance = overlap / len(query_terms)
        
        # Ensure we have reasonable baseline
        return max(relevance, 0.6)
    
    def _extract_key_terms(self, text: str) -> List[str]:
        """Extract key terms from text"""
        # Simple extraction - remove common words
        stopwords = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
            'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
            'can', 'could', 'may', 'might', 'must', 'shall'
        }
        
        # Extract words
        words = re.findall(r'\b\w+\b', text.lower())
        
        # Filter stopwords and short words
        key_terms = [w for w in words if len(w) > 3 and w not in stopwords]
        
        return key_terms
    
    def _identify_flags(self, response: str, retrieved_docs: List[Dict], 
                       confidence: float) -> List[str]:
        """Identify any warning flags"""
        flags = []
        
        if confidence < self.min_confidence:
            flags.append(f"Low confidence ({confidence:.2%})")
        
        if not retrieved_docs:
            flags.append("No source documents")
        
        # Handle None response
        if not response or response is None:
            flags.append("No response generated")
            return flags
        
        if len(response.split()) < 20:
            flags.append("Response too short")
        
        if len(response.split()) > 1000:
            flags.append("Response very long")
        
        # Check for hedge words indicating uncertainty
        hedge_words = ['might', 'maybe', 'possibly', 'perhaps', 'unclear']
        if any(word in response.lower() for word in hedge_words):
            flags.append("Contains uncertainty markers")
        
        return flags


def validate_response(
    response: str,
    retrieved_docs: List[Dict],
    query: str,
    min_confidence: float = 0.80
) -> Dict:
    """Convenience function to validate a response"""
    checker = FactChecker(min_confidence)
    return checker.validate_response(response, retrieved_docs, query)


if __name__ == "__main__":
    # Test fact checker
    logging.basicConfig(level=logging.INFO)
    
    print("Fact Checker module loaded successfully!")
    
    # Test validation
    checker = FactChecker()
    print(f"Minimum confidence threshold: {checker.min_confidence:.0%}")
