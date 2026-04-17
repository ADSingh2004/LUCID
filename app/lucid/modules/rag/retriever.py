import faiss
from app.lucid.modules.rag.knowledge_base import KnowledgeBase
from app.lucid.modules.rag.embedder import TextEmbedder

class RAGRetriever:
    def __init__(self, knowledge_base: KnowledgeBase, embedder: TextEmbedder):
        self.kb = knowledge_base
        self.embedder = embedder

    def retrieve(self, query: str, top_k: int = 3) -> dict:
        with self.kb.lock:
            if self.kb.index.ntotal == 0:
                return {"text": "No documents available in Knowledge Base.", "score": 0.0}

            query_emb = self.embedder.embed(query)
            faiss.normalize_L2(query_emb)
            
            distances, indices = self.kb.index.search(query_emb, min(top_k, self.kb.index.ntotal))
            
            retrieved = []
            scores = []
            for i, idx in enumerate(indices[0]):
                if idx != -1: 
                    retrieved.append(self.kb.documents[idx])
                    scores.append(float(distances[0][i]))
                    
        text = "\n---\n".join(retrieved) if retrieved else "No relevant documents found."
        avg_score = sum(scores) / len(scores) if scores else 0.0
        
        return {"text": text, "score": avg_score}
