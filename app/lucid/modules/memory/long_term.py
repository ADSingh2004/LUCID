import os
import faiss
import numpy as np
import pickle
from typing import List, Dict
from app.core.config import settings
from app.lucid.modules.rag.embedder import TextEmbedder

class LongTermMemory:
    def __init__(self, embedder: TextEmbedder):
        self.embedder = embedder
        self.dimension = self.embedder.get_dimension()
        self.memory_dir = os.path.join(settings.MEMORY_PATH, "ltm")
        self.user_indices: Dict[str, faiss.IndexFlatIP] = {}
        self.user_texts: Dict[str, List[str]] = {}
        
        if not os.path.exists(self.memory_dir):
            os.makedirs(self.memory_dir, exist_ok=True)
            
        self._load_all_memories()

    def _get_user_paths(self, user_id: str):
        index_path = os.path.join(self.memory_dir, f"{user_id}.index")
        texts_path = os.path.join(self.memory_dir, f"{user_id}_texts.pkl")
        return index_path, texts_path

    def _load_all_memories(self):
        """Discovers all user memory files in the LTM directory and loads them."""
        for filename in os.listdir(self.memory_dir):
            if filename.endswith("_texts.pkl"):
                user_id = filename.replace("_texts.pkl", "")
                self._load_user_memory(user_id)

    def _load_user_memory(self, user_id: str):
        index_path, texts_path = self._get_user_paths(user_id)
        if os.path.exists(index_path) and os.path.exists(texts_path):
            try:
                self.user_indices[user_id] = faiss.read_index(index_path)
                with open(texts_path, "rb") as f:
                    self.user_texts[user_id] = pickle.load(f)
                print(f"[LTM] Loaded memory for user: {user_id} ({len(self.user_texts[user_id])} items)")
            except Exception as e:
                print(f"[LTM] Failed to load memory for {user_id}: {e}")

    def _save_user_memory(self, user_id: str):
        index_path, texts_path = self._get_user_paths(user_id)
        try:
            faiss.write_index(self.user_indices[user_id], index_path)
            with open(texts_path, "wb") as f:
                pickle.dump(self.user_texts[user_id], f)
        except Exception as e:
            print(f"[LTM] Failed to save memory for {user_id}: {e}")

    def _get_user_index(self, user_id: str):
        if user_id not in self.user_indices:
            self.user_indices[user_id] = faiss.IndexFlatIP(self.dimension)
            self.user_texts[user_id] = []
        return self.user_indices[user_id], self.user_texts[user_id]

    def clear(self, user_id: str):
        if user_id in self.user_indices:
            self.user_indices[user_id] = faiss.IndexFlatIP(self.dimension)
            self.user_texts[user_id] = []
            index_path, texts_path = self._get_user_paths(user_id)
            if os.path.exists(index_path): os.remove(index_path)
            if os.path.exists(texts_path): os.remove(texts_path)

    def add_memory(self, user_id: str, text: str):
        index, texts = self._get_user_index(user_id)
        embedding = self.embedder.embed(text)
        faiss.normalize_L2(embedding)
        index.add(embedding)
        texts.append(text)
        self._save_user_memory(user_id)

    def retrieve(self, user_id: str, query: str, top_k: int = 3) -> str:
        if user_id not in self.user_indices or self.user_indices[user_id].ntotal == 0:
            return "No long-term memory found."
        
        index, texts = self._get_user_index(user_id)
        query_emb = self.embedder.embed(query)
        faiss.normalize_L2(query_emb)
        
        distances, indices = index.search(query_emb, min(top_k, index.ntotal))
        
        retrieved = []
        for i, idx in enumerate(indices[0]):
            # Threshold for relevance in LTM
            if idx != -1 and distances[0][i] > 0.4:
                retrieved.append(texts[idx])
                
        return "\n".join(retrieved) if retrieved else "No relevant long-term memory found."
