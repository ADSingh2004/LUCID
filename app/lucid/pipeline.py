"""
LUCID Mode Pipeline
Full orchestration pipeline with NLU, Memory, RAG, Reasoning, Validation, and Confidence.
"""

import time
import asyncio
import json
from typing import Dict, Any, AsyncGenerator
from app.lucid.modules.nlu.processor import NLUProcessor
from app.lucid.modules.decomposition.decomposer import TaskDecomposer
from app.lucid.modules.reasoning.planner import ReasoningPlanner
from app.lucid.modules.validator.evidence_validator import EvidenceValidator
from app.lucid.modules.evaluation.confidence import ConfidenceEngine
from app.services.evaluation_logger import EvaluationLogger
from app.lucid.modules.rag.embedder import TextEmbedder
from app.lucid.modules.rag.knowledge_base import KnowledgeBase
from app.lucid.modules.rag.retriever import RAGRetriever
from app.lucid.modules.memory.short_term import ShortTermMemory
from app.lucid.modules.memory.long_term import LongTermMemory
from app.lucid.modules.memory.memory_manager import MemoryManager
from app.lucid.orchestrator.router import OrchestratorRouter
from app.lucid.orchestrator.context_builder import ContextBuilder
from app.shared.llm import GeminiClient
from app.core.config import settings


