# LUCID Full System Architecture

LUCID (Language Understanding and Contextual Intelligence Decoder) is designed as a loosely-coupled monolithic system. Rather than passing user queries straight to an LLM blindly, LUCID introduces a **Cognitive Pipeline** that actively parses, retrieves, curates, and fuses context before generation begins.

This document breaks down the full architectural workflow, from the moment the React Frontend issues a query to the exact sequence the FastAPI orchestrator executes.

---

## High-Level Workflow Overview

The core paradigm of LUCID is **Contextual Grounding**. 
When a user sends a query in LUCID mode, the backend processes it through a strict 4-stage pipeline (NLU → Retrieval → Fusion → Decoder) while continuously streaming Server-Sent Events (SSE) back to the Frontend.

1. **User Input:** The UI hooks intercept a user chat and POST it to the FastAPI backend as a streaming request.
2. **NLU Layer:** Linguistic heuristics parse the query for its overarching *Intent*, and determine whether it needs Memory (LTM/STM) or Knowledge (RAG).
3. **Retrieval Layer:** The pipeline concurrently hits FAISS vector databases for both User Memory and the Local Knowledge Base.
4. **Context Fusion:** The orchestrator systematically compiles retrieved embeddings, chat history, and system rules into a single XML-tagged master prompt.
5. **Decoder Generation:** The finalized prompt is dispatched to Google Gemini, which executes the generation bounded by the strictly curated context window. 
6. **Memory Synchronization:** The orchestrator intercepts the prompt-response pair, pushes the dialogue into Short-Term Memory, and selectively summarizes any new user rules into Long-Term Memory FAISS vectors to ground the *next* conversational turn.


---

## Module Breakdown

### 1. Frontend Integration & Streaming
**Technologies:** React, Vite, TailwindCSS
- **Goal:** Provide a responsive, transparent glassmorphic UI that exposes the backend cognitive steps in real-time.
- **Output/Deliverables:** Live UI visualizations progressively streaming NLU intent, Memory summaries, and RAG retrieval node counts as they occur.

The frontend serves as the transparent window into the backend's "thought process." 
It uses a completely fluid, glassmorphic React design. Instead of standard REST calls, the frontend's `api.ts` listens via standard `fetch` using the `ReadableStream` API. 

As the backend processes the 4 stages, it emits partial telemetry updates (e.g., `{"type": "nlu", "data": ...}`). The specialized React hook (`useChat.ts`) accumulates these states and drives the right-hand **Cognitive Pipeline Panel**, creating a UI that accurately visualizes parsing, compiling, and RAG retrieval perfectly in sync with the backend.

### 2. NLU & Intent Router
**Location:** `app/modules/nlu/processor.py`
- **Goal:** Analyze grammatical structure and keyword composition to identify user intent using high-speed heuristics, bypassing the need for slow/heavy models (like BART) and providing sub-millisecond zero-shot classification via hardcoded semantic mapping.
- **Output/Deliverables:** A structured dictionary containing `{"intent": "<tag>", "requires_rag": boolean, "requires_memory": boolean, "keywords": [...]}`.

Before hitting any network API, LUCID evaluates the linguistic structure of the query.
- **Intent Tagging:** The processor uses heuristics to classify the request into a functional tag (e.g., *Greeting*, *System Command*, *Information Retrieval*, *Clarification*). 
- **Resource Routing:** It identifies keywords (like "what", "who", "remember", "my") to act as an implicit orchestrator switch, dynamically enabling or disabling the computationally expensive RAG and Memory pathways if they are strictly not required for the intent.

### 3. Dual-Tier Memory System (STM & LTM)
**Location:** `app/modules/memory/`
- **Goal:** Eradicate context amnesia by dynamically segmenting fast-moving conversational context (STM) from core user directives and domains (LTM), permanently anchoring the LLM's identity.
- **Output/Deliverables:** Two specific text strings: an exact recent chat log (STM) and explicit behavioral rules or past facts dynamically queried from the vector database (LTM) based on Cosine Similarity.

LUCID breaks away from standard sliding-window LLM memory by utilizing a dual-stage cognitive architecture:
- **Short-Term Memory (STM):** An exact transient transcript. It acts as an in-memory dictionary preserving the literal text of the last ~5 user/LUCID conversational turns. Used specifically to maintain grammatical thread continuity (e.g., responding correctly when the user asks "What about the second one?").
- **Long-Term Memory (LTM):** A FAISS vector index. On every interaction, the orchestrator triggers a background sub-prompt to Gemini: strictly evaluating if the user issued a *Semantic Rule*, *User Preference*, or *Domain Setting*. If so, it is extracted as a concise string and embedded directly into FAISS. When a future turn triggers memory, the LTM retrieves vectors exceeding a `0.2` Inner Product similarity.

