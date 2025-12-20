"""
Prompt Templates for RAG-enhanced generation
"""

from typing import List, Dict, Optional


class PromptTemplate:
    """Base prompt template"""
    
    @staticmethod
    def format_context(retrieved_docs: List[Dict]) -> str:
        """Format retrieved documents into context string"""
        context_parts = []
        
        for idx, doc in enumerate(retrieved_docs, 1):
            text = doc['text']
            metadata = doc.get('metadata', {})
            
            # Format source info
            source = f"Source {idx}"
            if 'filename' in metadata:
                source += f" ({metadata['filename']})"
            if 'chapter' in metadata and metadata['chapter']:
                source += f" - Chapter: {metadata['chapter']}"
            
            context_parts.append(f"{source}:\n{text}\n")
        
        return "\n---\n".join(context_parts)
    
    @staticmethod
    def format_sources(retrieved_docs: List[Dict]) -> str:
        """Format source citations"""
        sources = []
        
        for idx, doc in enumerate(retrieved_docs, 1):
            metadata = doc.get('metadata', {})
            source = f"[{idx}] "
            
            if 'filename' in metadata:
                source += metadata['filename']
            if 'chapter' in metadata and metadata['chapter']:
                source += f", Chapter: {metadata['chapter']}"
            if 'topic' in metadata and metadata['topic']:
                source += f", Topic: {metadata['topic']}"
            
            sources.append(source)
        
        return "\n".join(sources)


class EducationalPromptTemplate(PromptTemplate):
    """Prompt template for educational content generation"""
    
    @staticmethod
    def create_prompt(
        query: str,
        retrieved_docs: List[Dict],
        grade_level: int,
        language: str = "english",
        include_examples: bool = True,
        difficulty: str = "medium"
    ) -> str:
        """
        Create educational content generation prompt
        
        Args:
            query: User's question
            retrieved_docs: Retrieved curriculum documents
            grade_level: Target grade level
            language: Target language
            include_examples: Whether to include examples
            difficulty: Content difficulty level
            
        Returns:
            Formatted prompt
        """
        # Format context
        context = PromptTemplate.format_context(retrieved_docs)
        
        # Build prompt
        prompt = f"""You are an expert teacher creating educational content for Indian students. 
Use the curriculum-aligned information provided below to answer the question accurately.

CURRICULUM CONTEXT:
{context}

QUESTION: {query}

TARGET AUDIENCE:
- Grade Level: {grade_level}
- Language: {language}
- Difficulty: {difficulty}

INSTRUCTIONS:
1. Base your answer on the curriculum context provided above
2. Explain concepts in a way appropriate for Grade {grade_level} students
3. Use simple, clear language suitable for the target grade level
4. Include relevant examples from Indian context where helpful
5. If using technical terms, explain them simply
6. Maintain accuracy to the curriculum
7. Respond in {language} language
"""
        
        if include_examples:
            prompt += "\n8. Include practical examples to illustrate concepts"
        
        prompt += "\n\nANSWER:"
        
        return prompt


class MultilingualPromptTemplate(PromptTemplate):
    """Prompt template for multilingual content"""
    
    @staticmethod
    def create_prompt(
        query: str,
        retrieved_docs: List[Dict],
        target_language: str,
        code_mixing: bool = False,
        cultural_context: str = "indian"
    ) -> str:
        """
        Create multilingual content generation prompt
        
        Args:
            query: User's question
            retrieved_docs: Retrieved documents
            target_language: Target language for response
            code_mixing: Whether to enable code-mixing
            cultural_context: Cultural context for examples
            
        Returns:
            Formatted prompt
        """
        context = PromptTemplate.format_context(retrieved_docs)
        
        prompt = f"""You are creating educational content for students in India.
Use the curriculum information below to answer the question.

CURRICULUM CONTEXT:
{context}

QUESTION: {query}

LANGUAGE REQUIREMENTS:
- Primary Language: {target_language}
"""
        
        if code_mixing:
            prompt += f"- Code-mixing: Enabled (mix {target_language} with English naturally when appropriate)\n"
            prompt += "- Use English for technical terms that are commonly used\n"
        else:
            prompt += f"- Use pure {target_language}\n"
        
        prompt += f"""
CULTURAL CONTEXT:
- Use examples from {cultural_context} culture
- Reference local contexts students can relate to
- Use culturally relevant analogies

ANSWER:"""
        
        return prompt


