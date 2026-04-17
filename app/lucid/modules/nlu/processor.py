from typing import Dict, List
import json
from app.shared.llm import GeminiClient

class NLUProcessor:
    def __init__(self):
        self.llm = GeminiClient()

    async def process(self, query: str) -> dict:
        """
        Classifies the query into a task type and complexity level.
        Returns: {
            "task_type": "greeting | simple_qa | research_task | decision_task | debugging_task",
            "complexity_level": "light | moderate | deep",
            "requires_rag": bool,
            "requires_memory": bool,
            "keywords": List[str],
            "intent": str
        }
        """
        query_lower = query.lower()
        
        # Fast-track for very simple greetings to save latency
        if len(query.split()) <= 2 and any(kw in query_lower for kw in ["hi", "hello", "hey", "greetings"]):
            return {
                "task_type": "greeting",
                "complexity_level": "light",
                "requires_rag": False,
                "requires_memory": False,
                "keywords": query.split(),
                "intent": "Greeting"
            }

        prompt = f"""
        Analyze the following user query and classify it precisely for a cognitive execution engine.
        
        QUERY: "{query}"
        
        TASK TYPES:
        - greeting: Casual conversation or simple greetings.
        - simple_qa: Straightforward questions.
        - research_task: Complex queries requiring data extraction or multi-source comparison.
        - decision_task: Queries asking for a recommendation or strategy.
        - debugging_task: Technical issues or code troubleshooting.
        
        COMPLEXITY LEVELS:
        - light: Conversational only.
        - moderate: Needs context (RAG/Memory).
        - deep: Needs multi-step planning and validation.
        
        IMPORTANT:
        - If the user refers to "that paper", "this file", "the document", or "what I uploaded", set "requires_rag" to true and "task_type" to "simple_qa" or "research_task" based on depth.
        - "requires_rag" should be true if the query depends on external knowledge or specific uploaded files.
        - KEYWORDS: Provide clean, properly space-separated, and correctly spelled keywords (e.g., "Attention Is All You Need" instead of "AttentionIsAllYouNeed"). Correct any obvious typos in the user's keywords.

        JSON OUTPUT FORMAT:
        {{
            "task_type": "...",
            "complexity_level": "...",
            "requires_rag": true/false,
            "requires_memory": true/false,
            "intent": "brief description",
            "keywords": ["key", "words"]
        }}
        
        Strictly return ONLY the JSON object.
        """
        
        try:
            response_text = await self.llm.generate_baseline_response(prompt)
            # Clean up response text in case of markdown blocks
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            data = json.loads(response_text)
            return data
        except Exception as e:
            # Fallback heuristic if LLM classification fails
            print(f"[NLU] LLM Classification failed: {e}")
            is_complex = any(kw in query_lower for kw in ["compare", "analyze", "research", "decide", "debug", "why", "how"])
            return {
                "task_type": "research_task" if is_complex else "simple_qa",
                "complexity_level": "deep" if is_complex else "moderate",
                "requires_rag": True,
                "requires_memory": True,
                "keywords": query.split(),
                "intent": "Heuristic Fallback"
            }