### 4. RAG Knowledge Retrieval
**Location:** `app/modules/rag/`
- **Goal:** Ground the LLM explicitly in factual, localized documentation to strictly prevent hallucination.
- **Output/Deliverables:** A combined markdown string of highly relevant text chunks extracted from internal PDFs/TXTs, along with the average mathematical relevance score and total nodes retrieved.

The Retrieval-Augmented Generation module grants local, persistent database capabilities.
- **Background Ingestion (`watchdog`):** A daemon runs continually on the `DOCUMENTS_PATH`. The moment a `.txt` or `.pdf` file is modified or dropped into the folder, the pipeline intercepts it.
- **Chunking & Embedding:** Files are read, mapped, and mathematically sliced (~800 characters, 150 char overlap). They are parsed through a local, on-machine `sentence-transformers` inference engine to produce dense vector representations.
- **Vector Storage (FAISS + Persistent Cache):** Instead of heavier solutions like ChromaDB, vectors are injected into a blazingly fast Facebook AI Similarity Search (`faiss`) C++ RAM index (`IndexFlatIP`). 
- **Persistency Matrix (`doc_cache.pkl`):** Because FAISS loses data on reboot, a local pickle index caches computed vectors alongside disk Modification Timestamps (`mtime`). On restart, the system cross-references the hard drive against the pickle file—rebuilding the FAISS RAM completely in ~0.5ms instead of heavily re-embedding massive PDFs.

### 5. Context Fusion Pipeline
**Location:** `app/orchestrator/context_builder.py`
- **Goal:** Serve as the deterministic prompt synthesis layer, systematically converting heterogeneous data feeds into a strict XML-wrapped monolithic template.
- **Output/Deliverables:** The finalized, fully compiled master prompt string securely bounding the context window for injection into Gemini.

Once all retrieval finishes, the orchestrator executes Fusion. 
This is an isolated module responsible solely for deterministic Prompt Engineering. It uses a structured XML-like template to assemble the system directive, injecting retrieved FAISS documents explicitly into a `<knowledge_base>` block, matching FAISS memory into `<memory_context>`, pushing transient turns into `<short_term>`, and sealing the user's current query at the very bottom.

### 6. Decoder / LLM Client
**Location:** `app/modules/decoder/llm_client.py`
- **Goal:** Ingest the tightly orchestrated context prompt and generate a fluent, grammatically accurate natural language response that strictly abides by LTM rules.
- **Output/Deliverables:** The final user-facing text response streamed back to the frontend, accompanied by the finalized execution telemetry payload.

The absolute final step is execution. 
- It wraps the official Google GenAI SDK to interface with Gemini. 
- **Resiliency & Quotas:** The client has implemented exponential backoff (`tenacity`) to gracefully handle minor network interruptions. Furthermore, the frontend acts as a localized tracking boundary, actively trapping `429 RESOURCE_EXHAUSTED` responses caused by Free Tier limits and rendering explicit "API Quota Limit" visuals to the user instead of breaking the entire app structure.

### 7. Memory Commit & State Synchronization
**Location:** `app/modules/memory/memory_manager.py`
- **Goal:** Conclude the workflow by continuously advancing the AI's episodic state and ensuring rules evolve dynamically in the background.
- **Output/Deliverables:** The successful persistence of the interaction turn into the STM dictionary stack, and the background injection of any newly extracted semantic rules directly into the LTM FAISS cache.

While the frontend receives the final text response from the Decoder layer, the Orchestrator Pipeline performs one final asynchronous step before truly halting. It intercepts the user's raw query alongside the Gemini-generated response and pipes them down into the `MemoryManager`. 
- The Manager instantly pushes this interaction string into the sliding-window Short-Term Memory array.
- Simultaneously, it executes an invisible background sub-prompt asking the LLM to extract any *Strict Rules* or *User Preferences* from the turn. If found, these facts are securely vectorized and injected into the LTM FAISS vector database. This entirely closes the pipeline loop—what ends here as an output memory fundamentally dictates the RAG & NLU parameters of the very *next* interaction.
