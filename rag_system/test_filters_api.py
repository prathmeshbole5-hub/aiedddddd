import requests
import json

url = "http://127.0.0.1:8001/rag/query"

# Test WITHOUT filters (no grade/subject)
data1 = {
    "query": "Generate 5 quiz questions about photosynthesis",
    "language": "en",
    "prompt_type": "quiz",
    "num_questions": 5,
    "temperature": 0.7,
    "use_reranking": True
}

print("=== TEST 1: No filters (no grade_level, no subject) ===")
response = requests.post(url, json=data1, timeout=30)
result = response.json()
print(f"Full response: {json.dumps(result, indent=2)}")
print(f"Retrieved: {result.get('metadata', {}).get('retrieved_count', 0)} documents")
print(f"Confidence: {result.get('confidence', 0):.2%}")

# Test WITH filters
data2 = {
    "query": "Generate 5 quiz questions about photosynthesis for Class 8 Science",
    "grade_level": 8,
    "subject": "Science",
    "language": "en",
    "prompt_type": "quiz",
    "num_questions": 5,
    "temperature": 0.7,
    "use_reranking": True
}

print("\n=== TEST 2: WITH filters (grade=8, subject=Science) ===")
response = requests.post(url, json=data2, timeout=30)
result = response.json()
print(f"Retrieved: {result['metadata'].get('retrieved_count', 0)} documents")
print(f"Confidence: {result['confidence']:.2%}")

# Test simpler query WITH filters
data3 = {
    "query": "photosynthesis",
    "grade_level": 8,
    "subject": "Science",
    "language": "en",
    "prompt_type": "quiz",
    "temperature": 0.7,
    "use_reranking": True
}

print("\n=== TEST 3: Simple query WITH filters ===")
response = requests.post(url, json=data3, timeout=30)
result = response.json()
print(f"Retrieved: {result['metadata'].get('retrieved_count', 0)} documents")
print(f"Confidence: {result['confidence']:.2%}")
if result.get('sources'):
    print(f"Top source: {result['sources'][0].get('metadata', {})}")
