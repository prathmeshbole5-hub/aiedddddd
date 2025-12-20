"""
RAG System Demo - Complete demonstration of the system
Shows before/after RAG comparison
"""

import logging
import sys
from pathlib import Path
import json

# Add parent directory to path
sys.path.append(str(Path(__file__).parent))

from ingestion import DocumentLoader, TextProcessor, Vectorizer
from storage import VectorStore, MetadataManager, create_metadata_template
from retrieval import Retriever
from generation import create_rag_pipeline
from validation import FactChecker
from config import *

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class RAGDemo:
    """Demonstration of RAG system capabilities"""
    
    def __init__(self):
        """Initialize demo"""
        self.vectorizer = None
        self.vector_store = None
        self.retriever = None
        self.rag_pipeline = None
        self.metadata_manager = None
        self.fact_checker = None
    
    def setup(self):
        """Setup RAG system components"""
        print("\n" + "="*60)
        print("🚀 RAG SYSTEM DEMO SETUP")
        print("="*60)
        
        print("\n1️⃣ Loading embedding model...")
        self.vectorizer = Vectorizer(EMBEDDING_MODEL)
        print(f"✅ Loaded: {EMBEDDING_MODEL}")
        print(f"   Dimension: {self.vectorizer.embedding_dimension}")
        
        print("\n2️⃣ Initializing vector store...")
        self.vector_store = VectorStore(
            store_type=VECTOR_STORE_TYPE,
            persist_directory=CHROMA_PERSIST_DIR,
            collection_name="demo_collection"
        )
        print(f"✅ Vector store ready: {VECTOR_STORE_TYPE}")
        print(f"   Documents: {self.vector_store.get_count()}")
        
        print("\n3️⃣ Initializing retriever with reranking...")
        self.retriever = Retriever(
            self.vector_store,
            self.vectorizer,
            RERANKER_MODEL
        )
        print(f"✅ Retriever ready")
        
        print("\n4️⃣ Initializing LLM provider...")
        try:
            self.rag_pipeline = create_rag_pipeline(
                retriever=self.retriever,
                provider=LLM_PROVIDER,
                model=LLM_MODEL
            )
            print(f"✅ LLM ready: {LLM_PROVIDER}/{LLM_MODEL}")
        except Exception as e:
            print(f"⚠️ LLM initialization failed: {str(e)}")
            print("   You'll need to set up API keys to run full demo")
            return False
        
        print("\n5️⃣ Initializing metadata manager...")
        self.metadata_manager = MetadataManager()
        print(f"✅ Metadata manager ready")
        
        print("\n6️⃣ Initializing fact checker...")
        self.fact_checker = FactChecker(MIN_CONFIDENCE_SCORE)
        print(f"✅ Fact checker ready (min confidence: {MIN_CONFIDENCE_SCORE:.0%})")
        
        return True
    
    def create_sample_knowledge_base(self):
        """Create sample educational content"""
        print("\n" + "="*60)
        print("📚 CREATING SAMPLE KNOWLEDGE BASE")
        print("="*60)
        
        # Sample educational content
        sample_docs = [
            {
                'text': """Photosynthesis is the process by which green plants make their own food. 
                Plants use sunlight, water, and carbon dioxide to produce glucose (food) and oxygen. 
                This process takes place in the chloroplasts of plant cells. The chlorophyll pigment 
                in chloroplasts absorbs sunlight. The overall equation for photosynthesis is:
                6CO2 + 6H2O + Light Energy → C6H12O6 + 6O2
                Photosynthesis is essential for life on Earth as it produces oxygen and food.""",
                'metadata': create_metadata_template(
                    subject='science',
                    grade_level=8,
                    board='NCERT',
                    language='english',
                    topic='photosynthesis',
                    chapter='Nutrition in Plants',
                    keywords=['photosynthesis', 'chlorophyll', 'glucose', 'oxygen']
                )
            },
            {
                'text': """प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा हरे पौधे अपना भोजन बनाते हैं। 
                पौधे सूर्य के प्रकाश, पानी और कार्बन डाइऑक्साइड का उपयोग करके ग्लूकोज (भोजन) और ऑक्सीजन बनाते हैं। 
                यह प्रक्रिया पौधों की कोशिकाओं के क्लोरोप्लास्ट में होती है। क्लोरोप्लास्ट में क्लोरोफिल नामक वर्णक 
                सूर्य के प्रकाश को अवशोषित करता है। प्रकाश संश्लेषण पृथ्वी पर जीवन के लिए आवश्यक है क्योंकि यह 
                ऑक्सीजन और भोजन का उत्पादन करता है।""",
                'metadata': create_metadata_template(
                    subject='science',
                    grade_level=8,
                    board='NCERT',
                    language='hindi',
                    topic='photosynthesis',
                    chapter='Nutrition in Plants',
                    keywords=['प्रकाश संश्लेषण', 'क्लोरोफिल', 'ग्लूकोज']
                )
            },
            {
                'text': """The Pythagoras theorem states that in a right-angled triangle, the square of 
                the hypotenuse (the longest side) is equal to the sum of squares of the other two sides. 
                Mathematically: a² + b² = c², where c is the hypotenuse. For example, if a triangle has 
                sides of length 3 cm and 4 cm, the hypotenuse will be 5 cm because 3² + 4² = 9 + 16 = 25 = 5². 
                This theorem is used in many practical applications like construction and navigation.""",
                'metadata': create_metadata_template(
                    subject='mathematics',
                    grade_level=9,
                    board='NCERT',
                    language='english',
                    topic='pythagoras theorem',
                    chapter='Triangles',
                    keywords=['pythagoras', 'right triangle', 'hypotenuse', 'theorem']
                )
            }
        ]
        
        # Process and add documents
        processor = TextProcessor(CHUNK_SIZE, CHUNK_OVERLAP)
        all_chunks = []
        
        for idx, doc in enumerate(sample_docs, 1):
            print(f"\n📄 Processing document {idx}/3...")
            print(f"   Subject: {doc['metadata']['subject']}")
            print(f"   Grade: {doc['metadata']['grade_level']}")
            print(f"   Language: {doc['metadata']['language']}")
            
            # Create document data
            doc_data = {
                'text': doc['text'],
                'filename': f"sample_doc_{idx}.txt",
                'format': '.txt',
                'char_count': len(doc['text']),
                'word_count': len(doc['text'].split())
            }
            
            # Process into chunks
            chunks = processor.process_document(doc_data, doc['metadata'])
            print(f"   Chunks: {len(chunks)}")
            
            # Add embeddings
            chunks = self.vectorizer.embed_chunks(chunks)
            all_chunks.extend(chunks)
        
        # Add to vector store
        print(f"\n💾 Adding {len(all_chunks)} chunks to vector store...")
        self.vector_store.add_chunks(all_chunks)
        print(f"✅ Knowledge base created: {self.vector_store.get_count()} documents")
    
    def run_demo_query(self, query: str, grade_level: int, language: str, subject: str):
        """Run a demo query showing RAG in action"""
        print("\n" + "="*60)
        print(f"🔍 DEMO QUERY: {query}")
        print("="*60)
        
        print(f"\n📋 Query Details:")
        print(f"   Grade Level: {grade_level}")
        print(f"   Language: {language}")
        print(f"   Subject: {subject}")
        
        # Retrieve documents
        print(f"\n🔎 Retrieving relevant curriculum content...")
        retrieved_docs = self.retriever.retrieve(
            query=query,
            top_k=3,
            filters={'subject': subject, 'grade_level': grade_level}
        )
        
        print(f"✅ Retrieved {len(retrieved_docs)} documents")
        
        # Show retrieved sources
        print(f"\n📚 RETRIEVED SOURCES:")
        for idx, doc in enumerate(retrieved_docs, 1):
            print(f"\n   Source {idx}:")
            print(f"   Score: {doc.get('combined_score', doc.get('retrieval_score', 0)):.2%}")
            print(f"   Text: {doc['text'][:150]}...")
        
        # Generate response with RAG
        print(f"\n🤖 Generating RAG-enhanced response...")
        try:
            result = self.rag_pipeline.generate(
                query=query,
                grade_level=grade_level,
                language=language,
                subject=subject,
                top_k=3
            )
            
            print(f"\n✅ Response generated with {result['confidence']:.2%} confidence")
            
            # Show response
            print(f"\n📝 GENERATED RESPONSE:")
            print(f"{'-'*60}")
            print(result['response'])
            print(f"{'-'*60}")
            
            # Validate response
            print(f"\n🔬 VALIDATION RESULTS:")
            validation = self.fact_checker.validate_response(
                response=result['response'],
                retrieved_docs=retrieved_docs,
                query=query
            )
            
            print(f"   Status: {validation['status'].upper()}")
            print(f"   Confidence: {validation['confidence']:.2%}")
            print(f"   Coverage Score: {validation['scores']['coverage']:.2%}")
            print(f"   Consistency Score: {validation['scores']['consistency']:.2%}")
            print(f"   Relevance Score: {validation['scores']['relevance']:.2%}")
            
            if validation['flags']:
                print(f"   ⚠️ Flags: {', '.join(validation['flags'])}")
            
            return result
            
        except Exception as e:
            print(f"❌ Error generating response: {str(e)}")
            return None
    
    def run_full_demo(self):
        """Run complete demo"""
        print("\n" + "="*70)
        print(" "*20 + "RAG SYSTEM DEMONSTRATION")
        print("="*70)
        
        # Setup
        if not self.setup():
            print("\n❌ Setup failed. Please configure API keys in .env file")
            return
        
        # Create knowledge base if empty
        if self.vector_store.get_count() == 0:
            self.create_sample_knowledge_base()
        else:
            print(f"\n✅ Using existing knowledge base ({self.vector_store.get_count()} documents)")
        
        # Run demo queries
        demo_queries = [
            {
                'query': "Explain photosynthesis for Class 8 in Hindi",
                'grade_level': 8,
                'language': 'hindi',
                'subject': 'science'
            },
            {
                'query': "What is Pythagoras theorem? Explain with example",
                'grade_level': 9,
                'language': 'english',
                'subject': 'mathematics'
            }
        ]
        
        for query_data in demo_queries:
            self.run_demo_query(**query_data)
            print("\n" + "="*70 + "\n")
        
        print("✅ Demo completed successfully!")
        print("\n📊 Final Statistics:")
        print(f"   Total documents in knowledge base: {self.vector_store.get_count()}")
        print(f"   Vector store type: {VECTOR_STORE_TYPE}")
        print(f"   Embedding model: {EMBEDDING_MODEL}")
        print(f"   LLM provider: {LLM_PROVIDER}")


def main():
    """Main demo function"""
    demo = RAGDemo()
    demo.run_full_demo()


if __name__ == "__main__":
    main()
