from pydantic import BaseModel, Field
from typing import Literal, Optional, List, Dict


class ChatRequest(BaseModel):
    query: str
    mode: Literal["baseline", "lucid"] = "lucid"
    user_id: str = "default_user"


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


class ChatResponse(BaseModel):
    response: str # Plain text for light/moderate, stringified JSON for deep
    structured_data: Optional[StructuredDeepResponse] = None
    mode: str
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
