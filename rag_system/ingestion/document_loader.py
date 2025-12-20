"""
Document Loader - Supports PDF, DOCX, TXT, HTML
Handles multilingual content and mathematical symbols
"""

import logging
from pathlib import Path
from typing import List, Dict, Optional
import re

# Document parsers
import PyPDF2
import pdfplumber
from docx import Document
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)


class DocumentLoader:
    """Load and extract text from various document formats"""
    
    def __init__(self):
        self.supported_formats = ['.pdf', '.txt', '.docx', '.html', '.htm']
    
    def load_document(self, file_path: str) -> Dict[str, any]:
        """
        Load a document and extract its content
        
        Args:
            file_path: Path to the document
            
        Returns:
            Dictionary with extracted text and metadata
        """
        file_path = Path(file_path)
        
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")
        
        extension = file_path.suffix.lower()
        
        if extension not in self.supported_formats:
            raise ValueError(f"Unsupported format: {extension}")
        
        logger.info(f"Loading document: {file_path.name}")
        
        try:
            if extension == '.pdf':
                text = self._load_pdf(file_path)
            elif extension == '.docx':
                text = self._load_docx(file_path)
            elif extension == '.txt':
                text = self._load_txt(file_path)
            elif extension in ['.html', '.htm']:
                text = self._load_html(file_path)
            else:
                raise ValueError(f"Unsupported format: {extension}")
            
            # Clean text while preserving multilingual content
            text = self._clean_text(text)
            
            return {
                'text': text,
                'filename': file_path.name,
                'file_path': str(file_path),
                'format': extension,
                'char_count': len(text),
                'word_count': len(text.split())
            }
            
        except Exception as e:
            logger.error(f"Error loading {file_path.name}: {str(e)}")
            raise
    
    def _load_pdf(self, file_path: Path) -> str:
        """Load PDF with fallback methods for better text extraction"""
        text = ""
        
        try:
            # Method 1: pdfplumber (better for complex PDFs)
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
            
            # If pdfplumber didn't extract much, try PyPDF2
            if len(text.strip()) < 100:
                text = self._load_pdf_pypdf2(file_path)
                
        except Exception as e:
            logger.warning(f"pdfplumber failed, trying PyPDF2: {str(e)}")
            text = self._load_pdf_pypdf2(file_path)
        
        return text
    
    def _load_pdf_pypdf2(self, file_path: Path) -> str:
        """Fallback PDF loader using PyPDF2"""
        text = ""
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
        return text
    
    def _load_docx(self, file_path: Path) -> str:
        """Load DOCX document"""
        doc = Document(file_path)
        text = ""
        
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text += paragraph.text + "\n"
        
        # Extract text from tables
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells)
                if row_text.strip():
                    text += row_text + "\n"
        
        return text
    
    def _load_txt(self, file_path: Path) -> str:
        """Load plain text file with multiple encoding attempts"""
        encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
        
        for encoding in encodings:
            try:
                with open(file_path, 'r', encoding=encoding) as file:
                    return file.read()
            except UnicodeDecodeError:
                continue
        
        # If all encodings fail, read as binary and decode with errors='ignore'
        with open(file_path, 'rb') as file:
            return file.read().decode('utf-8', errors='ignore')
    
    def _load_html(self, file_path: Path) -> str:
        """Load HTML and extract text"""
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as file:
            html_content = file.read()
        
        soup = BeautifulSoup(html_content, 'lxml')
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        # Get text
        text = soup.get_text()
        
        # Clean up whitespace
        lines = (line.strip() for line in text.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        text = ' '.join(chunk for chunk in chunks if chunk)
        
        return text
    
    def _clean_text(self, text: str) -> str:
        """
        Clean text while preserving:
        - Multilingual characters (Devanagari, Tamil, Bengali, etc.)
        - Mathematical symbols
        - Structural elements
        """
        # Remove excessive whitespace
        text = re.sub(r'\n{3,}', '\n\n', text)
        text = re.sub(r' {2,}', ' ', text)
        
        # Remove page numbers (common in textbooks)
        text = re.sub(r'\n\d+\n', '\n', text)
        
        # Remove headers/footers patterns
        text = re.sub(r'Page \d+ of \d+', '', text)
        
        # Preserve mathematical symbols and special characters
        # Don't remove: +, -, ×, ÷, =, <, >, ², ³, √, π, etc.
        
        # Preserve Indian language characters
        # Unicode ranges preserved:
        # - Devanagari: \u0900-\u097F
        # - Bengali: \u0980-\u09FF
        # - Tamil: \u0B80-\u0BFF
        # - Telugu: \u0C00-\u0C7F
        # - Gujarati: \u0A80-\u0AFF
        # - Punjabi: \u0A00-\u0A7F
        
        return text.strip()
    
    def load_directory(self, directory_path: str, recursive: bool = True) -> List[Dict]:
        """
        Load all supported documents from a directory
        
        Args:
            directory_path: Path to directory
            recursive: Whether to search subdirectories
            
        Returns:
            List of document dictionaries
        """
        directory = Path(directory_path)
        
        if not directory.exists():
            raise FileNotFoundError(f"Directory not found: {directory}")
        
        documents = []
        
        # Get all files
        if recursive:
            files = [f for f in directory.rglob('*') if f.is_file()]
        else:
            files = [f for f in directory.glob('*') if f.is_file()]
        
        # Filter by supported formats
        supported_files = [
            f for f in files 
            if f.suffix.lower() in self.supported_formats
        ]
        
        logger.info(f"Found {len(supported_files)} documents in {directory}")
        
        for file_path in supported_files:
            try:
                doc_data = self.load_document(str(file_path))
                documents.append(doc_data)
            except Exception as e:
                logger.error(f"Failed to load {file_path.name}: {str(e)}")
                continue
        
        return documents


# Utility function
def load_document(file_path: str) -> Dict:
    """Convenience function to load a single document"""
    loader = DocumentLoader()
    return loader.load_document(file_path)


def load_documents_from_directory(directory_path: str, recursive: bool = True) -> List[Dict]:
    """Convenience function to load documents from directory"""
    loader = DocumentLoader()
    return loader.load_directory(directory_path, recursive)


if __name__ == "__main__":
    # Test the document loader
    logging.basicConfig(level=logging.INFO)
    
    # Example usage
    loader = DocumentLoader()
    print("Document Loader initialized successfully!")
    print(f"Supported formats: {loader.supported_formats}")
