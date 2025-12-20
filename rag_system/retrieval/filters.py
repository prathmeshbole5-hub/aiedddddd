"""
Filters - Advanced filtering for retrieval
"""

import logging
from typing import List, Dict, Optional, Any

logger = logging.getLogger(__name__)


class MetadataFilter:
    """Build and apply metadata filters"""
    
    @staticmethod
    def build_filter(
        subject: Optional[str] = None,
        grade_level: Optional[int] = None,
        grade_range: Optional[tuple] = None,
        board: Optional[str] = None,
        language: Optional[str] = None,
        difficulty: Optional[str] = None,
        topic: Optional[str] = None,
        **kwargs
    ) -> Dict:
        """
        Build a metadata filter dictionary
        
        Args:
            subject: Subject filter
            grade_level: Specific grade level
            grade_range: Tuple of (min_grade, max_grade)
            board: Board filter (NCERT, CBSE, etc.)
            language: Language filter
            difficulty: Difficulty level
            topic: Topic filter
            **kwargs: Additional filters
            
        Returns:
            Filter dictionary
        """
        filters = {}
        
        if subject:
            filters['subject'] = subject.lower()
        
        if grade_level:
            filters['grade_level'] = grade_level
        
        if board:
            filters['board'] = board.upper()
        
        if language:
            filters['language'] = language.lower()
        
        if difficulty:
            filters['difficulty'] = difficulty.lower()
        
        if topic:
            filters['topic'] = topic.lower()
        
        # Add any additional filters
        for key, value in kwargs.items():
            if value is not None:
                filters[key] = value
        
        logger.info(f"Built filter with {len(filters)} conditions")
        return filters
    
    @staticmethod
    def apply_post_filter(results: List[Dict], filters: Dict) -> List[Dict]:
        """
        Apply filters to results after retrieval
        
        Args:
            results: List of retrieved results
            filters: Filter dictionary
            
        Returns:
            Filtered results
        """
        if not filters:
            return results
        
        filtered = []
        for result in results:
            metadata = result.get('metadata', {})
            
            if MetadataFilter._matches(metadata, filters):
                filtered.append(result)
        
        logger.info(f"Filtered {len(results)} results to {len(filtered)}")
        return filtered
    
    @staticmethod
    def _matches(metadata: Dict, filters: Dict) -> bool:
        """Check if metadata matches all filters"""
        for key, value in filters.items():
            if key not in metadata:
                return False
            
            metadata_value = metadata[key]
            
            # Handle different comparison types
            if isinstance(value, (list, tuple)):
                # Match if metadata value is in list
                if metadata_value not in value:
                    return False
            elif isinstance(value, dict):
                # Range filters
                if 'min' in value and metadata_value < value['min']:
                    return False
                if 'max' in value and metadata_value > value['max']:
                    return False
            else:
                # Exact match (case-insensitive for strings)
                if isinstance(metadata_value, str) and isinstance(value, str):
                    if metadata_value.lower() != value.lower():
                        return False
                elif metadata_value != value:
                    return False
        
        return True


class GradeFilter:
    """Grade-level specific filtering"""
    
    GRADE_RANGES = {
        'primary': (3, 5),
        'upper_primary': (6, 8),
        'secondary': (9, 10),
        'senior_secondary': (11, 12)
    }
    
    @staticmethod
    def filter_by_grade_level(results: List[Dict], grade_level: int, 
                             tolerance: int = 1) -> List[Dict]:
        """
        Filter results by grade level with tolerance
        
        Args:
            results: Retrieved results
            grade_level: Target grade level
            tolerance: How many grades above/below to include
            
        Returns:
            Filtered results
        """
        min_grade = max(3, grade_level - tolerance)
        max_grade = min(12, grade_level + tolerance)
        
        filtered = []
        for result in results:
            result_grade = result.get('metadata', {}).get('grade_level')
            
            if result_grade and min_grade <= result_grade <= max_grade:
                # Add relevance score based on grade distance
                distance = abs(result_grade - grade_level)
                grade_relevance = 1.0 - (distance * 0.2)  # Decrease by 20% per grade
                
                result['grade_relevance'] = grade_relevance
                filtered.append(result)
        
        return filtered
    
    @staticmethod
    def filter_by_stage(results: List[Dict], stage: str) -> List[Dict]:
        """
        Filter by educational stage
        
        Args:
            results: Retrieved results
            stage: Stage name (primary, upper_primary, secondary, senior_secondary)
            
        Returns:
            Filtered results
        """
        if stage not in GradeFilter.GRADE_RANGES:
            logger.warning(f"Unknown stage: {stage}")
            return results
        
        min_grade, max_grade = GradeFilter.GRADE_RANGES[stage]
        
        filtered = []
        for result in results:
            result_grade = result.get('metadata', {}).get('grade_level')
            
            if result_grade and min_grade <= result_grade <= max_grade:
                filtered.append(result)
        
        return filtered


