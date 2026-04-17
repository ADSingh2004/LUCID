"""
Baseline Mode Service
API handler for baseline pipeline - manages document loading and request processing.
"""

import os
from typing import List, AsyncGenerator
from app.baseline.pipeline import BaselinePipeline
from app.shared.schemas.chat_schemas import ChatRequest, BaselineResponse
from app.core.config import settings
import json


pipeline = BaselinePipeline()


def load_documents(document_ids: List[str] = None) -> List[str]:
    """
    Load documents from the configured documents path.
    
    Args:
        document_ids: Optional list of specific document filenames to load.
                     If None, loads all available documents.
    
    Returns:
        List of document text contents
    """
    documents = []
    
    if not os.path.exists(settings.DOCUMENTS_PATH):
        return documents
    
    # Get list of files to load
    available_files = [f for f in os.listdir(settings.DOCUMENTS_PATH) 
                      if f.endswith((".txt", ".pdf"))]
    
    if document_ids:
        files_to_load = [f for f in available_files if f in document_ids]
    else:
        files_to_load = available_files
    
    # Load document contents
    for filename in files_to_load:
        filepath = os.path.join(settings.DOCUMENTS_PATH, filename)
        if filename.endswith(".txt"):
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
                documents.append(content)
        elif filename.endswith(".pdf"):
            # For PDFs, we would use pypdf or similar
            # For now, just log that we would extract text
            try:
                from pypdf import PdfReader
                reader = PdfReader(filepath)
                text = ""
                for page in reader.pages:
                    text += page.extract_text()
                if text:
                    documents.append(text)
            except Exception as e:
                print(f"Error reading PDF {filename}: {e}")
    
    return documents


async def process_baseline_request(request: ChatRequest) -> AsyncGenerator[str, None]:
    """
    Process a baseline mode request and stream results.
    
    Args:
        request: ChatRequest with query, mode, and optional document_ids
    
    Yields:
        Server-Sent Event formatted JSON strings
    """
    # Determine if advanced baseline
    advanced = request.mode == "baseline_advanced"
    
    # Load documents passed in request or from disk
    if request.documents:
        documents = request.documents
    else:
        documents = load_documents()
    
    # Run baseline pipeline
    async for event in pipeline.run_stream(
        query=request.query,
        documents=documents,
        user_id=request.user_id,
        advanced=advanced
    ):
        yield f"data: {json.dumps(event)}\n\n"


async def process_baseline_request_sync(request: ChatRequest) -> dict:
    """
    Process a baseline mode request synchronously (non-streaming).
    
    Args:
        request: ChatRequest with query and optional documents
    
    Returns:
        Final response as dictionary
    """
    # Determine if advanced baseline
    advanced = request.mode == "baseline_advanced"
    
    # Load documents
    if request.documents:
        documents = request.documents
    else:
        documents = load_documents()
    
    # Get response from pipeline
    response_data = await pipeline.process_query(
        query=request.query,
        documents=documents,
        user_id=request.user_id,
        advanced=advanced
    )
    
    return response_data
