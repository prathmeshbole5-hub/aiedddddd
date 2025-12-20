import requests
import json

url = "http://127.0.0.1:8001/rag/query"
data = {
    "query": "Generate 5 NCERT quiz questions about photosynthesis for Class 8 Science students",
    "grade_level": 8,
    "subject": "Science",
    "language": "en",
    "prompt_type": "quiz",
    "num_questions": 5,
    "temperature": 0.7,
    "use_reranking": True
}

print("Sending request to RAG API...")
print(f"URL: {url}")
print(f"Data: {json.dumps(data, indent=2)}")

try:
    response = requests.post(url, json=data, timeout=30)
    print(f"\nStatus: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"\nError: {e}")
