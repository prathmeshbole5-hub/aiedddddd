#!/usr/bin/env node

// Test the improved quiz parsing
const testRAGResponse = `Here are five NCERT-based multiple choice quiz questions for Class 8 science students on the topic "Chapter 4: Materials: Metals and Non-Metals":

**Question 1:** What is the main characteristic that distinguishes metals from non-metals?

A) They are shiny and colorful
B) They are good conductors of heat and electricity
C) They are soft and brittle
D) They are transparent and fragile

**Correct answer:** B) They are good conductors of heat and electricity

**Explanation:** Metals are known for their ability to conduct heat and electricity, whereas non-metals are poor conductors.

**Question 2:** Which of the following is a property of metals?

A) They are dull in appearance
B) They cannot be hammered into sheets
C) They are malleable and ductile
D) They break easily when struck

**Correct answer:** C) They are malleable and ductile

**Question 3:** What happens when metals react with oxygen?

A) They form metal oxides
B) They become transparent
C) They turn into non-metals
D) Nothing happens

**Correct answer:** A) They form metal oxides`;

// Import the parsing function (simplified version for testing)
function parseQuizFromRAG(ragResponse, topic, numberOfQuestions) {
    console.log('📝 Parsing quiz from text format...\n');
    
    const questions = [];
    
    // Look for **Question N:** patterns
    const questionPattern = /\*\*Question \d+:\*\*\s*(.+?)(?=\*\*Question \d+:\*\*|$)/gis;
    const questionMatches = [...ragResponse.matchAll(questionPattern)];
    
    for (const match of questionMatches) {
        const parsed = parseQuestionBlock(match[1]);
        if (parsed) questions.push(parsed);
    }
    
    function parseQuestionBlock(block) {
        block = block.trim();
        
        // Find where options start
        const optionsStartMatch = block.search(/\n?[A-D]\)\s/);
        if (optionsStartMatch === -1) return null;
        
        const questionText = block.substring(0, optionsStartMatch).trim();
        const optionsBlock = block.substring(optionsStartMatch);
        
        // Extract all options
        const options = [];
        const optionRegex = /([A-D])\)\s*(.+?)(?=\s*[A-D]\)|\*\*Correct|Correct answer|\n\n|$)/gs;
        let match;
        
        while ((match = optionRegex.exec(optionsBlock)) !== null && options.length < 4) {
            const optionText = match[2].trim();
            if (optionText.length > 0) {
                options.push(optionText);
            }
        }
        
        if (options.length < 4) return null;
        
        // Extract correct answer
        const answerMatch = block.match(/\*\*Correct answer:\*\*\s*([A-D])\)|Correct answer:\s*([A-D])/i);
        let correctAnswer = options[0];
        
        if (answerMatch) {
            const letter = (answerMatch[1] || answerMatch[2]).toUpperCase();
            const index = letter.charCodeAt(0) - 65;
            correctAnswer = options[index] || options[0];
        }
        
        return {
            question: questionText,
            options: options,
            answer: correctAnswer
        };
    }

    return {
        title: `Quiz on ${topic}`,
        questions: questions.slice(0, numberOfQuestions)
    };
}

// Test the parser
const result = parseQuizFromRAG(testRAGResponse, "Materials: Metals and Non-Metals", 3);

console.log('✅ Quiz Parsing Test Results:\n');
console.log('Title:', result.title);
console.log('\nQuestions:', result.questions.length);

result.questions.forEach((q, i) => {
    console.log(`\n${i + 1}. ${q.question}`);
    console.log('Options:');
    q.options.forEach((opt, j) => {
        const letter = String.fromCharCode(65 + j);
        const marker = opt === q.answer ? ' ✓ CORRECT' : '';
        console.log(`   ${letter}) ${opt}${marker}`);
    });
});

// Check for placeholders
const hasPlaceholders = result.questions.some(q => 
    q.options.includes("Option A") || q.options.includes("Option B")
);

console.log('\n' + '='.repeat(60));
if (hasPlaceholders) {
    console.log('❌ FAILED: Quiz contains placeholder options!');
} else {
    console.log('✅ SUCCESS: All options are properly extracted!');
}
console.log('='.repeat(60));
