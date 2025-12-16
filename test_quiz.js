
import axios from 'axios';

async function testQuiz() {
    console.log('Testing /api/quiz...');
    try {
        const response = await axios.post('http://localhost:3000/api/quiz', {
            studentClass: '6',
            subject: 'mathematics',
            topic: 'addition'
        });

        console.log('Status:', response.status);
        const data = response.data;
        if (data.questions) {
            console.log('Success! Questions found:', data.questions.length);
            console.log('Sample Question:', data.questions[0].question);
        } else {
            console.log('Response:', JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error('Test failed:', error.message);
        if (error.response) {
            console.log('Error Data:', error.response.data);
        }
    }
}

testQuiz();
