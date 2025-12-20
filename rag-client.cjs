/**
 * RAG System Client for Node.js
 * Provides integration with the Python RAG API
 */

const axios = require('axios');

class RAGClient {
    constructor(baseURL = 'http://127.0.0.1:8001') {
        this.baseURL = baseURL;
        this.available = false;
        this.checkingAvailability = false;
    }

    /**
     * Check if RAG system is available
     */
    async checkAvailability() {
        if (this.checkingAvailability) return this.available;
        
        this.checkingAvailability = true;
        try {
            const response = await axios.get(`${this.baseURL}/`, { timeout: 2000 });
            this.available = response.status === 200;
            console.log('🔍 RAG System:', this.available ? '✅ AVAILABLE' : '❌ UNAVAILABLE');
        } catch (error) {
            this.available = false;
            console.log('🔍 RAG System: ❌ UNAVAILABLE (Server not running)');
        }
        this.checkingAvailability = false;
        return this.available;
    }

    /**
     * Query the RAG system with context-aware generation
     * Includes automatic retry logic for intermittent failures
     */
    async query(options, retryCount = 0) {
        const {
            query,
            grade_level = 8,
            language = 'en',
            subject = null,
            max_sources = 5,
            min_confidence = 0.35,  // Lowered further for better retrieval success rate
            temperature = 0.7,
            use_reranking = true
        } = options;

        const maxRetries = 2;  // Try up to 3 times total (initial + 2 retries)

        console.log('\n📚 RAG Query:', {
            query: query.substring(0, 60) + '...',
            grade: grade_level,
            language,
            subject,
            attempt: retryCount + 1
        });

        try {
            const startTime = Date.now();
            
            const response = await axios.post(`${this.baseURL}/rag/query`, {
                query,
                grade_level,
                language,
                subject,
                max_sources,
                min_confidence,
                temperature,
                use_reranking
            }, {
                timeout: 30000  // 30 second timeout
            });

            const duration = Date.now() - startTime;
            
            // Debug: Log full response
            console.log('🔍 RAG RESPONSE DEBUG:');
            console.log('   - Retrieved count:', response.data.metadata?.retrieved_count);
            console.log('   - Confidence:', (response.data.confidence * 100).toFixed(2) + '%');
            console.log('   - Threshold:', response.data.metadata?.confidence_threshold || '80%');
            console.log('   - Response is null?', response.data.response === null);
            console.log('   - Should fallback flag?', response.data.metadata?.should_fallback);
            
            // Check if RAG should fallback (no response or low confidence)
            const shouldFallback = response.data.metadata?.should_fallback || 
                                    response.data.response === null ||
                                    response.data.response === '';
            
            if (shouldFallback) {
                const reason = response.data.metadata?.error || 'low_confidence';
                const confidence = response.data.confidence || 0;
                
                console.log(`⚠️ RAG SUGGESTS FALLBACK (${duration}ms) - Attempt ${retryCount + 1}/${maxRetries + 1}`);
                console.log(`   📊 Reason: ${reason}`);
                console.log(`   🎯 Confidence: ${(confidence * 100).toFixed(2)}%`);
                console.log(`   📖 Retrieved: ${response.data.metadata?.retrieved_count || 0} docs`);
                
                // Retry if we have attempts left and it's a retrieval issue
                if (retryCount < maxRetries && reason === 'no_documents_found') {
                    console.log(`🔄 Retrying without filters...`);
                    // Retry with more relaxed filters
                    const relaxedOptions = { ...options };
                    if (retryCount === 0) {
                        // First retry: remove subject filter
                        delete relaxedOptions.subject;
                    } else if (retryCount === 1) {
                        // Second retry: remove both subject and be even more lenient
                        delete relaxedOptions.subject;
                        relaxedOptions.min_confidence = 0.25;
                    }
                    return this.query(relaxedOptions, retryCount + 1);
                }
                
                return {
                    success: false,
                    should_fallback: true,
                    error: `RAG confidence too low (${(confidence * 100).toFixed(2)}%)`,
                    sources: response.data.sources || [],
                    metadata: response.data.metadata
                };
            }
            
            // Check if we have a valid response
            if (response.data && response.data.response) {
                const sourcesCount = response.data.sources?.length || response.data.metadata?.retrieved_count || 0;
                const confidence = response.data.confidence || response.data.validation?.confidence || 0;
                
                console.log(`✅ RAG SUCCESS (${duration}ms)`);
                console.log(`   📖 Sources: ${sourcesCount}`);
                console.log(`   🎯 Confidence: ${(confidence * 100).toFixed(2)}%`);
                console.log(`   📝 Response length: ${response.data.response.length} chars`);
                
                return {
                    success: true,
                    response: response.data.response,
                    sources: response.data.sources || [],
                    metadata: {
                        sources_used: sourcesCount,
                        validation: response.data.validation,
                        confidence: confidence,
                        retrieved_count: response.data.metadata?.retrieved_count,
                        duration_ms: duration
                    }
                };
            } else {
                console.log('⚠️ RAG returned error:', response.data.message || response.data.error || 'Unknown error');
                console.log('   Full response:', JSON.stringify(response.data).substring(0, 200));
                return {
                    success: false,
                    error: response.data.message || response.data.error,
                    sources: []
                };
            }
        } catch (error) {
            if (error.response) {
                // HTTP error response from server
                console.log('❌ RAG HTTP ERROR:', error.response.status);
                console.log('   Error details:', error.response.data?.detail || error.response.data?.message || 'Unknown error');
            } else {
                console.log('❌ RAG ERROR:', error.message);
            }
            return {
                success: false,
                error: error.response?.data?.detail || error.message,
                sources: []
            };
        }
    }