class LucidPipeline:
    """
    LUCID execution pipeline.
    
    Implements the full cognitive workflow:
    NLU → Decomposition → Discovery (RAG + Memory) → Planning → 
    LLM → Validation → Confidence → Evaluation
    """

    def __init__(self):
        # Core LLM (shared)
        self.llm = GeminiClient()
        
        # NLU and Routing
        self.nlu = NLUProcessor()
        self.router = OrchestratorRouter(self.nlu)
        
        # RAG Components
        self.embedder = TextEmbedder()
        self.knowledge_base = KnowledgeBase(self.embedder)
        self.retriever = RAGRetriever(self.knowledge_base, self.embedder)
        
        # Memory Components
        self.short_term = ShortTermMemory()
        self.long_term = LongTermMemory(self.embedder)
        self.memory_manager = MemoryManager(self.short_term, self.long_term, self.llm)
        
        # Context Building
        self.context_builder = ContextBuilder()
        
        # Cognitive Modules (Deep Mode Only)
        self.decomposer = TaskDecomposer()
        self.planner = ReasoningPlanner()
        self.validator = EvidenceValidator()
        self.confidence_engine = ConfidenceEngine()
        self.eval_logger = EvaluationLogger()

    async def run_stream(
        self, 
        query: str, 
        user_id: str = "default",
        documents_context: str = ""
    ) -> AsyncGenerator[dict, None]:
        """
        Execute LUCID pipeline and stream telemetry events.
        
        Args:
            query: User's question
            user_id: User identifier
            documents_context: Pre-loaded document context (for fairness with baseline)
        
        Yields:
            Event dictionaries with type and data
        """
        start_total = time.time()
        module_timings = {}

        # 1. NLU / Intent Classification
        nlu_start = time.time()
        nlu_data = await self.nlu.process(query)
        nlu_time = time.time() - nlu_start
        module_timings["nlu"] = nlu_time

        complexity = nlu_data.get("complexity_level", "moderate")
        task_type = nlu_data.get("task_type", "simple_qa")

        yield {
            "type": "nlu",
            "data": {**nlu_data, "time_taken": nlu_time}
        }

        # 2. Task Decomposition (Deep Mode Only)
        sub_tasks = []
        if complexity == "deep":
            deco_start = time.time()
            sub_tasks = await self.decomposer.decompose(query, task_type)
            deco_time = time.time() - deco_start
            module_timings["decomposition"] = deco_time
            yield {
                "type": "decomposition",
                "data": {"sub_tasks": sub_tasks, "time_taken": deco_time}
            }

        # 3. Discovery: Parallel RAG + Memory Retrieval
        disc_start = time.time()
        rag_task = self._run_rag(query) if nlu_data["requires_rag"] else self._mock_rag()
        mem_task = self._run_memory(user_id, query) if nlu_data["requires_memory"] else self._mock_memory()

        rag_result, mem_result = await asyncio.gather(rag_task, mem_task)
        disc_time = time.time() - disc_start
        module_timings["discovery"] = disc_time

        yield {
            "type": "discovery",
            "data": {
                "rag_context": rag_result["text"],
                "memory_context": f"STM: {mem_result['short_term']} | LTM: {mem_result['long_term']}",
                "document_count": rag_result["doc_count"],
                "relevance_score": rag_result["score"],
                "time_taken": disc_time
            }
        }

        # 4. Reasoning & Planning (Deep Mode Only)
        planning_data = {
            "steps": [],
            "rationale": "Direct execution",
            "time_taken": 0.0
        }
        if complexity == "deep":
            plan_start = time.time()
            planning_data = await self.planner.plan(
                query,
                sub_tasks,
                rag_result["text"],
                f"STM: {mem_result['short_term']}"
            )
            plan_time = time.time() - plan_start
            module_timings["planning"] = plan_time
            planning_data["time_taken"] = plan_time
            yield {"type": "planning", "data": planning_data}

        # 5. Prompt Synthesis & LLM Generation
        dec_start = time.time()
        prompt = self.context_builder.build_lucid_prompt(
            query=query,
            stm_context=mem_result["short_term"],
            ltm_context=mem_result["long_term"],
            rag_context=rag_result["text"]
        )

        # Deep mode: request structured JSON
        if complexity == "deep":
            prompt += "\n\nCRITICAL: You are in DEEP REASONING mode. Output your response as a valid JSON object with these keys: summary, key_points (list), conflicts (list), reasoning_trace (list), sources (list)."

        yield {"type": "fusion", "data": {"final_prompt": prompt}}

        response = await self.llm.generate_lucid_response(prompt)
        dec_time = time.time() - dec_start
        module_timings["decoder"] = dec_time

        # 6. Evidence Validation (Deep Mode Only)
        validation_data = {
            "is_valid": True,
            "conflicts": [],
            "reason": "Validation bypassed",
            "status": "success",
            "time_taken": 0.0
        }
        if complexity == "deep":
            val_start = time.time()
            validation_data = await self.validator.validate(
                query,
                response,
                rag_result["text"]
            )
            val_time = time.time() - val_start
            module_timings["validation"] = val_time
            validation_data["time_taken"] = val_time
            yield {"type": "validation", "data": validation_data}

        # 7. Confidence Scoring & Self-Reflection
        conf_start = time.time()
        confidence_data = await self.confidence_engine.compute_score(
            query,
            response,
            rag_result["score"],
            0.9 if complexity != "deep" else 0.7
        )
        conf_time = time.time() - conf_start
        module_timings["confidence"] = conf_time
        yield {
            "type": "confidence",
            "data": {**confidence_data, "time_taken": conf_time}
        }

        # 8. Memory Synchronization
        await self.memory_manager.save_interaction(user_id, query, response)

        # 9. Evaluation Logging
        total_latency = time.time() - start_total
        self.eval_logger.log_task({
            "query": query,
            "task_type": task_type,
            "complexity": complexity,
            "total_latency": total_latency,
            "module_timings": module_timings,
            "confidence_score": confidence_data["score"],
            "status": validation_data["status"]
        })

        # 10. Parse Structured Data (Deep Mode)
        structured_data = None
        if complexity == "deep":
            try:
                json_str = response
                if "```json" in json_str:
                    json_str = json_str.split("```json")[1].split("```")[0].strip()
                elif "```" in json_str:
                    json_str = json_str.split("```")[1].split("```")[0].strip()

                raw_json = json.loads(json_str)
                structured_data = {
                    "summary": raw_json.get("summary", ""),
                    "key_points": raw_json.get("key_points", []),
                    "conflicts": raw_json.get("conflicts", []),
                    "reasoning_trace": planning_data["steps"],
                    "confidence_score": confidence_data["score"],
                    "sources": raw_json.get("sources", [])
                }
            except:
                structured_data = {
                    "summary": response,
                    "key_points": [],
                    "conflicts": [],
                    "reasoning_trace": [],
                    "sources": [],
                    "confidence_score": confidence_data["score"]
                }

        # Final Response
        yield {
            "type": "final",
            "data": {
                "response": response,
                "structured_data": structured_data,
                "mode": "lucid",
                "complexity": complexity,
                "memory_used": nlu_data["requires_memory"],
                "rag_used": nlu_data["requires_rag"],
                "final_prompt": prompt,
                "documents_used": rag_result["doc_count"],
                "llm_model": settings.LUCID_MODEL,
                "nlu": {**nlu_data, "time_taken": nlu_time},
                "decomposition": {
                    "sub_tasks": sub_tasks,
                    "time_taken": module_timings.get("decomposition", 0.0)
                } if complexity == "deep" else None,
                "discovery": {
                    "rag_context": rag_result["text"],
                    "memory_context": f"STM: {mem_result['short_term']} | LTM: {mem_result['long_term']}",
                    "document_count": rag_result["doc_count"],
                    "relevance_score": rag_result["score"],
                    "time_taken": disc_time
                },
                "planning": planning_data if complexity == "deep" else None,
                "validation": validation_data if complexity == "deep" else None,
                "confidence": {**confidence_data, "time_taken": conf_time},
                "decoder": {
                    "model_name": settings.LUCID_MODEL,
                    "mode": "lucid",
                    "time_taken": dec_time
                },
                "evaluation": {
                    "total_latency": total_latency,
                    "module_timings": module_timings
                },
                "latency": total_latency
            }
        }

    async def _run_rag(self, query: str) -> dict:
        """Retrieve augmented context from knowledge base."""
        try:
            rag_result = self.retriever.retrieve(query)
            rag_context = rag_result["text"]
            rag_doc_count = 0
            if rag_context and "No " not in rag_context:
                rag_doc_count = len(rag_context.split("\n---\n"))
            return {
                "text": rag_context,
                "doc_count": rag_doc_count,
                "score": rag_result["score"]
            }
        except Exception as e:
            print(f"[LUCID] RAG Failure: {e}")
            return {
                "text": "RAG failed. Falling back to general knowledge.",
                "doc_count": 0,
                "score": 0.1
            }

    async def _run_memory(self, user_id: str, query: str) -> dict:
        """Retrieve user memory context."""
        try:
            return self.memory_manager.get_context(user_id, query)
        except Exception as e:
            print(f"[LUCID] Memory Failure: {e}")
            return {
                "short_term": "Memory failed.",
                "long_term": "Memory failed."
            }

    async def _mock_rag(self) -> dict:
        """Return empty RAG result when not needed."""
        return {"text": "Not requested.", "doc_count": 0, "score": 0.0}

    async def _mock_memory(self) -> dict:
        """Return empty memory result when not needed."""
        return {"short_term": "Not requested.", "long_term": "Not requested."}

    async def process_query(
        self,
        query: str,
        user_id: str = "default"
    ) -> dict:
        """
        Process a query and return final response (non-streaming).
        """
        final_event = None
        async for event in self.run_stream(query, user_id):
            if event["type"] == "final":
                final_event = event["data"]

        if not final_event:
            raise Exception("Failed to get response from LUCID pipeline")

        return final_event
