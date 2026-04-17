from app.lucid.modules.memory.short_term import ShortTermMemory
from app.lucid.modules.memory.long_term import LongTermMemory

class MemoryManager:
    def __init__(self, short_term: ShortTermMemory, long_term: LongTermMemory, llm_client=None):
        self.short_term = short_term
        self.long_term = long_term
        self.llm = llm_client

    def get_context(self, user_id: str, query: str) -> dict:
        stm_context = self.short_term.get_context(user_id)
        ltm_context = self.long_term.retrieve(user_id, query)
        return {
            "short_term": stm_context,
            "long_term": ltm_context
        }

    async def save_interaction(self, user_id: str, query: str, response: str):
        self.short_term.add_interaction(user_id, query, response)
        
        # Summarize for long term memory using LLM
        if self.llm:
            summary_prompt = f"""
            Extract ONLY STRICT RULES, DEFINITIVE USER PREFERENCES, or CORE DOMAIN CONTEXT from the user's latest turn.
            Do NOT extract conversational filler, standard Q&A facts, or transient questions.
            If the user gives an explicit rule (e.g. "always answer in 2 lines", "make 1st word capital"), extract it as a RULE.
            If the user gives a preference (e.g. "I prefer Python"), extract it as a PREFERENCE.
            If the user defines the overarching topic of the conversation, extract it as DOMAIN.
            
            If there are no explicit rules, preferences, or major domain shifts in this turn, respond with the exact word "SKIP".
            
            User said: '{query}'
            AI replied: '{response}'
            
            Format your response exactly as one of the following (or SKIP):
            RULE: <the rule>
            PREFERENCE: <the preference>
            DOMAIN: <the domain>
            """
            try:
                summary = await self.llm.generate_response(summary_prompt, mode="lucid")
                summary = summary.strip()
                if "SKIP" not in summary.upper() and summary:
                    self.long_term.add_memory(user_id, summary)
            except Exception as e:
                print(f"[MemoryManager] Failed to summarize LTM: {e}")
        else:
            self.long_term.add_memory(user_id, f"User engaged with topic related to: {query}")

    def clear_context(self, user_id: str):
        self.short_term.clear(user_id)
        self.long_term.clear(user_id)
