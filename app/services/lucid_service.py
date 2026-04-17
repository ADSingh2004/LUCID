import json
import os
import shutil
from typing import AsyncGenerator
from app.shared.schemas.chat_schemas import ChatRequest
from app.api.dispatcher import dispatch_chat_request
from app.core.config import settings


async def process_chat_request_stream(request: ChatRequest) -> AsyncGenerator[str, None]:
    """Dispatch request to appropriate mode and stream results."""
    async for event in dispatch_chat_request(request):
        yield event


def clear_user_memory(user_id: str):
    """Clear user memory in LUCID mode."""
    from app.lucid.service import clear_user_memory as lucid_clear_memory
    return lucid_clear_memory(user_id)


def get_document_list():
    """Returns a list of all files in the configured documents directory."""
    if not os.path.exists(settings.DOCUMENTS_PATH):
        return []
    
    files = []
    for filename in os.listdir(settings.DOCUMENTS_PATH):
        if filename.endswith(".pdf") or filename.endswith(".txt"):
            full_path = os.path.join(settings.DOCUMENTS_PATH, filename)
            files.append({
                "name": filename,
                "size": os.path.getsize(full_path),
                "modified": os.path.getmtime(full_path)
            })
    return sorted(files, key=lambda x: x["modified"], reverse=True)


async def handle_document_upload(filename: str, file_content: bytes):
    """Saves an uploaded document to the configured data path for automated ingestion."""
    if not os.path.exists(settings.DOCUMENTS_PATH):
        os.makedirs(settings.DOCUMENTS_PATH, exist_ok=True)
    
    save_path = os.path.join(settings.DOCUMENTS_PATH, filename)
    with open(save_path, "wb") as f:
        f.write(file_content)
    
    # Trigger knowledge base sync via LUCID pipeline
    from app.lucid.pipeline import LucidPipeline
    pipeline = LucidPipeline()
    pipeline.knowledge_base.sync_with_disk()
    
    return {
        "status": "success",
        "filename": filename,
        "path": save_path,
        "total_nodes": pipeline.knowledge_base.index.ntotal if hasattr(pipeline.knowledge_base, 'index') else 0
    }

