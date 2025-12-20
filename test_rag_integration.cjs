/**
 * Test RAG Integration
 * This script tests if the RAG system is properly integrated with the Node.js backend
 */

const axios = require('axios');

// Test the quiz generation endpoint with RAG
async function testQuizGeneration() {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 TESTING QUIZ GENERATION WITH RAG');
    console.log('='.repeat(60));
    
    try {
        const response = await axios.post('http://localhost:8080/api/quiz', {
            topic: 'Photosynthesis',  // This topic is in Class 8 Science
            numberOfQuestions: 3,
            gradeLevel: 'Class 8',
            language: 'English',
            subject: 'Science'
        });
        
        console.log('\n✅ Quiz Generation Response:');
        console.log(JSON.stringify(response.data, null, 2));
        
        // Check if RAG was used
        if (response.data._ragMetadata) {
            console.log('\n📊 RAG Metadata:');
            console.log(`   Source: ${response.data._ragMetadata.source}`);
            if (response.data._ragMetadata.confidence) {
                console.log(`   Confidence: ${response.data._ragMetadata.confidence}`);
            }
            if (response.data._ragMetadata.sources) {
                console.log(`   Sources Used: ${response.data._ragMetadata.sources.length}`);
            }
        }
        
    } catch (error) {
        console.log('\n❌ Error:', error.message);
        if (error.response) {
            console.log('Response data:', error.response.data);
        }
    }
}

// Test the topic content endpoint with RAG
async function testTopicContent() {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 TESTING TOPIC CONTENT WITH RAG');
    console.log('='.repeat(60));
    
    try {
        const response = await axios.post('http://localhost:8080/api/generate-topic-content', {
            topic: 'Cell Structure',  // This topic is in Class 8 Science
            gradeLevel: 'Class 8',
            language: 'English',
            subject: 'Science'
        });
        
        console.log('\n✅ Topic Content Response:');
        console.log(JSON.stringify(response.data, null, 2));
        
        // Check if RAG was used
        if (response.data._ragMetadata) {
            console.log('\n📊 RAG Metadata:');
            console.log(`   Source: ${response.data._ragMetadata.source}`);
        }
        
    } catch (error) {
        console.log('\n❌ Error:', error.message);
        if (error.response) {
            console.log('Response data:', error.response.data);
        }
    }
}

// Test RAG client availability
async function testRAGAvailability() {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 TESTING RAG SERVER AVAILABILITY');
    console.log('='.repeat(60));
    
    try {
        const response = await axios.get('http://127.0.0.1:8001/health', {
            timeout: 2000
        });
        
        console.log('\n✅ RAG Server is available!');
        console.log(JSON.stringify(response.data, null, 2));
        
    } catch (error) {
        console.log('\n❌ RAG Server is NOT available!');
        console.log('Error:', error.message);
    }
}

// Run all tests
async function runAllTests() {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 STARTING RAG INTEGRATION TESTS');
    console.log('='.repeat(60));
    
    await testRAGAvailability();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await testQuizGeneration();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await testTopicContent();
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL TESTS COMPLETED');
    console.log('='.repeat(60));
    console.log('\n💡 Check the Node.js server terminal for RAG vs Fallback logging!\n');
}

// Execute tests
runAllTests().catch(console.error);
