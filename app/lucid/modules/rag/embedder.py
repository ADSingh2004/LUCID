import numpy as np
from sentence_transformers import SentenceTransformer
from app.core.config import settings

class TextEmbedder:
    def __init__(self):
        self.model = SentenceTransformer(settings.EMBEDDING_MODEL)

    def get_dimension(self) -> int:
        return self.model.get_sentence_embedding_dimension()

    def embed(self, text: str) -> np.ndarray:
        embedding = self.model.encode([text])[0]
        # Reshape for FAISS
        return np.array([embedding], dtype=np.float32)
