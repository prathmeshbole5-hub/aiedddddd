#!/usr/bin/env python3
"""
RAG System Setup Script
Installs all dependencies and sets up the environment
"""

import subprocess
import sys
import os
from pathlib import Path


def print_header(text):
    """Print formatted header"""
    print("\n" + "="*70)
    print(f"  {text}")
    print("="*70)


def run_command(command, description):
    """Run a command and handle errors"""
    print(f"\n▶️ {description}...")
    try:
        subprocess.run(command, check=True, shell=True)
        print(f"✅ {description} - Success")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} - Failed: {str(e)}")
        return False


def main():
    print_header("RAG SYSTEM SETUP")
    print("Setting up your FREE RAG system for educational content...")
    print("Estimated time: 5-10 minutes")
    
    # Check Python version
    print_header("1. Checking Python Version")
    python_version = sys.version_info
    print(f"Python version: {python_version.major}.{python_version.minor}.{python_version.micro}")
    
    if python_version < (3, 8):
        print("❌ Python 3.8 or higher is required!")
        sys.exit(1)
    print("✅ Python version OK")
    
    # Install dependencies
    print_header("2. Installing Dependencies")
    print("This will install all required packages (all FREE):")
    print("  - ChromaDB (vector database)")
    print("  - Sentence Transformers (embeddings)")
    print("  - FastAPI (API server)")
    print("  - PyPDF2, python-docx (document processing)")
    print("  - And more...")
    
    requirements_path = Path(__file__).parent / "requirements.txt"
    
    if not requirements_path.exists():
        print(f"❌ requirements.txt not found at {requirements_path}")
        sys.exit(1)
    
    if not run_command(
        f'pip install -r "{requirements_path}"',
        "Installing Python packages"
    ):
        print("\n⚠️ Some packages failed to install. Trying alternative...")
        run_command(
            f'pip install -r "{requirements_path}" --no-cache-dir',
            "Installing with --no-cache-dir"
        )
    
    # Download models
    print_header("3. Downloading AI Models")
    print("Downloading FREE multilingual embedding model...")
    print("This is a one-time download (~150MB)")
    
    try:
        from sentence_transformers import SentenceTransformer
        print("\n📥 Downloading: paraphrase-multilingual-MiniLM-L12-v2")
        model = SentenceTransformer('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2')
        print("✅ Embedding model downloaded")
        
        print("\n📥 Downloading reranker: ms-marco-MiniLM-L-6-v2")
        from sentence_transformers import CrossEncoder
        reranker = CrossEncoder('cross-encoder/ms-marco-MiniLM-L-6-v2')
        print("✅ Reranker model downloaded")
        
    except Exception as e:
        print(f"⚠️ Model download failed: {str(e)}")
        print("Models will be downloaded on first use")
    
    # Create directory structure
    print_header("4. Creating Directory Structure")
    directories = [
        "data/documents",
        "data/vector_store",
        "cache",
        "logs"
    ]
    
    base_path = Path(__file__).parent
    for dir_path in directories:
        full_path = base_path / dir_path
        full_path.mkdir(parents=True, exist_ok=True)
        print(f"✅ Created: {dir_path}")
    
    # Setup .env file
    print_header("5. Setting up Environment Variables")
    env_example = base_path / ".env.example"
    env_file = base_path / ".env"
    
    if not env_file.exists() and env_example.exists():
        import shutil
        shutil.copy(env_example, env_file)
        print(f"✅ Created .env file from template")
        print("\n⚠️ IMPORTANT: Edit .env file and add your API keys!")
        print("   You need at least ONE of these FREE API keys:")
        print("   - GROQ_API_KEY (Get from: https://console.groq.com)")
        print("   - GOOGLE_API_KEY (Get from: https://makersuite.google.com/app/apikey)")
        print("   - TOGETHER_API_KEY (Get from: https://api.together.xyz/signup)")
    else:
        print("✅ .env file already exists")
    
    # Test imports
    print_header("6. Testing Installation")
    test_imports = [
        ("chromadb", "ChromaDB"),
        ("sentence_transformers", "Sentence Transformers"),
        ("fastapi", "FastAPI"),
        ("PyPDF2", "PyPDF2"),
        ("docx", "python-docx"),
        ("rank_bm25", "BM25"),
    ]
    
    all_ok = True
    for module, name in test_imports:
        try:
            __import__(module)
            print(f"✅ {name}")
        except ImportError:
            print(f"❌ {name} - Not installed")
            all_ok = False
    
    # Final message
    print_header("SETUP COMPLETE!")
    
    if all_ok:
        print("✅ All components installed successfully!")
        print("\n📋 Next Steps:")
        print("   1. Edit .env file and add your API key")
        print("   2. Run demo: python demo.py")
        print("   3. Start API: python api/rag_endpoints.py")
        print("   4. Add your documents to data/documents/")
        print("\n📚 Documentation: README.md")
        print("🎯 Everything is FREE - No credit card required!")
    else:
        print("⚠️ Some components failed to install")
        print("   Try running: pip install -r requirements.txt --user")
    
    print("\n" + "="*70)


if __name__ == "__main__":
    main()
