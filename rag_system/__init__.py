"""
RAG System for Multilingual Educational Content
Complete production-ready implementation
"""

__version__ = "1.0.0"
__author__ = "AI Avatar Teacher Team"
__description__ = "RAG system for curriculum-aligned educational content in Indian languages"

# Import main components
from . import ingestion
from . import storage
from . import retrieval
from . import generation
from . import validation
from . import config

__all__ = [
    'ingestion',
    'storage',
    'retrieval',
    'generation',
    'validation',
    'config'
]
