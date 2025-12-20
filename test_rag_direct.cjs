const { ragClient } = require('./rag-client.cjs');

async function testRAGDirect() {
    console.log('Testing RAG Client Direct Call...\n');
    
    // Check availability
    const available = await ragClient.checkAvailability();
    console.log('RAG Available?', available);
    
    if (!available) {
        console.log('❌ RAG server not available. Cannot test.');
        return;
    }
    
    // Test query
    const result = await ragClient.query({
        query: "Generate 5 NCERT quiz questions about photosynthesis for Class 8 Science students",
        grade_level: 8,
        subject: "Science",
        language: "en",
        prompt_type: "quiz",
        topic: "Photosynthesis",
        num_questions: 5,
        min_confidence: 0.40  // Explicitly set
    });
    
    console.log('\n📊 RAG Result:');
    console.log('  Success:', result.success);
    console.log('  Should fallback:', result.should_fallback);
    console.log('  Response length:', result.response ? result.response.length : 0);
    console.log('  Sources:', result.sources?.length || 0);
    console.log('  Metadata:', JSON.stringify(result.metadata, null, 2));
}

testRAGDirect().catch(console.error);