class FeynmanPromptTemplate(PromptTemplate):
    """Prompt for Feynman technique explanation"""
    
    @staticmethod
    def create_prompt(
        query: str,
        retrieved_docs: List[Dict],
        grade_level: int
    ) -> str:
        """Create Feynman-style explanation prompt"""
        context = PromptTemplate.format_context(retrieved_docs)
        
        prompt = f"""You are explaining a concept to a Grade {grade_level} student using the Feynman Technique.

CURRICULUM CONTEXT:
{context}

CONCEPT TO EXPLAIN: {query}

FEYNMAN TECHNIQUE STEPS:
1. Explain the concept in the simplest possible terms
2. Use everyday language and analogies
3. Identify and explain any confusing parts
4. Break down complex ideas into simple ones
5. Use examples a child would understand

TARGET: Grade {grade_level} student

EXPLANATION:"""
        
        return prompt


class QuizPromptTemplate(PromptTemplate):
    """Prompt for quiz generation"""
    
    @staticmethod
    def create_prompt(
        topic: str,
        retrieved_docs: List[Dict],
        grade_level: int,
        num_questions: int = 5,
        difficulty: str = "medium",
        language: str = "english"
    ) -> str:
        """Create quiz generation prompt"""
        context = PromptTemplate.format_context(retrieved_docs)
        
        # Normalize language parameter
        language_display = language.lower()
        if language_display in ['en', 'english', 'eng']:
            language_display = "English"
            language_instruction = "Write all questions and options in English."
        elif language_display in ['hi', 'hindi', 'hin']:
            language_display = "Hindi"
            language_instruction = "Write all questions and options in Hindi (हिंदी में)."
        elif language_display in ['te', 'telugu', 'tel']:
            language_display = "Telugu"
            language_instruction = "Write all questions and options in Telugu (తెలుగులో)."
        elif language_display in ['ta', 'tamil', 'tam']:
            language_display = "Tamil"
            language_instruction = "Write all questions and options in Tamil (தமிழில்)."
        elif language_display in ['bn', 'bengali', 'ben']:
            language_display = "Bengali"
            language_instruction = "Write all questions and options in Bengali (বাংলায়)."
        elif language_display in ['mr', 'marathi', 'mar']:
            language_display = "Marathi"
            language_instruction = "Write all questions and options in Marathi (मराठीत)."
        elif language_display in ['gu', 'gujarati', 'guj']:
            language_display = "Gujarati"
            language_instruction = "Write all questions and options in Gujarati (ગુજરાતીમાં)."
        else:
            language_display = language.title()
            language_instruction = f"Write all questions and options in {language_display}."
        
        prompt = f"""You are an expert teacher creating a curriculum-based quiz. Generate {num_questions} multiple-choice questions strictly based on the curriculum content provided below.

CURRICULUM CONTEXT:
{context}

QUIZ REQUIREMENTS:
- Topic: {topic}
- Number of Questions: {num_questions}
- Grade Level: {grade_level}
- Difficulty: {difficulty}
- Language: {language_display}

CRITICAL INSTRUCTIONS:
1. Create EXACTLY {num_questions} multiple-choice questions
2. Base ALL questions STRICTLY on the curriculum context provided above
3. Each question MUST have EXACTLY 4 meaningful options labeled A, B, C, D
4. Options must be SPECIFIC and COMPLETE (not "Option A", "Option B" placeholders)
5. Clearly mark the correct answer by including the FULL TEXT of the correct option
6. Questions must be age-appropriate for Grade {grade_level} students
7. **LANGUAGE REQUIREMENT**: {language_instruction} DO NOT use English if another language is specified.
8. Ensure all options are plausible but only ONE is correct
9. Return ONLY valid JSON format - NO markdown code blocks, NO explanations

REQUIRED OUTPUT FORMAT (Pure JSON only):
{{
  "title": "Quiz on {topic} for Grade {grade_level}",
  "questions": [
    {{
      "question": "Complete question text with all necessary context?",
      "options": [
        "First complete option with full details",
        "Second complete option with full details",
        "Third complete option with full details",
        "Fourth complete option with full details"
      ],
      "answer": "The complete text of the correct option from above"
    }}
  ]
}}

**CRITICAL**: You MUST return ONLY the JSON object above. Do NOT include:
- Any explanatory text before or after the JSON
- Any markdown code blocks (```json or ```)
- Any "Here are the questions" or similar introductions
- Any explanations or notes
Just pure JSON starting with {{ and ending with }}.

EXAMPLE OF GOOD FORMAT:
{{
  "title": "Quiz on Photosynthesis for Grade 8",
  "questions": [
    {{
      "question": "What is the primary purpose of photosynthesis in plants?",
      "options": [
        "To convert light energy into chemical energy stored in glucose",
        "To release carbon dioxide into the atmosphere",
        "To absorb water from the soil through roots",
        "To produce flowers and seeds for reproduction"
      ],
      "answer": "To convert light energy into chemical energy stored in glucose"
    }}
  ]
}}

NOW GENERATE {num_questions} QUESTIONS IN THIS EXACT FORMAT:"""
        
        return prompt


