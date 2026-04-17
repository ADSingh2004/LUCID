import json
from typing import List
from app.shared.llm import GeminiClient

class TaskDecomposer:
    def __init__(self):
        self.llm = GeminiClient()

    async def decompose(self, query: str, task_type: str) -> List[str]:
        """
        Decomposes a query into a list of logical sub-tasks.
        """
        if task_type in ["greeting"]:
            return ["Respond to greeting"]
            
        prompt = f"""
        You are a task decomposition module for an advanced cognitive engine.
        Break down the following user query into a sequence of small, actionable, and logical sub-tasks.
        
        QUERY: "{query}"
        TASK TYPE: "{task_type}"
        
        OUTPUT FORMAT: A JSON list of strings.
        Example: ["extract entities", "retrieve context for each entity", "compare conflicts", "synthesize final answer"]
        
        Strictly return ONLY the JSON list.
        """
        
        try:
            response_text = await self.llm.generate_response(prompt, mode="lucid")
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            sub_tasks = json.loads(response_text)
            if isinstance(sub_tasks, list):
                return sub_tasks
            return [query] # Fallback
        except Exception as e:
            print(f"[Decomposer] Failed to decompose task: {e}")
            return [f"Process {task_type}", "Synthesize response"]
