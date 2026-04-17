from typing import Dict
import json
from app.shared.llm import GeminiClient

class ConfidenceEngine:
    def __init__(self):
        self.llm = GeminiClient()

    async def compute_score(self, query: str, response: str, rag_score: float, context_match: float) -> dict:
        """
        Computes a final confidence score (0.0 to 1.0).
        Logic: (retrieval_score + context_match_score + llm_self_score) / 3
        """
        llm_self_score = await self._get_self_reflection(query, response)
        
        final_score = (rag_score + context_match + llm_self_score) / 3.0
        
        return {
            "score": round(final_score, 2),
            "retrieval_score": rag_score,
            "context_match": context_match,
            "llm_self_score": llm_self_score,
            "status": "high" if final_score > 0.8 else "medium" if final_score > 0.5 else "low"
        }

    async def _get_self_reflection(self, query: str, response: str) -> float:
        """
        Asks the LLM to self-evaluate its own response grounding.
        Used for research-grade self-correction.
        """
        prompt = f"""
        You are an AI evaluator.
        Self-reflect and evaluate the following response to the given query.
        Rate your confidence in the output's accuracy and grounding on a scale from 0.0 to 1.0.
        
        QUERY: "{query}"
        RESPONSE: "{response[:2000]}"
        
        OUTPUT FORMAT: JSON with "score" and "justification".
        Strictly return ONLY the JSON object.
        """
        
        try:
            res_text = await self.llm.generate_response(prompt, mode="lucid")
            if "```json" in res_text:
                res_text = res_text.split("```json")[1].split("```")[0].strip()
            elif "```" in res_text:
                res_text = res_text.split("```")[1].split("```")[0].strip()
                
            data = json.loads(res_text)
            return float(data.get("score", 0.5))
        except Exception as e:
            print(f"[Confidence] Self-reflection error: {e}")
            return 0.5
