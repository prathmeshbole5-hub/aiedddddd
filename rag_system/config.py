"""
RAG System Configuration
All settings use FREE tools and APIs
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Base Directories
BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
DOCUMENTS_DIR = DATA_DIR / "documents"
VECTOR_STORE_DIR = DATA_DIR / "vector_store"
CACHE_DIR = BASE_DIR / "cache"
LOGS_DIR = BASE_DIR / "logs"

# Create directories if they don't exist
for dir_path in [DATA_DIR, DOCUMENTS_DIR, VECTOR_STORE_DIR, CACHE_DIR, LOGS_DIR]:
    dir_path.mkdir(parents=True, exist_ok=True)

# API Keys (All FREE)
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
TOGETHER_API_KEY = os.getenv("TOGETHER_API_KEY", "")
HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY", "")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")

# Vector Store Configuration
VECTOR_STORE_TYPE = os.getenv("VECTOR_STORE_TYPE", "chromadb")
CHROMA_PERSIST_DIR = str(VECTOR_STORE_DIR / "chroma_db")
FAISS_INDEX_PATH = str(VECTOR_STORE_DIR / "faiss_index")

# Embedding Model (FREE - Multilingual Support)
EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
)
EMBEDDING_DIMENSION = 384  # Dimension for the above model

# Reranker Model (FREE)
RERANKER_MODEL = os.getenv(
    "RERANKER_MODEL",
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

# Chunking Strategy
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "800"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "100"))

# Retrieval Settings
TOP_K_RETRIEVAL = int(os.getenv("TOP_K_RETRIEVAL", "7"))
RERANK_TOP_K = int(os.getenv("RERANK_TOP_K", "5"))
MIN_CONFIDENCE_SCORE = float(os.getenv("MIN_CONFIDENCE_SCORE", "0.40"))  # Lowered for 384-dim embeddings

# LLM Configuration (FREE APIs)
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "groq")  # Default to Groq (fastest, most reliable)
LLM_MODEL = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.3"))
LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "2000"))

# LLM Provider Models (All FREE)
LLM_MODELS = {
    "groq": {
        "llama-3.3-70b-versatile": {"context": 8000, "fast": True},
        "llama-3.1-8b-instant": {"context": 8000, "fast": True},
        "mixtral-8x7b-32768": {"context": 32768, "fast": False},
    },
    "google": {
        "gemini-pro": {"context": 32000, "fast": True},
        "gemini-1.5-flash": {"context": 1000000, "fast": True},
    },
    "together": {
        "meta-llama/Llama-3-70b-chat-hf": {"context": 8000, "fast": True},
    }
}

# Supported Languages
SUPPORTED_LANGUAGES = [
    "english", "hindi", "tamil", "bengali", "punjabi",
    "marathi", "gujarati", "telugu", "kannada", "malayalam"
]

LANGUAGE_CODES = {
    "english": "en",
    "hindi": "hi",
    "tamil": "ta",
    "bengali": "bn",
    "punjabi": "pa",
    "marathi": "mr",
    "gujarati": "gu",
    "telugu": "te",
    "kannada": "kn",
    "malayalam": "ml"
}

# Metadata Schema
METADATA_SCHEMA = {
    "subject": str,
    "grade_level": int,  # 3-12
    "board": str,  # NCERT, CBSE, State
    "language": str,
    "topic": str,
    "chapter": str,
    "difficulty": str,  # easy, medium, hard
    "cultural_context": str,
    "code_mixing_language": list,
    "keywords": list
}

# Supported Document Formats
SUPPORTED_FORMATS = [".pdf", ".txt", ".docx", ".html"]

# Grade Level Configuration
GRADE_LEVELS = list(range(3, 13))  # 3-12

# Subject Categories
SUBJECTS = [
    "mathematics", "science", "social_science", "english",
    "hindi", "sanskrit", "computer_science", "environmental_studies",
    "physics", "chemistry", "biology", "history", "geography",
    "civics", "economics"
]

# Boards
BOARDS = ["NCERT", "CBSE", "ICSE", "State"]

# API Configuration
API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", "8000"))

# Caching Configuration
ENABLE_CACHE = os.getenv("ENABLE_CACHE", "true").lower() == "true"
CACHE_DIR_PATH = str(CACHE_DIR)
CACHE_TTL = int(os.getenv("CACHE_TTL", "86400"))  # 24 hours

# Logging Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
LOG_FILE = str(LOGS_DIR / "rag_system.log")

# Translation Settings (FREE)
TRANSLATION_PROVIDER = "google"  # Uses free Google Translate
TRANSLATE_QUERIES = True  # Translate non-English queries to English for retrieval

# Fact Checking
ENABLE_FACT_CHECKING = True
CITATION_STYLE = "inline"  # Options: inline, footnote, none

# Performance Settings
MAX_CONCURRENT_REQUESTS = 10
REQUEST_TIMEOUT = 30  # seconds

# Demo Configuration
DEMO_QUERIES = [
    {
        "query": "Explain photosynthesis for Class 8 in Hindi",
        "grade": 8,
        "language": "hindi",
        "subject": "science"
    },
    {
        "query": "What is Pythagoras theorem? Explain with example",
        "grade": 9,
        "language": "english",
        "subject": "mathematics"
    },
    {
        "query": "भारत के स्वतंत्रता आंदोलन के बारे में बताएं",
        "grade": 10,
        "language": "hindi",
        "subject": "history"
    }
]
