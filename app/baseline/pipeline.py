"""
Baseline Mode Pipeline
Simple, isolated pipeline: Query + Documents → Prompt → LLM → Response
NO memory, NO RAG retrieval, NO reasoning, NO validation
"""

import time
import json
from typing import List, AsyncGenerator
from app.baseline.prompt_builder import BaselinePromptBuilder
from app.shared.llm import GeminiClient
from app.core.config import settings


class BaselinePipeline:
    """
    Baseline execution pipeline.
    
    Demonstrates the baseline approach: same LLM, same documents, no cognitive processing.
    Used as a fair comparison point to show LUCID's architectural advantages.
    """

    def __init__(self):
        self.prompt_builder = BaselinePromptBuilder()
        self.llm = GeminiClient()

    async def run_stream(
        self, 
        query: str, 
        documents: List[str], 
        user_id: str = "default",
        advanced: bool = False
    ) -> AsyncGenerator[dict, None]:
        """
        Execute baseline pipeline and stream results.
        
        Args:
            query: User's question
            documents: List of document texts to include
            user_id: User identifier
            advanced: If True, adds "think step by step" instructions
        
        Yields:
            Event dictionaries with type and data
        """
        start_time = time.time()
        
        # Step 1: Build simple prompt (no orchestration, no reasoning)
        prompt_start = time.time()
        prompt = self.prompt_builder.build_prompt(query, documents, advanced=advanced)
        prompt_time = time.time() - prompt_start
        
        yield {
            "type": "prompt_built",
            "data": {
                "final_prompt": prompt,
                "document_count": len(documents),
                "time_taken": prompt_time
            }
        }

        # Step 2: Send to Gemini (baseline model)
        llm_start = time.time()
        response = await self.llm.generate_baseline_response(prompt)
        llm_time = time.time() - llm_start

        # Step 3: Return final response
        total_time = time.time() - start_time

        yield {
            "type": "final",
            "data": {
                "response": response,
                "mode": "baseline_advanced" if advanced else "baseline",
                "documents_used": len(documents),
                "llm_model": settings.BASELINE_MODEL,
                "final_prompt": prompt,
                "latency": total_time,
                "telemetry": {
                    "prompt_building_time": prompt_time,
                    "llm_generation_time": llm_time,
                    "total_time": total_time,
                    "memory_used": False,
                    "rag_used": False,
                    "reasoning_used": False,
                    "validation_used": False
                }
            }
        }

    async def process_query(
        self, 
        query: str, 
        documents: List[str],
        user_id: str = "default",
        advanced: bool = False
    ) -> dict:
        """
        Process a query and return the final response (non-streaming).
        
        Args:
            query: User's question
            documents: List of document texts
            user_id: User identifier
            advanced: If True, uses advanced baseline variant
        
        Returns:
            Final response dictionary
        """
        final_event = None
        async for event in self.run_stream(query, documents, user_id, advanced):
            if event["type"] == "final":
                final_event = event["data"]

        if not final_event:
            raise Exception("Failed to get response from baseline pipeline")

        return final_event
