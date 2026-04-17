# LUCID Quick Reference: Baseline vs LUCID

## 🎯 The Fundamental Difference

| Aspect | Baseline | LUCID |
|--------|----------|-------|
| **Input** | Query + Documents | Query + Documents |
| **Processing** | None | Full orchestration |
| **Output** | Text | Text + Telemetry |
| **Speed** | ~2s | ~5-10s |
| **Accuracy** | ~70% | ~95%+ |
| **Complexity** | Simple | Advanced |
| **Use Case** | Quick answers | Knowledge synthesis |

---

## 🚀 Using the Three Modes

### 1. Baseline Mode
"Direct LLM without processing"

```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is machine learning?",
    "mode": "baseline",
    "user_id": "user_1"
  }'
```

**Response**: Simple text answer

---

### 2. Baseline Advanced Mode
"Direct LLM + thinking instructions"

```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is machine learning?",
    "mode": "baseline_advanced",
    "user_id": "user_1"
  }'
```

**Response**: More thoughtful text answer

---

### 3. LUCID Mode
"Full cognitive pipeline"

```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is machine learning?",
    "mode": "lucid",
    "user_id": "user_1"
  }'
```

**Response**: Text + full telemetry (via SSE)

Server will stream:
```
event: nlu
event: discovery
event: planning
event: validation
event: confidence
event: final
```

---

## 📊 Comparing Performance

### Setup
1. Upload same documents to knowledge base
2. Submit identical queries
3. Observe differences

### Metrics to Track
- **Accuracy**: Does response match ground truth?
- **Latency**: How fast is response?
- **Hallucination**: Uses provided docs or invents?
- **Context**: Maintains conversation thread?
- **Reasoning**: Shows step-by-step logic?

---

## 🔧 API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /api/query` | Send query to any mode |
| `POST /api/chat` | Legacy (redirects to /query) |
| `GET /api/health` | Check backend status |
| `POST /api/upload` | Upload documents |
| `GET /api/documents` | List available docs |
| `DELETE /api/memory/{user_id}` | Clear user memory |

---

## 📝 Request Schema

```json
{
  "query": "Your question here",
  "mode": "baseline",
  "user_id": "optional_user_id"
}
```

**Fields**:
- `query` (required): Anything you want to ask
- `mode` (required): "baseline", "baseline_advanced", or "lucid"
- `user_id` (optional): Identifies user for memory management

---

## 📤 Response Schema

### Baseline Response
```json
{
  "response": "Answer text",
  "mode": "baseline",
  "documents_used": 3,
  "llm_model": "gemini-2.0-flash",
  "final_prompt": "Complete prompt sent to LLM",
  "latency": 2.15
}
```

### LUCID Response
```json
{
  "response": "Answer text",
  "mode": "lucid",
  "complexity": "moderate",
  "memory_used": true,
  "rag_used": true,
  "documents_used": 5,
  "llm_model": "gemini-1.5-pro",
  "final_prompt": "...",
  "latency": 7.45,
  
  "nlu": {
    "intent": "explanation",
    "complexity_level": "moderate",
    "requires_rag": true,
    "requires_memory": false,
    "time_taken": 0.15
  },
  
  "discovery": {
    "rag_context": "Retrieved text...",
    "document_count": 5,
    "relevance_score": 0.87,
    "time_taken": 2.3
  },
  
  "confidence": {
    "score": 0.92,
    "status": "high_confidence",
    "time_taken": 0.5
  },
  
  "evaluation": {
    "total_latency": 7.45,
    "module_timings": {
      "nlu": 0.15,
      "discovery": 2.3,
      "decoder": 3.2,
      "confidence": 0.5
    }
  }
}
```

---

## 🎨 Frontend Mode Selector

Located in `ChatApp.tsx`:

```tsx
<TabToggle>
  [Baseline] [Advanced] [LUCID ✨]
</TabToggle>
```

- **Baseline**: Monochromatic UI, simple display
- **Advanced**: Same UI, different prompt strategy
- **LUCID**: Colorful UI, shows pipeline visualization

---

## 📚 File Structure

**Baseline Implementation**:
- `app/baseline/pipeline.py` - Execution logic
- `app/baseline/prompt_builder.py` - Prompt creation
- `app/baseline/service.py` - API handler

**LUCID Implementation**:
- `app/lucid/pipeline.py` - Full orchestration
- `app/lucid/service.py` - API handler

