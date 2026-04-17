import os
import glob
import faiss
import numpy as np
import threading
import pickle
from pypdf import PdfReader
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from app.core.config import settings
from app.lucid.modules.rag.embedder import TextEmbedder

class DocumentChangeHandler(FileSystemEventHandler):
    def __init__(self, callback):
        self.callback = callback

    def on_any_event(self, event):
        if event.is_directory:
            return
        if event.event_type in ['created', 'modified', 'deleted']:
            if event.src_path.endswith('.txt') or event.src_path.endswith('.pdf'):
                self.callback()

class KnowledgeBase:
    def __init__(self, embedder: TextEmbedder):
        self.embedder = embedder
        self.dimension = self.embedder.get_dimension()
        self.index = faiss.IndexFlatIP(self.dimension)
        self.documents = []  # List of text chunks
        self.doc_cache = {}  # filepath -> {"mtime": float, "chunks": List[str]}
        self.cache_file = os.path.join(settings.VECTOR_STORE_PATH, "doc_cache.pkl")
        self.index_file = os.path.join(settings.VECTOR_STORE_PATH, "faiss_index.bin")
        self.lock = threading.Lock()
        
        if not os.path.exists(settings.VECTOR_STORE_PATH):
            os.makedirs(settings.VECTOR_STORE_PATH, exist_ok=True)
            
        self._load_cache()
        self.sync_with_disk()
        self._start_watcher()

    def _load_cache(self):
        if os.path.exists(self.cache_file):
            try:
                with open(self.cache_file, "rb") as f:
                    self.doc_cache = pickle.load(f)
                if os.path.exists(self.index_file):
                    self.index = faiss.read_index(self.index_file)
                    # Rebuild documents list from cache order
                    self.documents = []
                    for path in sorted(self.doc_cache.keys()):
                        self.documents.extend(self.doc_cache[path]["chunks"])
                print(f"[RAG] Loaded document cache with {len(self.doc_cache)} entries and {self.index.ntotal} vectors.")
            except Exception as e:
                print(f"[RAG] Failed to load cache: {e}")
                self.doc_cache = {}
                self.index = faiss.IndexFlatIP(self.dimension)

    def _save_cache(self):
        try:
            with open(self.cache_file, "wb") as f:
                pickle.dump(self.doc_cache, f)
            faiss.write_index(self.index, self.index_file)
        except Exception as e:
            print(f"[RAG] Failed to save cache: {e}")

    def _start_watcher(self):
        doc_dir = settings.DOCUMENTS_PATH
        if not os.path.exists(doc_dir):
            os.makedirs(doc_dir, exist_ok=True)
            
        self.observer = Observer()
        handler = DocumentChangeHandler(self.sync_with_disk)
        self.observer.schedule(handler, doc_dir, recursive=False)
        self.observer.daemon = True
        self.observer.start()
        print(f"[RAG] Live Hot-Reloading background watcher active on {doc_dir}")

    def sync_with_disk(self):
        """
        Scans the documents directory and updates the vector index.
        Rebuilds index if files are changed or deleted to maintain consistency.
        """
        doc_dir = settings.DOCUMENTS_PATH
        if not os.path.exists(doc_dir):
            os.makedirs(doc_dir, exist_ok=True)
            return

        current_files = {}
        for ext in ["*.txt", "*.pdf"]:
            for filepath in glob.glob(os.path.join(doc_dir, ext)):
                current_files[filepath] = os.path.getmtime(filepath)

        changed = False
        # Check for deletions
        for path in list(self.doc_cache.keys()):
            if path not in current_files:
                del self.doc_cache[path]
                changed = True

        # Check for new or modified
        for filepath, mtime in current_files.items():
            if filepath not in self.doc_cache or self.doc_cache[filepath]["mtime"] < mtime:
                print(f"[RAG] Indexing {os.path.basename(filepath)}...")
                text = self._read_file(filepath)
                if text:
                    chunks = self._chunk_text(text)
                    self.doc_cache[filepath] = {"mtime": mtime, "chunks": chunks}
                    changed = True

        if changed:
            self._rebuild_index()
            self._save_cache()

    def _rebuild_index(self):
        with self.lock:
            self.index = faiss.IndexFlatIP(self.dimension)
            self.documents = []
            all_chunks = []
            
            # Sort keys to ensure deterministic order
            for path in sorted(self.doc_cache.keys()):
                chunks = self.doc_cache[path]["chunks"]
                self.documents.extend(chunks)
                all_chunks.extend(chunks)
            
            if all_chunks:
                embeddings = self.embedder.embed_batch(all_chunks)
                faiss.normalize_L2(embeddings)
                self.index.add(embeddings)
                print(f"[RAG] Index rebuilt: {self.index.ntotal} chunks from {len(self.doc_cache)} files.")

    def _read_file(self, filepath):
        try:
            if filepath.endswith(".pdf"):
                return self._read_pdf(filepath)
            else:
                return self._read_txt(filepath)
        except Exception as e:
            print(f"[RAG] Error reading {filepath}: {e}")
            return ""

    def _read_pdf(self, filepath):
        reader = PdfReader(filepath)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text

    def _read_txt(self, filepath):
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    def _chunk_text(self, text, chunk_size=800, overlap=150):
        words = text.split()
        chunks = []
        for i in range(0, len(words), chunk_size - overlap):
            chunk = " ".join(words[i:i + chunk_size])
            if chunk:
                chunks.append(chunk)
        return chunks
