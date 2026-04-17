import os
import pickle
from typing import List, Dict
from app.core.config import settings

class ShortTermMemory:
    def __init__(self):
        self.memory_file = os.path.join(settings.MEMORY_PATH, "stm_store.pkl")
        self._memory: Dict[str, List[dict]] = {}
        
        if not os.path.exists(settings.MEMORY_PATH):
            os.makedirs(settings.MEMORY_PATH, exist_ok=True)
            
        self._load_memory()

    def _load_memory(self):
        if os.path.exists(self.memory_file):
            try:
                with open(self.memory_file, "rb") as f:
                    self._memory = pickle.load(f)
                print(f"[Memory] Loaded STM for {len(self._memory)} users.")
            except Exception as e:
                print(f"[Memory] Failed to load STM: {e}")
                self._memory = {}

    def _save_memory(self):
        try:
            with open(self.memory_file, "wb") as f:
                pickle.dump(self._memory, f)
        except Exception as e:
            print(f"[Memory] Failed to save STM: {e}")

    def get_context(self, user_id: str) -> str:
        history = self._memory.get(user_id, [])
        if not history:
            return "No recent context."
        
        context_lines = []
        # Take last 5 turns to maintain focus
        for turn in history[-5:]:
            context_lines.append(f"User: {turn['query']}")
            context_lines.append(f"LUCID: {turn['response']}")
        
        return "\n".join(context_lines)

    def add_interaction(self, user_id: str, query: str, response: str):
        if user_id not in self._memory:
            self._memory[user_id] = []
        
        self._memory[user_id].append({"query": query, "response": response})
        
        # Keep only last 20 turns in history to prevent context window bloat
        if len(self._memory[user_id]) > 20:
            self._memory[user_id] = self._memory[user_id][-20:]
            
        self._save_memory()

    def clear(self, user_id: str):
        if user_id in self._memory:
            self._memory[user_id] = []
            self._save_memory()
