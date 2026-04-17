import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

class Settings:
    PROJECT_NAME: str = "LUCID"
    BASELINE_API_KEY: str = ""
    LUCID_API_KEY: str = ""
    # Valid Gemini model names
    BASELINE_MODEL: str = "gemini-2.0-flash"
    LUCID_MODEL: str = "gemini-1.5-pro"
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    VECTOR_STORE_PATH: str = os.path.join(BASE_DIR, "data", "vector_store")
    DOCUMENTS_PATH: str = os.path.join(BASE_DIR, "data", "documents")
    MEMORY_PATH: str = os.path.join(BASE_DIR, "data", "memory")
    LOGS_PATH: str = os.path.join(BASE_DIR, "logs")


settings = Settings()
settings.BASELINE_API_KEY = os.getenv("BASELINE_API_KEY", "")
settings.LUCID_API_KEY = os.getenv("LUCID_API_KEY", "")
settings.BASELINE_MODEL = os.getenv("BASELINE_MODEL", "gemini-2.0-flash")
settings.LUCID_MODEL = os.getenv("LUCID_MODEL", "gemini-1.5-pro")
