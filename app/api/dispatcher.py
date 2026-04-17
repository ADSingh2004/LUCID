"""
Mode Dispatcher
Routes requests to appropriate pipeline (Baseline or LUCID) based on mode parameter.
"""

import json
from typing import AsyncGenerator
from app.shared.schemas.chat_schemas import ChatRequest
from app.baseline.service import process_baseline_request, load_documents
from app.lucid.service import process_lucid_request


async def dispatch_chat_request(request: ChatRequest) -> AsyncGenerator[str, None]:
    """
    Dispatch chat request to appropriate mode handler.
    
    Routes:
    - "baseline" or "baseline_advanced" → BaselinePipeline
    - "lucid" → LucidPipeline
    
    Args:
        request: ChatRequest with query, mode, and parameters
    
    Yields:
        Server-Sent Event formatted JSON strings
    """
    if request.mode in ["baseline", "baseline_advanced"]:
        # Load documents for baseline comparison
        documents = load_documents()
        
        # Create modified request with documents
        baseline_request = ChatRequest(
            query=request.query,
            mode=request.mode,
            user_id=request.user_id,
            documents=documents
        )
        
        async for event in process_baseline_request(baseline_request):
            yield event
    
    elif request.mode == "lucid":
        async for event in process_lucid_request(request):
            yield event
    
    else:
        # Default to LUCID if mode not recognized
        async for event in process_lucid_request(request):
            yield event