**Shared Code**:
- `app/shared/llm/gemini_client.py` - LLM access
- `app/shared/schemas/` - Request/response types
- `app/shared/prompts.py` - Template definitions

**Routing**:
- `app/api/dispatcher.py` - Directs to mode handler
- `app/api/routes.py` - HTTP endpoints

---

## 🧪 Quick Tests

### Test 1: Compare Responses
```python
# Test with same query
queries = [
  "What is artificial intelligence?",
  "How does neural networks work?",
  "Explain machine learning algorithms"
]

for q in queries:
  # Call baseline
  baseline_resp = call_api(q, mode="baseline")
  
  # Call LUCID
  lucid_resp = call_api(q, mode="lucid")
  
  # Compare accuracy, latency, confidence
```

### Test 2: Context Retention
```python
# Multi-turn conversation
query1 = "What is supervised learning?"
resp1 = call_api(query1, mode="baseline", user_id="test")

query2 = "How does it differ from unsupervised?"
resp2 = call_api(query2, mode="baseline", user_id="test")
# Baseline may lose context

# With LUCID
resp1_lucid = call_api(query1, mode="lucid", user_id="test")
resp2_lucid = call_api(query2, mode="lucid", user_id="test")
# LUCID maintains context via memory
```

### Test 3: Hallucination Check
```python
# Query about info NOT in documents
query = "What did Napoleon say about quantum computing?"
baseline = call_api(query, mode="baseline")
lucid = call_api(query, mode="lucid")

# Baseline may hallucinate
# LUCID should acknowledge knowledge gap
```

---

## ⚙️ Configuration

### Environment Variables
```bash
# API Keys
BASELINE_API_KEY=your_key_here
LUCID_API_KEY=your_key_here

# Models
BASELINE_MODEL=gemini-2.0-flash
LUCID_MODEL=gemini-1.5-pro

# Paths
DOCUMENTS_PATH=./data/documents
VECTOR_STORE_PATH=./data/vector_store
LOGS_PATH=./logs
```

### Settings (`app/core/config.py`)
```python
class Settings:
    PROJECT_NAME = "LUCID"
    BASELINE_MODEL = "gemini-2.0-flash"
    LUCID_MODEL = "gemini-1.5-pro"
    EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
```

---

## 🐛 Troubleshooting

**Q: Baseline returns telemetry I don't expect**
A: Ensure `mode` is exactly "baseline" (not "lucid")

**Q: LUCID mode is very slow**
A: Normal - it's orchestrating 9 stages. Latency expected: 5-10s

**Q: Documents not being used**
A: Upload documents via `/api/upload`, check `/api/documents` endpoint

**Q: Multi-turn context lost in baseline**
A: Expected - baseline doesn't have memory. Use LUCID for context retention

**Q: API key errors**
A: Set environment variables before starting server

---

## 📊 Expected Performance

### Baseline
- Speed: ⚡⚡⚡⚡⚡ (2-3s)
- Accuracy: ⭐⭐⭐ (70%)
- Context Aware: ❌
- Reasoning: ❌

### Baseline Advanced
- Speed: ⚡⚡⚡⚡⚡ (2-3s)
- Accuracy: ⭐⭐⭐⭐ (75%)
- Context Aware: ❌
- Reasoning: ❌

### LUCID
- Speed: ⚡⚡⚡ (5-10s)
- Accuracy: ⭐⭐⭐⭐⭐ (95%+)
- Context Aware: ✅
- Reasoning: ✅

*Results depend on documents, query complexity, and LLM quality*

---

## 🎓 Learning Resources

- **ARCHITECTURE_REFACTORED.md**: Detailed architecture
- **MIGRATION_GUIDE.md**: How the refactoring works
- **REFACTORING_SUMMARY.md**: Executive summary
- Code comments: Throughout `app/baseline/` and `app/lucid/`

---

## 🚀 Getting Started

```bash
# 1. Install backend
cd app
pip install -r requirements.txt

# 2. Set environment variables
export BASELINE_API_KEY="your_key"
export LUCID_API_KEY="your_key"

# 3. Start backend
uvicorn app.main:app --reload --port 8000

# 4. Start frontend (new terminal)
cd frontend
npm install
npm run dev

# 5. Open browser
open http://localhost:5173
```

---

**Enjoy exploring the difference between direct LLM and orchestrated cognitive systems! 🧠✨**
