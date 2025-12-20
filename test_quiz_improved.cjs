const http = require('http');

const data = JSON.stringify({
    studentClass: 8,
    subject: "Science",
    topic: "Photosynthesis",
    language: "English",
    numberOfQuestions: 3
});

const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/quiz',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log('Testing quiz generation with improved prompt and parsing...\n');

const req = http.request(options, (res) => {
    let body = '';

    res.on('data', (chunk) => {
        body += chunk;
    });

    res.on('end', () => {
        console.log('Status:', res.statusCode);
        
        try {
            const result = JSON.parse(body);
            
            console.log('\n✅ Quiz Generated Successfully!\n');
            console.log('Title:', result.title);
            console.log('\nQuestions:');
            
            result.questions.forEach((q, i) => {
                console.log(`\n${i + 1}. ${q.question}`);
                console.log('Options:');
                q.options.forEach((opt, j) => {
                    console.log(`   ${String.fromCharCode(65 + j)}. ${opt}`);
                });
                console.log(`Correct Answer: ${q.answer}`);
            });
            
            if (result._ragMetadata) {
                console.log('\n📊 RAG Metadata:');
                console.log('Source:', result._ragMetadata.source);
                console.log('Confidence:', result._ragMetadata.confidence);
                console.log('Sources Used:', result._ragMetadata.sources?.length || 0);
                
                // Check if options are placeholders
                const hasPlaceholders = result.questions.some(q => 
                    q.options.includes("Option A") || q.options.includes("Option B")
                );
                
                if (hasPlaceholders) {
                    console.log('\n⚠️ WARNING: Quiz contains placeholder options!');
                    console.log('This means the LLM response was not in proper JSON format.');
                } else {
                    console.log('\n✅ SUCCESS: Quiz has real options (no placeholders)!');
                }
            }
            
        } catch (e) {
            console.error('Parse Error:', e.message);
            console.log('Response:', body);
        }
    });
});

req.on('error', (e) => {
    console.error('Request Error:', e.message);
});

req.write(data);
req.end();
