from typing import List, Dict
import json
from app.shared.llm import GeminiClient

class ReasoningPlanner:
    def __init__(self):
        self.llm = GeminiClient()

    async def plan(self, query: str, sub_tasks: List[str], rag_context: str, memory_context: str) -> dict:
        """
        Creates a structured reasoning plan before the final synthesis.
        """
        if not sub_tasks:
            return {"steps": ["Analyze query", "Generate response"]}

        prompt = f"""
        You are a reasoning module for a cognitive engine.
        Based on the User Query and its Sub-Tasks, formulate a detailed execution plan.
        Consider the retrieved Context if relevant.
        
        QUERY: "{query}"
        SUB-TASKS: {sub_tasks}
        RAG CONTEXT: {rag_context[:1000]}...
        MEMORY CONTEXT: {memory_context[:1000]}...
        
        OUTPUT FORMAT: JSON with "steps" and "rationale".
        Example: 
        {{
            "steps": ["Step 1: Parse entities.", "Step 2: Cross-reference findings."],
            "rationale": "Logical flow ensures accurate comparison."
        }}
        
        Strictly return ONLY the JSON object.
        """
        
        try:
            response_text = await self.llm.generate_response(prompt, mode="lucid")
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            plan_data = json.loads(response_text)
            return plan_data
        except Exception as e:
            print(f"[Planner] Failed to generate reasoning plan: {e}")
            return {"steps": sub_tasks, "rationale": "Fallback to sub-tasks."}
