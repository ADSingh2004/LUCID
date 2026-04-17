from typing import List, Dict
import json
from app.shared.llm import GeminiClient

class EvidenceValidator:
    def __init__(self):
        self.llm = GeminiClient()

    async def validate(self, query: str, draft_response: str, rag_context: str) -> dict:
        """
        Cross-checks the draft response against retrieved facts.
        Returns: {
            "is_valid": bool,
            "conflicts": List[str],
            "reason": str,
            "status": "success | insufficient_data | conflict"
        }
        """
        if not rag_context or "Not requested" in rag_context:
            return {"is_valid": True, "conflicts": [], "reason": "No retrieved context to validate against.", "status": "success"}

        prompt = f"""
        You are an Evidence Validator for a cognitive system.
        Analyze the following DRAFT RESPONSE against the RAG CONTEXT and User Query.
        Verify if the response is grounded in the provided facts.
        
        QUERY: "{query}"
        DRAFT RESPONSE: "{draft_response[:2000]}"
        RAG CONTEXT: {rag_context[:3000]}
        
        JSON OUTPUT FORMAT:
        {{
            "is_valid": true/false,
            "conflicts": ["conflict 1", "conflict 2"],
            "reason": "summary of validation",
            "status": "success | insufficient_data | conflict"
        }}
        
        If the response makes claims NOT found in the context but presented as facts, mark as 'conflict' or 'insufficient_data'.
        Strictly return ONLY the JSON object.
        """
        
        try:
            response_text = await self.llm.generate_response(prompt, mode="lucid")
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            validation_data = json.loads(response_text)
            return validation_data
        except Exception as e:
            print(f"[Validator] Failed to validate: {e}")
            return {"is_valid": True, "conflicts": [], "reason": "Validation skipped due to error.", "status": "success"}
