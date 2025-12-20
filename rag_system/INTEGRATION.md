# API Integration Example for Node.js/Express

This example shows how to integrate the RAG system with your existing Node.js application.

## Option 1: Direct Python API Integration

### 1. Start the RAG API
```bash
cd rag_system
python api/rag_endpoints.py
```

### 2. Call from Node.js
```javascript
// server.cjs - Add this to your existing server

const axios = require('axios');

const RAG_API_URL = 'http://localhost:8000';

// RAG-enhanced endpoint
app.post('/api/rag/query', async (req, res) => {
  try {
    const { query, gradeLevel, language, subject } = req.body;
    
    // Call Python RAG API
    const response = await axios.post(`${RAG_API_URL}/rag/query`, {
      query: query,
      grade_level: gradeLevel,
      language: language || 'english',
      subject: subject,
      use_rag: true,
      return_sources: true
    });
    
    res.json({
      success: true,
      data: response.data
    });
    
  } catch (error) {
    console.error('RAG API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Document ingestion endpoint
app.post('/api/rag/ingest', async (req, res) => {
  try {
    const formData = new FormData();
    formData.append('file', req.file.buffer, req.file.originalname);
    formData.append('metadata', JSON.stringify(req.body.metadata));
    
    const response = await axios.post(`${RAG_API_URL}/rag/ingest`, formData, {
      headers: formData.getHeaders()
    });
    
    res.json({
      success: true,
      data: response.data
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

## Option 2: React Integration

### Add to your React components

```typescript
// src/services/ragService.ts

const RAG_API_URL = 'http://localhost:8000';

export interface RAGQuery {
  query: string;
  gradeLevel: number;
  language: string;
  subject?: string;
}

export interface RAGResponse {
  response: string;
  confidence: number;
  sources: Array<{
    text_snippet: string;
    metadata: any;
    relevance_score: number;
  }>;
  validation: {
    status: string;
    confidence: number;
  };
}

export async function queryRAG(queryData: RAGQuery): Promise<RAGResponse> {
  const response = await fetch(`${RAG_API_URL}/rag/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: queryData.query,
      grade_level: queryData.gradeLevel,
      language: queryData.language,
      subject: queryData.subject,
      use_rag: true,
      return_sources: true
    })
  });
  
  if (!response.ok) {
    throw new Error('RAG query failed');
  }
  
  return response.json();
}

export async function getRAGStats() {
  const response = await fetch(`${RAG_API_URL}/rag/stats`);
  return response.json();
}
```

### Use in React Component

```tsx
// src/components/RAGQueryComponent.tsx

import React, { useState } from 'react';
import { queryRAG, RAGResponse } from '../services/ragService';

export const RAGQueryComponent: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<RAGResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleQuery = async () => {
    setLoading(true);
    try {
      const response = await queryRAG({
        query: query,
        gradeLevel: 8,
        language: 'hindi',
        subject: 'science'
      });
      setResult(response);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rag-query">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask a question..."
      />
      <button onClick={handleQuery} disabled={loading}>
        {loading ? 'Searching...' : 'Search'}
      </button>

      {result && (
        <div className="results">
          <div className="response">
            <h3>Response:</h3>
            <p>{result.response}</p>
            <div className="confidence">
              Confidence: {(result.confidence * 100).toFixed(0)}%
              {result.validation.status === 'verified' && (
                <span className="verified">✓ Curriculum Verified</span>
              )}
            </div>
          </div>

          <div className="sources">
            <h4>Sources:</h4>
            {result.sources.map((source, idx) => (
              <div key={idx} className="source">
                <p>{source.text_snippet}</p>
                <small>Relevance: {(source.relevance_score * 100).toFixed(0)}%</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

## Option 3: Add RAG Toggle to Existing Features

### Enhance your existing lesson generator

```javascript
// js/lesson-generator.js - Add RAG support

async function generateLessonWithRAG(topic, gradeLevel, language) {
  try {
    // Call RAG API
    const response = await fetch('http://localhost:8000/rag/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `Create a lesson plan about ${topic}`,
        grade_level: gradeLevel,
        language: language,
        use_rag: true
      })
    });
    
    const data = await response.json();
    
    return {
      content: data.response,
      curriculumVerified: data.validation.status === 'verified',
      confidence: data.confidence,
      sources: data.sources
    };
    
  } catch (error) {
    console.error('RAG error:', error);
    // Fallback to non-RAG generation
    return await generateLessonWithoutRAG(topic, gradeLevel, language);
  }
}

// Add UI toggle
function addRAGToggle() {
  const html = `
    <div class="rag-toggle">
      <label>
        <input type="checkbox" id="useRAG" checked>
        Use Curriculum-Verified Content (RAG)
      </label>
      <span class="rag-badge">✓ NCERT Aligned</span>
    </div>
  `;
  document.querySelector('.lesson-controls').insertAdjacentHTML('beforeend', html);
}
```

## Environment Setup

Add to your `.env` file:
```
# RAG System
RAG_API_URL=http://localhost:8000
RAG_ENABLED=true
```

Add to your `package.json`:
```json
{
  "scripts": {
    "dev": "concurrently \"vite\" \"node server.cjs\" \"cd rag_system && python api/rag_endpoints.py\"",
    "start:rag": "cd rag_system && python api/rag_endpoints.py"
  }
}
```

## Docker Integration (Optional)

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - rag-api
  
  rag-api:
    build: ./rag_system
    ports:
      - "8000:8000"
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
    volumes:
      - ./rag_system/data:/app/data
```

## Testing

```javascript
// Test RAG integration
async function testRAG() {
  const testQuery = {
    query: "Explain photosynthesis",
    gradeLevel: 8,
    language: "english",
    subject: "science"
  };
  
  const response = await queryRAG(testQuery);
  console.log('RAG Response:', response);
  console.log('Confidence:', response.confidence);
  console.log('Verified:', response.validation.status === 'verified');
}
```

## Benefits of Integration

1. **Curriculum Accuracy**: All content verified against NCERT textbooks
2. **Source Citations**: Show students where information comes from
3. **Confidence Scores**: Know when to trust the generated content
4. **Multilingual Support**: Same quality across all languages
5. **Offline Capable**: Once documents are indexed, works offline

---

**Need help?** Check the main README.md or run the demo.py to see it in action!
