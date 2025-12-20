#!/usr/bin/env node

/**
 * Test RAG Reliability - Multiple attempts to verify consistency
 */

const http = require('http');

const testQueries = [
    {
        name: "Science Quiz - Class 8",
        data: {
            studentClass: 8,
            subject: "Science",
            topic: "Photosynthesis",
            language: "English",
            numberOfQuestions: 3
        }
    },
    {
        name: "Math Quiz - Class 9",
        data: {
            studentClass: 9,
            subject: "Mathematics",
            topic: "Algebra",
            language: "English",
            numberOfQuestions: 3
        }
    },
    {
        name: "Science Quiz - Class 10",
        data: {
            studentClass: 10,
            subject: "Science",
            topic: "Chemical Reactions",
            language: "English",
            numberOfQuestions: 3
        }
    }
];

function testQuiz(testCase) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(testCase.data);

        const options = {
            hostname: 'localhost',
            port: 8080,
            path: '/api/quiz',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            },
            timeout: 45000  // 45 second timeout
        };

        console.log(`\n${'='.repeat(60)}`);
        console.log(`Testing: ${testCase.name}`);
        console.log(`${'='.repeat(60)}`);

        const startTime = Date.now();
        const req = http.request(options, (res) => {
            let body = '';

            res.on('data', (chunk) => {
                body += chunk;
            });

            res.on('end', () => {
                const duration = Date.now() - startTime;
                
                if (res.statusCode !== 200) {
                    console.log(`❌ FAILED (${duration}ms) - Status: ${res.statusCode}`);
                    resolve({
                        success: false,
                        testCase: testCase.name,
                        error: `HTTP ${res.statusCode}`,
                        duration
                    });
                    return;
                }
                
                try {
                    const result = JSON.parse(body);
                    
                    // Check if quiz has valid structure
                    const hasValidQuestions = result.questions && 
                                             result.questions.length > 0 &&
                                             result.questions.every(q => 
                                                 q.question && 
                                                 q.options && 
                                                 q.options.length === 4 &&
                                                 q.answer
                                             );
                    
                    // Check for placeholder options
                    const hasPlaceholders = result.questions?.some(q => 
                        q.options.includes("Option A") || q.options.includes("Option B")
                    );
                    
                    // Check RAG vs Fallback
                    const source = result._ragMetadata?.source || 'UNKNOWN';
                    const confidence = result._ragMetadata?.confidence;
                    
                    if (hasValidQuestions && !hasPlaceholders) {
                        console.log(`✅ SUCCESS (${duration}ms)`);
                        console.log(`   Source: ${source}`);
                        if (confidence) console.log(`   Confidence: ${(confidence * 100).toFixed(2)}%`);
                        console.log(`   Questions: ${result.questions.length}`);
                        console.log(`   Sample Question: ${result.questions[0].question.substring(0, 60)}...`);
                        console.log(`   Sample Options: ${result.questions[0].options[0].substring(0, 40)}...`);
                        
                        resolve({
                            success: true,
                            testCase: testCase.name,
                            source,
                            confidence,
                            duration,
                            questionsCount: result.questions.length
                        });
                    } else {
                        console.log(`⚠️ PARTIAL SUCCESS (${duration}ms)`);
                        console.log(`   Source: ${source}`);
                        if (!hasValidQuestions) console.log(`   ⚠️ Invalid question structure`);
                        if (hasPlaceholders) console.log(`   ⚠️ Contains placeholder options`);
                        
                        resolve({
                            success: false,
                            testCase: testCase.name,
                            source,
                            error: hasPlaceholders ? 'Placeholder options' : 'Invalid structure',
                            duration
                        });
                    }
                    
                } catch (e) {
                    console.log(`❌ PARSE ERROR (${duration}ms):`, e.message);
                    resolve({
                        success: false,
                        testCase: testCase.name,
                        error: `Parse error: ${e.message}`,
                        duration
                    });
                }
            });
        });

        req.on('error', (e) => {
            const duration = Date.now() - startTime;
            console.log(`❌ REQUEST ERROR (${duration}ms):`, e.message);
            resolve({
                success: false,
                testCase: testCase.name,
                error: e.message,
                duration
            });
        });

        req.on('timeout', () => {
            req.destroy();
            console.log(`❌ TIMEOUT (45s)`);
            resolve({
                success: false,
                testCase: testCase.name,
                error: 'Timeout',
                duration: 45000
            });
        });

        req.write(data);
        req.end();
    });
}

async function runAllTests() {
    console.log('\n🚀 RAG Reliability Test Suite');
    console.log('Testing multiple queries to verify consistency...\n');
    
    const results = [];
    
    for (const testCase of testQueries) {
        const result = await testQuiz(testCase);
        results.push(result);
        
        // Wait 2 seconds between tests
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // Summary
    console.log(`\n${'='.repeat(60)}`);
    console.log('TEST SUMMARY');
    console.log(`${'='.repeat(60)}`);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const ragUsed = results.filter(r => r.source === 'RAG').length;
    const fallbackUsed = results.filter(r => r.source === 'FALLBACK_LLM').length;
    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    const avgConfidence = results.filter(r => r.confidence).reduce((sum, r) => sum + r.confidence, 0) / results.filter(r => r.confidence).length;
    
    console.log(`\nTotal Tests: ${results.length}`);
    console.log(`✅ Successful: ${successful} (${(successful/results.length*100).toFixed(1)}%)`);
    console.log(`❌ Failed: ${failed} (${(failed/results.length*100).toFixed(1)}%)`);
    console.log(`\nRAG Usage: ${ragUsed} tests`);
    console.log(`Fallback Usage: ${fallbackUsed} tests`);
    console.log(`\nAverage Duration: ${avgDuration.toFixed(0)}ms`);
    if (avgConfidence) console.log(`Average RAG Confidence: ${(avgConfidence * 100).toFixed(2)}%`);
    
    console.log(`\n${'='.repeat(60)}`);
    
    if (failed === 0) {
        console.log('✅ ALL TESTS PASSED - RAG is working reliably!');
    } else {
        console.log(`⚠️ ${failed} TEST(S) FAILED - Review logs above`);
        console.log('\nFailed Tests:');
        results.filter(r => !r.success).forEach(r => {
            console.log(`  - ${r.testCase}: ${r.error}`);
        });
    }
    
    console.log(`${'='.repeat(60)}\n`);
}

runAllTests().catch(console.error);
