from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse, StreamingResponse
from typing import Any
from app.shared.schemas.chat_schemas import ChatRequest
from app.services.lucid_service import (
    process_chat_request_stream, 
    clear_user_memory, 
    handle_document_upload,
    get_document_list
)

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint for frontend connectivity verification."""
    return JSONResponse(content={
        "status": "ok",
        "service": "LUCID Backend API",
        "version": "3.0.0",
        "modes_available": ["baseline", "baseline_advanced", "lucid"]
    })


@router.post("/query")
async def query_endpoint(request: ChatRequest) -> StreamingResponse:
    """
    Unified query endpoint supporting both Baseline and LUCID modes.
    
    Request:
    {
        "query": "Your question",
        "mode": "baseline | baseline_advanced | lucid",
        "user_id": "user_123"
    }
    """
    try:
        return StreamingResponse(
            process_chat_request_stream(request),
            media_type="text/event-stream"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Keep legacy /chat endpoint for backward compatibility
@router.post("/chat")
async def chat_endpoint(request: ChatRequest) -> StreamingResponse:
    """Legacy endpoint - routes to /query"""
    return await query_endpoint(request)


@router.post("/upload")
async def upload_endpoint(file: UploadFile = File(...)):
    """Upload a document to the knowledge base."""
    try:
        content = await file.read()
        return await handle_document_upload(file.filename, content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.get("/documents")
async def get_documents_endpoint():
    """Get list of documents in the knowledge base."""
    return {"status": "success", "documents": get_document_list()}


@router.delete("/memory/{user_id}")
async def clear_memory_endpoint(user_id: str):
    """Clear memory for a specific user."""
    return clear_user_memory(user_id)

