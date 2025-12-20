"""
Metadata Manager - Organize and filter knowledge base
"""

import logging
from typing import List, Dict, Optional
import json
from pathlib import Path
from datetime import datetime

logger = logging.getLogger(__name__)


class MetadataManager:
    """Manage metadata for educational content"""
    
    def __init__(self, metadata_file: str = "./data/metadata_index.json"):
        """
        Initialize metadata manager
        
        Args:
            metadata_file: Path to metadata index file
        """
        self.metadata_file = metadata_file
        self.metadata_index = {}
        
        # Create directory
        Path(metadata_file).parent.mkdir(parents=True, exist_ok=True)
        
        # Load existing metadata
        if Path(metadata_file).exists():
            self.load()
    
    def add_document_metadata(self, filename: str, metadata: Dict):
        """
        Add or update metadata for a document
        
        Args:
            filename: Document filename
            metadata: Metadata dictionary
        """
        # Add timestamp
        metadata['indexed_at'] = datetime.now().isoformat()
        
        # Validate required fields
        required_fields = ['subject', 'grade_level', 'board', 'language']
        for field in required_fields:
            if field not in metadata:
                logger.warning(f"Missing required field '{field}' for {filename}")
                metadata[field] = "unknown"
        
        # Store metadata
        self.metadata_index[filename] = metadata
        logger.info(f"Added metadata for {filename}")
    
    def get_document_metadata(self, filename: str) -> Optional[Dict]:
        """Get metadata for a document"""
        return self.metadata_index.get(filename)
    
    def search_metadata(self, filters: Dict) -> List[str]:
        """
        Search for documents matching filters
        
        Args:
            filters: Dictionary of filters
            
        Returns:
            List of matching filenames
        """
        matching_docs = []
        
        for filename, metadata in self.metadata_index.items():
            if self._matches_filters(metadata, filters):
                matching_docs.append(filename)
        
        logger.info(f"Found {len(matching_docs)} documents matching filters")
        return matching_docs
    
    def _matches_filters(self, metadata: Dict, filters: Dict) -> bool:
        """Check if metadata matches all filters"""
        for key, value in filters.items():
            if key not in metadata:
                return False
            
            # Handle different value types
            if isinstance(value, list):
                # Match if metadata value is in list
                if metadata[key] not in value:
                    return False
            elif isinstance(metadata[key], list):
                # Match if filter value is in metadata list
                if value not in metadata[key]:
                    return False
            else:
                # Exact match
                if metadata[key] != value:
                    return False
        
        return True
    
    def get_all_values(self, field: str) -> List:
        """Get all unique values for a field"""
        values = set()
        for metadata in self.metadata_index.values():
            if field in metadata:
                value = metadata[field]
                if isinstance(value, list):
                    values.update(value)
                else:
                    values.add(value)
        return sorted(list(values))
    
    def get_statistics(self) -> Dict:
        """Get statistics about the knowledge base"""
        stats = {
            'total_documents': len(self.metadata_index),
            'subjects': {},
            'grade_levels': {},
            'languages': {},
            'boards': {}
        }
        
        for metadata in self.metadata_index.values():
            # Count subjects
            subject = metadata.get('subject', 'unknown')
            stats['subjects'][subject] = stats['subjects'].get(subject, 0) + 1
            
            # Count grade levels
            grade = metadata.get('grade_level', 'unknown')
            stats['grade_levels'][str(grade)] = stats['grade_levels'].get(str(grade), 0) + 1
            
            # Count languages
            language = metadata.get('language', 'unknown')
            stats['languages'][language] = stats['languages'].get(language, 0) + 1
            
            # Count boards
            board = metadata.get('board', 'unknown')
            stats['boards'][board] = stats['boards'].get(board, 0) + 1
        
        return stats
    
    def save(self):
        """Save metadata index to file"""
        try:
            with open(self.metadata_file, 'w', encoding='utf-8') as f:
                json.dump(self.metadata_index, f, ensure_ascii=False, indent=2)
            logger.info(f"Saved metadata index: {self.metadata_file}")
        except Exception as e:
            logger.error(f"Error saving metadata: {str(e)}")
    
    def load(self):
        """Load metadata index from file"""
        try:
            with open(self.metadata_file, 'r', encoding='utf-8') as f:
                self.metadata_index = json.load(f)
            logger.info(f"Loaded {len(self.metadata_index)} metadata entries")
        except Exception as e:
            logger.error(f"Error loading metadata: {str(e)}")
            self.metadata_index = {}


def create_metadata_template(
    subject: str,
    grade_level: int,
    board: str = "NCERT",
    language: str = "english",
    **kwargs
) -> Dict:
    """
    Create a metadata template
    
    Args:
        subject: Subject name
        grade_level: Grade level (3-12)
        board: Board (NCERT, CBSE, etc.)
        language: Language
        **kwargs: Additional metadata fields
        
    Returns:
        Metadata dictionary
    """
    metadata = {
        'subject': subject.lower(),
        'grade_level': grade_level,
        'board': board.upper(),
        'language': language.lower(),
        'topic': kwargs.get('topic', ''),
        'chapter': kwargs.get('chapter', ''),
        'difficulty': kwargs.get('difficulty', 'medium'),
        'cultural_context': kwargs.get('cultural_context', 'indian'),
        'code_mixing_language': kwargs.get('code_mixing_language', []),
        'keywords': kwargs.get('keywords', [])
    }
    
    # Add any additional fields
    for key, value in kwargs.items():
        if key not in metadata:
            metadata[key] = value
    
    return metadata


if __name__ == "__main__":
    # Test metadata manager
    logging.basicConfig(level=logging.INFO)
    
    print("Testing Metadata Manager...")
    
    manager = MetadataManager("./test_metadata.json")
    
    # Add sample metadata
    metadata1 = create_metadata_template(
        subject="science",
        grade_level=8,
        board="NCERT",
        language="hindi",
        topic="photosynthesis",
        chapter="nutrition in plants",
        keywords=["photosynthesis", "chlorophyll", "sunlight"]
    )
    
    manager.add_document_metadata("class8_science_ch1.pdf", metadata1)
    
    # Get statistics
    stats = manager.get_statistics()
    print(f"\nStatistics: {json.dumps(stats, indent=2)}")
    
    # Search
    results = manager.search_metadata({'subject': 'science', 'grade_level': 8})
    print(f"\nSearch results: {results}")
    
    manager.save()
    print("\nMetadata Manager test completed!")
