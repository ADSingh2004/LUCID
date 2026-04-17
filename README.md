# LUCID - Language Understanding and Contextual Intelligence Decoder

LUCID is a modular, research-focused conversational AI architecture designed to overcome the limitations of standard standalone Large Language Models (LLMs). By deeply integrating memory, Retrieval-Augmented Generation (RAG), and contextual orchestration, LUCID creates a stateful, grounded, and highly coherent conversational agent. The system directly evaluates the hypothesis that contextual intelligence significantly improves NLU (Natural Language Understanding) and overall user satisfaction by comparing it to a standard Baseline architecture.

## Architecture & Working

The LUCID backend is designed with a **clean architectural separation** between Baseline Mode and LUCID Mode, achieving a fair comparison with scientific validity.

**Baseline Mode Pipeline** (`app/baseline/`):
- Same LLM + Same Documents + No Cognitive Processing
- Uses a simple execution flow that directly requests Gemini given the documents and context. 
- Fast response, but relies entirely on underlying LLM behavior.

**LUCID Mode Pipeline** (`app/lucid/`):
- Full contextual intelligence with orchestration.
- Adaptive Depths (Light, Moderate, Deep).
- Incorporates Memory Management, RAG retrieval, NLU filtering, Planning, Validation, and Confidence Scoring.

### LUCID Mode Pipeline Layers
1. **NLU (Natural Language Understanding)**: Performs lightweight intent recognition, entity extraction, and query classification.
2. **Context Aggregator & RAG (Retrieval-Augmented Generation)**: Ingests unstructured documents and utilizes a FAISS-backed embedding vector store to dynamically retrieve factual information.
3. **Memory Management**: 
   - *Short-Term Memory*: Tracks the immediate conversational context.
   - *Long-Term Memory*: Retains long-standing user preferences and episodic profile parameters.
4. **Orchestrator**: Intelligently routes data, deciding whether a raw query suffices or if it requires full memory/RAG augmentation.
5. **Decoder**: The core language model (Google Gemini) that takes the orchestrated, context-rich prompt and generates the final natural language response or structured output.

## Advantages Over Standalone Baseline LLMs

Standard LLMs suffer from "amnesia" between turns and confidently hallucinate facts when queried outside their training data. LUCID provides:
* **Factual Grounding**: Replaces speculative hallucination with explicit RAG retrievals. 
* **Stateful Interaction**: Maintains conversational flow across multiple turns.
* **Personalization**: Adheres to user requests consistently.
* **Reasoning Validation**: Validates fact points explicitly (in Deep mode).

## Project Structure
```text
.
├── app/
│   ├── api/                 # FastAPI endpoints, dispatcher and schemas
│   ├── baseline/            # Baseline Mode pipelines (Simple prompt orchestration)
│   ├── lucid/               # LUCID Mode pipelines (Full cognitive layers)
│   ├── shared/              # Shared components (LLM clients, schemas, prompts)
│   ├── core/                # System configuration and ENV vars
│   ├── modules/             # Cognitive Modules (NLU, Decomposition, Validator, Memory, RAG)
│   ├── orchestrator/        # Context builder and pipeline routing
│   ├── services/            # API interaction layers
│   └── main.py              # FastAPI application setup
├── data/
│   ├── documents/           # Ingested knowledge base files
│   └── vector_store/        # Local FAISS embedding storage
├── frontend/                # Glassmorphic UI Dashboard with 3-Mode Support (Baseline, Advanced, LUCID)
├── requirements.txt
└── README.md
```

## Technology Stack

### Infrastructure & APIs
* **Backend**: Python (FastAPI), Uvicorn ASGI
* **Communication**: REST for querying, Server-Sent Events (SSE) for live component telemetry streaming.
* **Data Validation**: Pydantic

### Storage & Retrieval
* **Vector store**: FAISS (Facebook AI Similarity Search)
* **Embedding generation**: Hugging Face `sentence-transformers` (`all-MiniLM-L6-v2`)
* **File pipeline**: Python `watchdog` daemon

### Modeling & SDKs
* **LLMs**: Google Gemini API (`gemini-2.5-flash-lite` via `google-genai` SDK)
* **Frontend UI**: React 18, Vite, TailwindCSS, Radix UI, Framer Motion (`motion/react`)
* **Markdown Rendering**: React Markdown, `rehype-katex`, `remark-gfm`

## Setup
1. Create a virtual environment and install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Set your API keys and models in `.env`:
   ```env
   BASELINE_API_KEY=your_key_here
   LUCID_API_KEY=your_key_here
   BASELINE_MODEL=gemini-2.5-flash-lite
   LUCID_MODEL=gemini-2.5-flash-lite
   ```
3. Run the backend application:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
4. Run the frontend web application (in a separate terminal):
   ```bash
   cd frontend
   npm run dev
   ```

## API Testing

**Unified Endpoint:** `POST /api/query`

**Payload:**
```json
{
  "query": "What is AI?",
  "mode": "lucid",
  "user_id": "researcher_01"
}
```
Available modes: `"baseline"`, `"baseline_advanced"`, `"lucid"`.

## Fair Comparison Evaluation

The core thesis of this architecture allows direct scientific review between configurations using the same documents and Gemini LLM. 
LUCID systematically prevents hallucination and loss-of-context seen inside Baseline usage patterns.
