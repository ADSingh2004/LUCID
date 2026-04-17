"""
Shared schemas used by both Baseline and LUCID modes.
"""
from pydantic import BaseModel, Field
from typing import Literal, Optional, List, Dict


class ChatRequest(BaseModel):
    """Request schema for chat endpoint - works with both modes."""
    query: str
    mode: Literal["baseline", "baseline_advanced", "lucid"] = "lucid"
    user_id: str = "default_user"
    documents: Optional[List[str]] = None  # Document IDs to use


# ============ LUCID-SPECIFIC TELEMETRY SCHEMAS ============

class NLUTelemetry(BaseModel):
    intent: str
    task_type: str
    complexity_level: str
    requires_rag: bool
    requires_memory: bool
    keywords: List[str]
    time_taken: float = 0.0


class DecompositionTelemetry(BaseModel):
    sub_tasks: List[str]
    time_taken: float = 0.0


class DiscoveryTelemetry(BaseModel):
    """Combined RAG and Memory retrieval results."""
    rag_context: str
    memory_context: str
    document_count: int
    relevance_score: float
    time_taken: float = 0.0


class PlanningTelemetry(BaseModel):
    steps: List[str]
    rationale: str
    time_taken: float = 0.0


class ValidationTelemetry(BaseModel):
    is_valid: bool
    conflicts: List[str]
    reason: str
    status: str
    time_taken: float = 0.0


class ConfidenceTelemetry(BaseModel):
    score: float
    status: str
    llm_self_score: float
    time_taken: float = 0.0


class DecoderTelemetry(BaseModel):
    model_name: str
    mode: str
    time_taken: float = 0.0


class StructuredDeepResponse(BaseModel):
    summary: str
    key_points: List[str]
    conflicts: List[str]
    reasoning_trace: List[str]
    confidence_score: float
    sources: List[str]


class EvaluationTelemetry(BaseModel):
    total_latency: float
    module_timings: Dict[str, float]


# ============ RESPONSE SCHEMAS ============

class BaselineResponse(BaseModel):
    """Response schema for baseline mode."""
    response: str
    mode: str = "baseline"
    documents_used: int
    llm_model: str
    final_prompt: str
    latency: float


class LucidResponse(BaseModel):
    """Response schema for LUCID mode - full telemetry."""
    response: str  # Plain text for light/moderate, stringified JSON for deep
    structured_data: Optional[StructuredDeepResponse] = None
    mode: str = "lucid"
    complexity: str = "light"
    memory_used: bool
    rag_used: bool
    final_prompt: str
    # Detailed module telemetry
    nlu: Optional[NLUTelemetry] = None
    decomposition: Optional[DecompositionTelemetry] = None
    discovery: Optional[DiscoveryTelemetry] = None
    planning: Optional[PlanningTelemetry] = None
    validation: Optional[ValidationTelemetry] = None
    confidence: Optional[ConfidenceTelemetry] = None
    decoder: Optional[DecoderTelemetry] = None
    evaluation: Optional[EvaluationTelemetry] = None


class ChatResponse(BaseModel):
    """Universal response schema - can be baseline or LUCID."""
    response: str
    mode: str
    documents_used: int
    llm_model: str
    final_prompt: str
    latency: float
    complexity: str = "light"  # Only for LUCID
    memory_used: bool = False  # Only for LUCID
    rag_used: bool = False  # Only for LUCID
    # LUCID telemetry (optional)
    nlu: Optional[NLUTelemetry] = None
    decomposition: Optional[DecompositionTelemetry] = None
    discovery: Optional[DiscoveryTelemetry] = None
    planning: Optional[PlanningTelemetry] = None
    validation: Optional[ValidationTelemetry] = None
    confidence: Optional[ConfidenceTelemetry] = None
    decoder: Optional[DecoderTelemetry] = None
    evaluation: Optional[EvaluationTelemetry] = None