    /**
     * Get statistics about the RAG system
     */
    async getStats() {
        try {
            const response = await axios.get(`${this.baseURL}/rag/stats`, { timeout: 5000 });
            return response.data;
        } catch (error) {
            console.log('❌ Failed to get RAG stats:', error.message);
            return null;
        }
    }

    /**
     * Search for relevant sources without generating a response
     */
    async searchSources(query, limit = 5) {
        try {
            const response = await axios.get(`${this.baseURL}/rag/sources`, {
                params: { query, limit },
                timeout: 10000
            });
            return response.data.sources || [];
        } catch (error) {
            console.log('❌ Failed to search sources:', error.message);
            return [];
        }
    }
}

// Create singleton instance
const ragClient = new RAGClient();

/**
 * Helper function: Try RAG first, fallback to provided function
 */
async function ragWithFallback(ragOptions, fallbackFn, context = 'query') {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎯 ${context.toUpperCase()}`);
    console.log(`${'='.repeat(60)}`);
    
    // Check RAG availability
    const isAvailable = await ragClient.checkAvailability();
    
    if (isAvailable) {
        console.log('🔄 Attempting RAG retrieval...');
        
        // Try RAG first
        const ragResult = await ragClient.query(ragOptions);
        
        if (ragResult.success && ragResult.response) {
            console.log('✅ Using RAG (Curriculum-based response)');
            console.log(`${'='.repeat(60)}\n`);
            return {
                source: 'RAG',
                content: ragResult.response,
                metadata: ragResult.metadata,
                sources: ragResult.sources
            };
        } else {
            console.log('⚠️ RAG failed or no relevant sources found');
            console.log('🔄 Falling back to LLM...');
        }
    } else {
        console.log('⚠️ RAG System not available (Start the RAG server!)');
        console.log('🔄 Falling back to LLM...');
    }
    
    // Fallback to LLM
    try {
        const fallbackResult = await fallbackFn();
        console.log('✅ Using FALLBACK (LLM-generated response)');
        console.log(`${'='.repeat(60)}\n`);
        return {
            source: 'FALLBACK_LLM',
            content: fallbackResult,
            metadata: null,
            sources: []
        };
    } catch (error) {
        console.log('❌ FALLBACK ERROR:', error.message);
        console.log(`${'='.repeat(60)}\n`);
        throw error;
    }
}

module.exports = {
    RAGClient,
    ragClient,
    ragWithFallback
};