class LanguageFilter:
    """Language-specific filtering"""
    
    @staticmethod
    def filter_by_language(results: List[Dict], language: str, 
                          include_english: bool = True) -> List[Dict]:
        """
        Filter results by language
        
        Args:
            results: Retrieved results
            language: Target language
            include_english: Whether to also include English content
            
        Returns:
            Filtered results
        """
        filtered = []
        
        for result in results:
            result_lang = result.get('metadata', {}).get('language', '').lower()
            
            if result_lang == language.lower():
                filtered.append(result)
            elif include_english and result_lang == 'english':
                # Mark as secondary language
                result['is_secondary_language'] = True
                filtered.append(result)
        
        return filtered


class DifficultyFilter:
    """Filter by content difficulty"""
    
    DIFFICULTY_LEVELS = ['easy', 'medium', 'hard']
    
    @staticmethod
    def filter_by_difficulty(results: List[Dict], difficulty: str,
                            include_adjacent: bool = True) -> List[Dict]:
        """
        Filter by difficulty level
        
        Args:
            results: Retrieved results
            difficulty: Target difficulty
            include_adjacent: Include adjacent difficulty levels
            
        Returns:
            Filtered results
        """
        if difficulty not in DifficultyFilter.DIFFICULTY_LEVELS:
            return results
        
        target_index = DifficultyFilter.DIFFICULTY_LEVELS.index(difficulty)
        
        if include_adjacent:
            # Include difficulty level before and after
            valid_levels = []
            if target_index > 0:
                valid_levels.append(DifficultyFilter.DIFFICULTY_LEVELS[target_index - 1])
            valid_levels.append(difficulty)
            if target_index < len(DifficultyFilter.DIFFICULTY_LEVELS) - 1:
                valid_levels.append(DifficultyFilter.DIFFICULTY_LEVELS[target_index + 1])
        else:
            valid_levels = [difficulty]
        
        filtered = []
        for result in results:
            result_difficulty = result.get('metadata', {}).get('difficulty', '').lower()
            
            if result_difficulty in valid_levels:
                filtered.append(result)
        
        return filtered


def apply_filters(results: List[Dict], filters: Dict) -> List[Dict]:
    """
    Apply multiple filters to results
    
    Args:
        results: Retrieved results
        filters: Dictionary of filters
        
    Returns:
        Filtered results
    """
    if not filters:
        return results
    
    # Apply metadata filters
    if 'metadata' in filters:
        results = MetadataFilter.apply_post_filter(results, filters['metadata'])
    
    # Apply grade filters
    if 'grade_level' in filters:
        results = GradeFilter.filter_by_grade_level(
            results, 
            filters['grade_level'],
            tolerance=filters.get('grade_tolerance', 1)
        )
    
    if 'stage' in filters:
        results = GradeFilter.filter_by_stage(results, filters['stage'])
    
    # Apply language filters
    if 'language' in filters:
        results = LanguageFilter.filter_by_language(
            results,
            filters['language'],
            include_english=filters.get('include_english', True)
        )
    
    # Apply difficulty filters
    if 'difficulty' in filters:
        results = DifficultyFilter.filter_by_difficulty(
            results,
            filters['difficulty'],
            include_adjacent=filters.get('include_adjacent_difficulty', True)
        )
    
    return results


if __name__ == "__main__":
    # Test filters
    logging.basicConfig(level=logging.INFO)
    
    print("Testing Filters...")
    
    # Build filter
    filters = MetadataFilter.build_filter(
        subject="science",
        grade_level=8,
        language="hindi",
        difficulty="medium"
    )
    
    print(f"Built filter: {filters}")
    print("\nFilters module loaded successfully!")
