from app.core.constants import BASELINE_PROMPT, LUCID_PROMPT

class ContextBuilder:
    def build_baseline_prompt(self, query: str) -> str:
        return BASELINE_PROMPT.format(query=query)

    def build_lucid_prompt(self, query: str, stm_context: str, ltm_context: str, rag_context: str) -> str:
        return LUCID_PROMPT.format(
            short_term_memory=stm_context,
            long_term_memory=ltm_context,
            rag_context=rag_context,
            query=query
        )
