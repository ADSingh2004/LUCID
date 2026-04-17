// ── Types ────────────────────────────────────────────────────────────────────

export interface NLUTelemetry {
  intent: string;
  task_type: string;
  complexity_level: string;
  requires_rag: boolean;
  requires_memory: boolean;
  keywords: string[];
  time_taken: number;
}

export interface DecompositionTelemetry {
  sub_tasks: string[];
  time_taken: number;
}

export interface DiscoveryTelemetry {
  rag_context: string;
  memory_context: string;
  document_count: number;
  relevance_score: number;
  time_taken: number;
}

export interface PlanningTelemetry {
  steps: string[];
  rationale: string;
  time_taken: number;
}

export interface ValidationTelemetry {
  is_valid: boolean;
  conflicts: string[];
  reason: string;
  status: string;
  time_taken: number;
}

export interface ConfidenceTelemetry {
  score: number;
  status: string;
  llm_self_score: number;
  time_taken: number;
}

export interface DecoderTelemetry {
  model_name: string;
  mode: string;
  time_taken: number;
}

export interface EvaluationTelemetry {
  total_latency: number;
  module_timings: Record<string, number>;
}

export interface StructuredDeepResponse {
  summary: string;
  key_points: string[];
  conflicts: string[];
  reasoning_trace: string[];
  confidence_score: number;
  sources: string[];
}

export interface ChatResponse {
  response: string;
  structured_data?: StructuredDeepResponse;
  mode: string;
  complexity: string;
  memory_used: boolean;
  rag_used: boolean;
  final_prompt: string;
  nlu?: NLUTelemetry;
  decomposition?: DecompositionTelemetry;
  discovery?: DiscoveryTelemetry;
  planning?: PlanningTelemetry;
  validation?: ValidationTelemetry;
  confidence?: ConfidenceTelemetry;
  decoder?: DecoderTelemetry;
  evaluation?: EvaluationTelemetry;
}

export interface ChatRequest {
  query: string;
  mode: "baseline" | "baseline_advanced" | "lucid";
  user_id?: string;
}

// ── API Base URL ──────────────────────────────────────────────────────────────
const BASE_URL = (import.meta.env.VITE_API_URL ?? "") + "/api";

// ── API Client ────────────────────────────────────────────────────────────────

export async function healthCheck(): Promise<{ status: string; service: string; version: string }> {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export async function getDocuments(): Promise<{ status: string; documents: any[] }> {
  const res = await fetch(`${BASE_URL}/documents`);
  if (!res.ok) throw new Error(`Failed to fetch documents: ${res.status}`);
  return res.json();
}


export async function uploadFile(file: File): Promise<{ status: string; filename: string; path: string }> {
  const formData = new FormData();
  formData.append("file", file);
  
  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });
  
  if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`);
  return res.json();
}

export async function sendChat(request: ChatRequest): Promise<ChatResponse> {
  const res = await fetch(`${BASE_URL}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Chat API error ${res.status}: ${errorText}`);
  }

  return res.json();
}

export async function sendChatStream(
  request: ChatRequest,
  onEvent: (event: any) => void
): Promise<void> {
  const res = await fetch(`${BASE_URL}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Chat API error ${res.status}: ${errorText}`);
  }

  if (!res.body) throw new Error("No response body in stream.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const dataStr = line.slice(6);
        try {
          const event = JSON.parse(dataStr);
          onEvent(event);
        } catch (e) {
          console.error("Failed to parse SSE JSON:", e, dataStr);
        }
      }
    }
  }
}
