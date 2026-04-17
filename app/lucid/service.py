"""
LUCID Mode Service
API handler for LUCID pipeline - manages request processing and memory.
"""

import json
from typing import AsyncGenerator
from app.lucid.pipeline import LucidPipeline
from app.shared.schemas.chat_schemas import ChatRequest


pipeline = LucidPipeline()


async def process_lucid_request(request: ChatRequest) -> AsyncGenerator[str, None]:
    """
    Process a LUCID mode request and stream results.
    
    Args:
        request: ChatRequest with query, mode, and other params
    
    Yields:
        Server-Sent Event formatted JSON strings
    """
    async for event in pipeline.run_stream(
        query=request.query,
        user_id=request.user_id
    ):
        yield f"data: {json.dumps(event)}\n\n"


async def process_lucid_request_sync(request: ChatRequest) -> dict:
    """
    Process a LUCID mode request synchronously (non-streaming).
    
    Args:
        request: ChatRequest with query
    
    Returns:
        Final response as dictionary
    """
    response_data = await pipeline.process_query(
        query=request.query,
        user_id=request.user_id
    )

    return response_data


def clear_user_memory(user_id: str) -> dict:
    """Clear all memory for a user (LTM + STM)."""
    try:
        pipeline.memory_manager.clear_context(user_id)
        return {
            "status": "success",
            "message": f"Memory cleared for user {user_id}"
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


def get_user_memory_summary(user_id: str) -> dict:
    """Get a summary of user's memory."""
    try:
        stm = pipeline.short_term.get_recent(user_id, max_turns=10)
        return {
            "status": "success",
            "short_term_memory": stm,
            "user_id": user_id
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
