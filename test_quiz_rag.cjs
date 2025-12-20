const axios = require('axios');

async function testQuizRAG() {
    console.log('Testing Quiz Generation with RAG...\n');
    
    const payload = {
        studentClass: '8',
        subject: 'Science',
        topic: 'Photosynthesis',
        language: 'English',
        numberOfQuestions: 5
    };
    
    console.log('Request:', JSON.stringify(payload, null, 2));
    
    try {
        const response = await axios.post('http://localhost:8080/api/quiz', payload, {
            headers: { 'Content-Type': 'application/json' }
        });

        console.log('\n✅ Status:', response.status);
        const data = response.data;
        
        // Check RAG metadata
        console.log('\n📊 RAG Metadata:');
        console.log('  Source:', data._ragMetadata?.source || 'Unknown');
        console.log('  Confidence:', ((data._ragMetadata?.confidence || 0) * 100).toFixed(2) + '%');
        console.log('  Retrieved docs:', data._ragMetadata?.retrieved_count || 0);
        console.log('  Used RAG?', data._ragMetadata?.source === 'RAG' ? '✅ YES' : '❌ NO (Fallback)');
        
        if (data.questions && data.questions.length > 0) {
            console.log('\n✅ Generated', data.questions.length, 'questions');
            console.log('\n📝 Sample Question:');
            console.log('  Q:', data.questions[0].question);
            console.log('  A:', data.questions[0].answer);
        } else {
            console.log('\n⚠️ No questions generated');
            console.log('Response:', JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Error data:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

testQuizRAG();
