import { useState, useCallback, useRef } from "react";
import { type ChatResponse } from "../services/api";

export interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  telemetry?: ChatResponse;
}

export type PipelineStep = "idle" | "nlu" | "decomposition" | "discovery" | "planning" | "validation" | "confidence" | "final";

export function useChat(mode: "baseline" | "lucid", userId = "default_user") {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTelemetry, setLastTelemetry] = useState<ChatResponse | null>(null);
  const [currentStep, setCurrentStep] = useState<PipelineStep>("idle");
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (query: string) => {
      if (!query.trim() || isProcessing) return;

      setError(null);
      setLastTelemetry(null);
      setCurrentStep("nlu");

      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: query,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsProcessing(true);

      abortRef.current = new AbortController();
      let telemetryAccumulator: Partial<ChatResponse> = {};

      try {
        const { sendChatStream } = await import("../services/api");
        await sendChatStream({ query, mode, user_id: userId }, (event) => {
          const { type, data } = event;
          
          if (type === "final") {
            setCurrentStep("final");
            setLastTelemetry(data);
            const aiMsg: Message = {
              id: crypto.randomUUID(),
              role: "ai",
              content: data.response,
              telemetry: data,
            };
            setMessages((prev) => [...prev, aiMsg]);
          } else {
            // Update the current visual step for the cinematic workspace
            setCurrentStep(type as PipelineStep);
            
            // Accumulate telemetry data for the right panel visualization
            telemetryAccumulator = { ...telemetryAccumulator, [type]: data };
            setLastTelemetry(telemetryAccumulator as ChatResponse);
          }
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        setCurrentStep("idle");
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "ai",
          content: `⚠️ ${message}`,
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setIsProcessing(false);
        // We keep currentStep as 'final' or 'idle' after processing
      }
    },
    [mode, userId, isProcessing]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setLastTelemetry(null);
    setError(null);
    setCurrentStep("idle");
  }, []);

  return { messages, isProcessing, error, lastTelemetry, currentStep, sendMessage, clearMessages };
}
