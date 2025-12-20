"""
Text Processor - Chunking and Preprocessing
Handles multilingual text with proper chunking strategy
"""

import logging
import re
from typing import List, Dict
import tiktoken

logger = logging.getLogger(__name__)


class TextProcessor:
    """Process and chunk text for vectorization"""
    
    def __init__(self, chunk_size: int = 800, chunk_overlap: int = 100):
        """
        Initialize text processor
        
        Args:
            chunk_size: Target size for text chunks (in tokens)
            chunk_overlap: Overlap between chunks (in tokens)
        """
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        
        # Initialize tokenizer (cl100k_base works for most models)
        try:
            self.tokenizer = tiktoken.get_encoding("cl100k_base")
        except:
            # Fallback to simple word-based chunking
            self.tokenizer = None
            logger.warning("tiktoken not available, using word-based chunking")
    
    def process_document(self, document: Dict, metadata: Dict = None) -> List[Dict]:
        """
        Process a document into chunks with metadata
        
        Args:
            document: Document dictionary from DocumentLoader
            metadata: Additional metadata to attach to chunks
            
        Returns:
            List of chunk dictionaries
        """
        text = document.get('text', '')
        
        if not text or len(text.strip()) < 50:
            logger.warning(f"Document too short or empty: {document.get('filename', 'unknown')}")
            return []
        
        # Extract metadata from document
        base_metadata = {
            'filename': document.get('filename', ''),
            'file_path': document.get('file_path', ''),
            'format': document.get('format', ''),
            'total_char_count': document.get('char_count', 0),
            'total_word_count': document.get('word_count', 0)
        }
        
        # Add custom metadata
        if metadata:
            base_metadata.update(metadata)
        
        # Chunk the text
        chunks = self.chunk_text(text)
        
        # Create chunk objects with metadata
        processed_chunks = []
        for idx, chunk_text in enumerate(chunks):
            chunk_metadata = base_metadata.copy()
            chunk_metadata.update({
                'chunk_id': idx,
                'chunk_char_count': len(chunk_text),
                'chunk_word_count': len(chunk_text.split()),
                'total_chunks': len(chunks)
            })
            
            processed_chunks.append({
                'text': chunk_text,
                'metadata': chunk_metadata
            })
        
        logger.info(f"Processed {document.get('filename', 'document')} into {len(chunks)} chunks")
        return processed_chunks
    
    def chunk_text(self, text: str) -> List[str]:
        """
        Split text into overlapping chunks
        
        Args:
            text: Text to chunk
            
        Returns:
            List of text chunks
        """
        if self.tokenizer:
            return self._chunk_by_tokens(text)
        else:
            return self._chunk_by_words(text)
    
    def _chunk_by_tokens(self, text: str) -> List[str]:
        """Chunk text by tokens using tiktoken"""
        # Encode text to tokens
        tokens = self.tokenizer.encode(text)
        
        chunks = []
        start = 0
        
        while start < len(tokens):
            # Get chunk
            end = min(start + self.chunk_size, len(tokens))
            chunk_tokens = tokens[start:end]
            
            # Decode back to text
            chunk_text = self.tokenizer.decode(chunk_tokens)
            
            # Clean chunk
            chunk_text = self._clean_chunk(chunk_text)
            
            if chunk_text:
                chunks.append(chunk_text)
            
            # Move to next chunk with overlap
            start += self.chunk_size - self.chunk_overlap
        
        return chunks
    
    def _chunk_by_words(self, text: str) -> List[str]:
        """Fallback: Chunk text by word count"""
        words = text.split()
        
        # Approximate: 1 token ≈ 0.75 words
        word_chunk_size = int(self.chunk_size * 0.75)
        word_overlap = int(self.chunk_overlap * 0.75)
        
        chunks = []
        start = 0
        
        while start < len(words):
            end = min(start + word_chunk_size, len(words))
            chunk_words = words[start:end]
            chunk_text = ' '.join(chunk_words)
            
            # Clean chunk
            chunk_text = self._clean_chunk(chunk_text)
            
            if chunk_text:
                chunks.append(chunk_text)
            
            start += word_chunk_size - word_overlap
        
        return chunks
    
    def _clean_chunk(self, text: str) -> str:
        """Clean a chunk of text"""
        # Remove leading/trailing whitespace
        text = text.strip()
        
        # Remove incomplete sentences at the start
        # (sentences that don't start with capital letter or number)
        if text and not (text[0].isupper() or text[0].isdigit() or ord(text[0]) > 127):
            # Find first sentence boundary
            match = re.search(r'[.!?]\s+[A-Z\u0900-\u097F]', text)
            if match:
                text = text[match.start() + 2:]
        
        # Ensure chunk ends at sentence boundary if possible
        if text and not text[-1] in '.!?':
            # Find last sentence boundary
            last_period = max(text.rfind('.'), text.rfind('!'), text.rfind('?'))
            if last_period > len(text) * 0.7:  # Only cut if we keep >70% of text
                text = text[:last_period + 1]
        
        return text.strip()
    
    def extract_keywords(self, text: str, top_n: int = 10) -> List[str]:
        """
        Extract keywords from text (simple frequency-based)
        
        Args:
            text: Text to extract keywords from
            top_n: Number of top keywords to return
            
        Returns:
            List of keywords
        """
        # Remove common stopwords (basic list)
        stopwords = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
            'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
            'can', 'could', 'may', 'might', 'must', 'shall',
            # Hindi stopwords
            'का', 'के', 'की', 'को', 'में', 'से', 'पर', 'है', 'हैं', 'था', 'थी',
            'और', 'या', 'एक', 'यह', 'वह', 'हम', 'तुम', 'आप'
        }
        
        # Extract words
        words = re.findall(r'\b\w+\b', text.lower())
        
        # Filter and count
        word_freq = {}
        for word in words:
            if len(word) > 2 and word not in stopwords:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        # Get top N
        sorted_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
        keywords = [word for word, freq in sorted_words[:top_n]]
        
        return keywords
    
    def detect_language(self, text: str) -> str:
        """
        Simple language detection based on character ranges
        
        Args:
            text: Text to detect language
            
        Returns:
            Detected language code
        """
        # Count characters in different unicode ranges
        char_counts = {
            'hindi': 0,      # Devanagari
            'bengali': 0,    # Bengali
            'tamil': 0,      # Tamil
            'telugu': 0,     # Telugu
            'gujarati': 0,   # Gujarati
            'punjabi': 0,    # Gurmukhi
            'english': 0     # Latin
        }
        
        for char in text:
            code = ord(char)
            if 0x0900 <= code <= 0x097F:
                char_counts['hindi'] += 1
            elif 0x0980 <= code <= 0x09FF:
                char_counts['bengali'] += 1
            elif 0x0B80 <= code <= 0x0BFF:
                char_counts['tamil'] += 1
            elif 0x0C00 <= code <= 0x0C7F:
                char_counts['telugu'] += 1
            elif 0x0A80 <= code <= 0x0AFF:
                char_counts['gujarati'] += 1
            elif 0x0A00 <= code <= 0x0A7F:
                char_counts['punjabi'] += 1
            elif (0x0041 <= code <= 0x005A) or (0x0061 <= code <= 0x007A):
                char_counts['english'] += 1
        
        # Return language with most characters
        detected_lang = max(char_counts.items(), key=lambda x: x[1])
        
        if detected_lang[1] == 0:
            return 'english'  # Default
        
        return detected_lang[0]


def process_document(document: Dict, metadata: Dict = None, 
                    chunk_size: int = 800, chunk_overlap: int = 100) -> List[Dict]:
    """Convenience function to process a document"""
    processor = TextProcessor(chunk_size, chunk_overlap)
    return processor.process_document(document, metadata)


if __name__ == "__main__":
    # Test the text processor
    logging.basicConfig(level=logging.INFO)
    
    processor = TextProcessor()
    print("Text Processor initialized successfully!")
    print(f"Chunk size: {processor.chunk_size} tokens")
    print(f"Chunk overlap: {processor.chunk_overlap} tokens")