def create_rag_prompt(
    prompt_type: str,
    query: str,
    retrieved_docs: List[Dict],
    **kwargs
) -> str:
    """
    Factory function to create different types of prompts
    
    Args:
        prompt_type: Type of prompt (educational, multilingual, feynman, quiz)
        query: User's question
        retrieved_docs: Retrieved documents
        **kwargs: Additional arguments for specific prompt types
        
    Returns:
        Formatted prompt string
    """
    if prompt_type == "educational":
        return EducationalPromptTemplate.create_prompt(query, retrieved_docs, **kwargs)
    elif prompt_type == "multilingual":
        return MultilingualPromptTemplate.create_prompt(query, retrieved_docs, **kwargs)
    elif prompt_type == "feynman":
        return FeynmanPromptTemplate.create_prompt(query, retrieved_docs, **kwargs)
    elif prompt_type == "quiz":
        # Extract quiz-specific parameters
        topic = kwargs.get('topic', query)
        num_questions = kwargs.get('num_questions', kwargs.get('numberOfQuestions', 5))
        grade_level = kwargs.get('grade_level', 8)
        language_code = kwargs.get('language', 'english')
        difficulty = kwargs.get('difficulty', 'medium')
        
        # Map language codes to full names for better LLM understanding
        language_map = {
            'en': 'English',
            'hi': 'Hindi',
            'te': 'Telugu', 
            'ta': 'Tamil',
            'bn': 'Bengali',
            'mr': 'Marathi',
            'gu': 'Gujarati',
            'kn': 'Kannada',
            'ml': 'Malayalam',
            'pa': 'Punjabi',
            'ur': 'Urdu',
            'as': 'Assamese',
            'or': 'Odia'
        }
        language_full = language_map.get(language_code.lower(), language_code)
        
        return QuizPromptTemplate.create_prompt(
            topic=topic,
            retrieved_docs=retrieved_docs,
            grade_level=grade_level,
            num_questions=num_questions,
            difficulty=difficulty,
            language=language_full
        )
    else:
        raise ValueError(f"Unknown prompt type: {prompt_type}")


if __name__ == "__main__":
    # Test prompt templates
    print("Testing Prompt Templates...")
    
    # Sample retrieved docs
    sample_docs = [
        {
            'text': 'Photosynthesis is the process by which plants make food using sunlight, carbon dioxide, and water.',
            'metadata': {
                'filename': 'class8_science_ch1.pdf',
                'chapter': 'Nutrition in Plants',
                'topic': 'photosynthesis'
            }
        }
    ]
    
    # Test educational prompt
    prompt = EducationalPromptTemplate.create_prompt(
        query="What is photosynthesis?",
        retrieved_docs=sample_docs,
        grade_level=8,
        language="english"
    )
    
    print("Educational Prompt Created:")
    print(prompt[:200] + "...")
    
    print("\nPrompt Templates loaded successfully!")
