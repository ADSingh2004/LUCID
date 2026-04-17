"""
Baseline Mode Prompt Builder
Constructs simple prompts that inject documents directly without any cognitive processing.
"""

from typing import List
from app.shared.prompts import BASELINE_PROMPT, BASELINE_ADVANCED_PROMPT


class BaselinePromptBuilder:
    """
    Simple prompt builder for baseline mode.
    Concatenates documents inline without retrieval, ranking, or reasoning.
    This simulates naive LLM usage with injected context.
    """

    def __init__(self):
        pass

    def build_documents_context(self, documents: List[str]) -> str:
        """
        Concatenate documents into a single text block.
        No chunking, no recency sorting, no retrieval ranking.
        """
        if not documents:
            return "[No documents provided]"
        
        context = ""
        for i, doc in enumerate(documents, 1):
            context += f"DOCUMENT {i}:\n{doc}\n\n"
        
        return context.strip()

    def build_prompt(self, query: str, documents: List[str], advanced: bool = False) -> str:
        """
        Build a simple baseline prompt.
        
        Args:
            query: User's question
            documents: List of document texts
            advanced: If True, uses prompt with thinking instructions
        
        Returns:
            Formatted prompt string
        """
        documents_context = self.build_documents_context(documents)
        
        template = BASELINE_ADVANCED_PROMPT if advanced else BASELINE_PROMPT
        
        return template.format(
            documents_context=documents_context,
            query=query
        )
