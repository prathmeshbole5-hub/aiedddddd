"""
FastAPI Endpoints for RAG System
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import logging
from pathlib import Path
import tempfile
import shutil

# Import RAG components
import sys
sys.path.append(str(Path(__file__).parent.parent))

from ingestion import DocumentLoader, TextProcessor, Vectorizer
from storage import VectorStore, MetadataManager, create_metadata_template
from retrieval import Retriever
from generation import create_rag_pipeline
from validation import FactChecker
from config import *

# Initialize logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global instances (initialized on startup)
vector_store = None
vectorizer = None
retriever = None
rag_pipeline = None
metadata_manager = None
fact_checker = None


# Initialize FastAPI app
app = FastAPI(
    title="RAG System API",
    description="Multilingual Educational Content RAG System",
    version="1.0.0"
)

# Use startup/shutdown events
@app.on_event("startup")
async def startup_event():
    """Initialize RAG system on startup"""
    global vector_store, vectorizer, retriever, rag_pipeline, metadata_manager, fact_checker
    
    logger.info("Initializing RAG system...")
    
    try:
        # Initialize vectorizer
        vectorizer = Vectorizer(EMBEDDING_MODEL)
        
        # Initialize vector store
        if VECTOR_STORE_TYPE == "chromadb":
            vector_store = VectorStore(
                store_type="chromadb",
                persist_directory=CHROMA_PERSIST_DIR,
                collection_name="educational_content"
            )
        else:
            vector_store = VectorStore(
                store_type="faiss",
                index_path=FAISS_INDEX_PATH,
                dimension=EMBEDDING_DIMENSION
            )
        
        # Initialize retriever
        retriever = Retriever(vector_store, vectorizer, RERANKER_MODEL)
        
        # Initialize RAG pipeline
        rag_pipeline = create_rag_pipeline(
            retriever=retriever,
            provider=LLM_PROVIDER,
            model=LLM_MODEL
        )
        
        # Initialize metadata manager
        metadata_manager = MetadataManager()
        
        # Initialize fact checker
        fact_checker = FactChecker(min_confidence=MIN_CONFIDENCE_SCORE)
        
        logger.info("✅ RAG system initialized successfully!")
        
    except Exception as e:
        logger.error(f"❌ Failed to initialize RAG system: {str(e)}")
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("Shutting down RAG system...")

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic models
class QueryRequest(BaseModel):
    query: str = Field(..., description="User's question")
    grade_level: int = Field(..., ge=3, le=12, description="Target grade level")
    language: str = Field(default="english", description="Response language")
    subject: Optional[str] = Field(None, description="Subject filter")
    use_rag: bool = Field(default=True, description="Whether to use RAG")
    return_sources: bool = Field(default=True, description="Return source documents")
    top_k: int = Field(default=5, ge=1, le=20, description="Number of documents to retrieve")
    prompt_type: str = Field(default="educational", description="Type of prompt: educational, quiz, feynman, multilingual")
    topic: Optional[str] = Field(None, description="Topic for quiz/lesson generation")
    num_questions: Optional[int] = Field(None, description="Number of questions for quiz")
    temperature: float = Field(default=0.3, ge=0.0, le=2.0, description="LLM temperature")
    max_sources: int = Field(default=5, ge=1, le=20, description="Maximum sources to use")
    use_reranking: bool = Field(default=True, description="Whether to use reranking")


class DocumentMetadata(BaseModel):
    subject: str
    grade_level: int = Field(ge=3, le=12)
    board: str = Field(default="NCERT")
    language: str = Field(default="english")
    topic: Optional[str] = None
    chapter: Optional[str] = None
    difficulty: str = Field(default="medium")
    keywords: List[str] = Field(default_factory=list)


class IngestRequest(BaseModel):
    metadata: DocumentMetadata


class ValidationRequest(BaseModel):
    response: str
    query: str
    sources: List[Dict]


# API Endpoints

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "running",
        "message": "RAG System API",
        "version": "1.0.0",
        "document_count": vector_store.get_count() if vector_store else 0
    }


@app.post("/rag/ingest")
async def ingest_document(
    file: UploadFile = File(...),
    metadata: str = Form(...)
):
    """
    Upload and vectorize a document
    
    - **file**: Document file (PDF, DOCX, TXT, HTML)
    - **metadata**: Document metadata as JSON string
    """
    try:
        import json
        metadata_dict = json.loads(metadata)
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix) as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        try:
            # Load document
            loader = DocumentLoader()
            doc_data = loader.load_document(tmp_path)
            
            # Process into chunks
            processor = TextProcessor(CHUNK_SIZE, CHUNK_OVERLAP)
            chunks = processor.process_document(doc_data, metadata_dict)
            
            # Generate embeddings
            chunks = vectorizer.embed_chunks(chunks)
            
            # Add to vector store
            vector_store.add_chunks(chunks)
            
            # Save metadata
            metadata_manager.add_document_metadata(file.filename, metadata_dict)
            metadata_manager.save()
            
            return {
                "status": "success",
                "message": f"Document '{file.filename}' ingested successfully",
                "chunks_created": len(chunks),
                "total_documents": vector_store.get_count()
            }
            
        finally:
            # Clean up temp file
            Path(tmp_path).unlink()
            
    except Exception as e:
        logger.error(f"Ingestion error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/rag/query")
async def query_rag(request: QueryRequest):
    """
    Query the RAG system
    
    Returns curriculum-verified educational content
    """
    try:
        if not request.use_rag:
            # Direct LLM response without RAG (for comparison)
            raise HTTPException(
                status_code=400,
                detail="Direct LLM mode not implemented. Set use_rag=true"
            )
        
        # Generate RAG-enhanced response
        result = rag_pipeline.generate(
            query=request.query,
            grade_level=request.grade_level,
            language=request.language,
            subject=request.subject,
            return_sources=request.return_sources,
            top_k=request.top_k,
            prompt_type=request.prompt_type,
            topic=request.topic,
            num_questions=request.num_questions,
            temperature=request.temperature,
            max_tokens=2000,
            use_reranking=request.use_reranking
        )
        
        # Add validation (skip if response is None - fallback triggered)
        if result.get('sources') and result.get('response'):
            validation = fact_checker.validate_response(
                response=result['response'],
                retrieved_docs=result.get('sources', []),
                query=request.query
            )
            result['validation'] = validation
        
        return result
        
    except Exception as e:
        logger.error(f"Query error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/rag/validate")
async def validate_content(request: ValidationRequest):
    """
    Validate generated content against sources
    
    Returns validation results with confidence scores
    """
    try:
        validation = fact_checker.validate_response(
            response=request.response,
            retrieved_docs=request.sources,
            query=request.query
        )
        
        return validation
        
    except Exception as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/rag/stats")
async def get_stats():
    """Get knowledge base statistics"""
    try:
        stats = metadata_manager.get_statistics()
        stats['total_vectors'] = vector_store.get_count()
        stats['supported_languages'] = SUPPORTED_LANGUAGES
        stats['grade_levels'] = GRADE_LEVELS
        stats['subjects'] = SUBJECTS
        
        return stats
        
    except Exception as e:
        logger.error(f"Stats error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/rag/sources")
async def get_sources(query: str, grade_level: int, subject: Optional[str] = None, top_k: int = 5):
    """
    Get source documents for a query (without generation)
    """
    try:
        filters = {}
        if subject:
            filters['subject'] = subject
        if grade_level:
            filters['grade_level'] = grade_level
        
        results = retriever.retrieve(
            query=query,
            top_k=top_k,
            filters=filters,
            use_reranking=True
        )
        
        return {
            "query": query,
            "sources": results,
            "count": len(results)
        }
        
    except Exception as e:
        logger.error(f"Sources error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/rag/reset")
async def reset_knowledge_base():
    """Reset the knowledge base (use with caution!)"""
    try:
        if VECTOR_STORE_TYPE == "chromadb":
            vector_store.store.delete_collection()
        
        logger.warning("Knowledge base reset!")
        
        return {
            "status": "success",
            "message": "Knowledge base reset successfully"
        }
        
    except Exception as e:
        logger.error(f"Reset error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    
    print("🚀 Starting RAG System API...")
    print(f"📍 API will be available at: http://{API_HOST}:{API_PORT}")
    print(f"📚 Documentation at: http://{API_HOST}:{API_PORT}/docs")
    
    uvicorn.run(
        app,
        host=API_HOST,
        port=API_PORT,
        log_level="info"
    )
