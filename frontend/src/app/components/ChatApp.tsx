import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router";
import {
  Moon, Sun, ArrowLeft, Send, Sparkles, BrainCircuit, AlertCircle, X, RefreshCw, Copy, Zap, Paperclip, CheckCircle2
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useChat } from "../hooks/useChat";
import { healthCheck, uploadFile } from "../services/api";
import { LucidApp } from "./LucidApp";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type TabMode = "baseline" | "baseline_advanced" | "lucid";

export function ChatApp() {
  const [activeTab, setActiveTab] = useState<TabMode>("baseline");
  const [isDark, setIsDark] = useState(false);
  const [input, setInput] = useState("");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done">("idle");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Create separate chat instances for each mode
  const baselineChat = useChat("baseline");
  const baselineAdvancedChat = useChat("baseline_advanced");

  // Select current chat based on tab
  const currentChat = activeTab === "baseline_advanced" ? baselineAdvancedChat : baselineChat;

  // Dark mode (applies to baseline modes only)
  useEffect(() => {
    if (activeTab === "lucid") {
      document.documentElement.classList.remove("dark");
    } else if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark, activeTab]);

  // Backend health check
  useEffect(() => {
    const check = async () => {
      try {
        await healthCheck();
        setBackendStatus("online");
      } catch {
        setBackendStatus("offline");
      }
    };
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (currentChat.messages.length > 0 || currentChat.isProcessing) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentChat.messages, currentChat.isProcessing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || currentChat.isProcessing) return;
    const query = input.trim();
    setInput("");
    await currentChat.sendMessage(query);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadState("uploading");
    try {
      await uploadFile(file);
      setUploadState("done");
      setTimeout(() => setUploadState("idle"), 3000);
    } catch {
      setUploadState("idle");
    }
  };

  if (activeTab === "lucid") {
    return <LucidApp onSwitchMode={() => setActiveTab("baseline")} />;
  }

  const isBaseline = activeTab === "baseline" || activeTab === "baseline_advanced";
  const bgClass = isBaseline ? "bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900" : "";

  return (
    <div className={cn("relative h-screen w-full text-foreground font-body overflow-hidden transition-colors duration-500 flex flex-col", bgClass)}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="relative shrink-0 z-50 flex items-center justify-between p-4 px-5 md:px-8">
        <Link to="/" className="flex items-center gap-2 text-sm font-semibold hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Home
        </Link>

        <div className="flex items-center gap-3">
          {/* Backend status */}
          <div className={cn(
            "hidden md:flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-medium",
            backendStatus === "online" ? "bg-green-500/10 text-green-600 dark:text-green-400" :
            backendStatus === "offline" ? "bg-red-500/10 text-red-500" :
            "bg-slate-200/60 dark:bg-slate-800/60 text-slate-500"
          )}>
            <span className={cn("w-1.5 h-1.5 rounded-full",
              backendStatus === "online" ? "bg-green-500 animate-pulse" :
              backendStatus === "offline" ? "bg-red-500" : "bg-slate-400 animate-pulse"
            )} />
            {backendStatus === "checking" ? "Connecting…" : backendStatus === "online" ? "Backend Online" : "Backend Offline"}
          </div>

          {/* Tab toggle - 3 options: Baseline, Baseline Advanced, LUCID */}
          <div className="flex items-center bg-white dark:bg-slate-800 rounded-full p-1 shadow-md border border-border relative">
            {(["baseline", "baseline_advanced", "lucid"] as TabMode[]).map((tab, idx) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium z-10 transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap",
                  activeTab === tab
                    ? "text-slate-900 dark:text-slate-100"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {tab === "lucid" && <Sparkles className="w-3.5 h-3.5" />}
                {tab === "baseline_advanced" && <Zap className="w-3.5 h-3.5" />}
                {tab === "baseline" ? "Baseline" : tab === "baseline_advanced" ? "Advanced" : "LUCID"}
              </button>
            ))}
            <motion.div
              className="absolute top-1 bottom-1 bg-white dark:bg-slate-700 rounded-full shadow-sm z-0"
              animate={{ 
                left: activeTab === "baseline" ? "4px" : activeTab === "baseline_advanced" ? "calc(33.333% + 4px)" : "calc(66.666% + 4px)",
                width: "calc(33.333% - 8px)"
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          </div>

          {/* Theme toggle */}
          <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>
        </div>
      </header>

      {/* ── Main Layout ──────────────────────────────────────────────────────── */}
      <main className="relative z-10 flex flex-1 w-full max-w-7xl mx-auto overflow-hidden">

        {/* ── Chat Area ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col h-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] w-full max-w-[820px] mx-auto px-4">
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-8 space-y-6 flex flex-col no-scrollbar">
            <AnimatePresence mode="popLayout">
              {/* Empty state */}
              {currentChat.messages.length === 0 && !currentChat.isProcessing && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center justify-center flex-1 space-y-4 py-16"
                >
                  <div className="w-20 h-20 rounded-3xl flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                    <BrainCircuit className="w-10 h-10 text-slate-400" />
                  </div>
                  <div className="text-center space-y-2 max-w-sm">
                    <h2 className="font-heading text-2xl font-bold">
                      {activeTab === "baseline" ? "Baseline Mode" : "Advanced Baseline"}
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {activeTab === "baseline" 
                        ? "Direct, efficient AI interaction without contextual augmentation."
                        : "Enhanced baseline with step-by-step thinking instructions."}
                    </p>
                    {backendStatus === "offline" && (
                      <div className="flex items-center gap-2 text-red-500 text-xs bg-red-500/10 px-3 py-2 rounded-lg mt-3">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        Backend offline. Start the FastAPI server on port 8000.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {currentChat.messages.map((msg, i) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i === currentChat.messages.length - 1 ? 0 : 0 }}
                  className={cn("flex max-w-[85%]", msg.role === "user" ? "ml-auto justify-end" : "mr-auto justify-start")}
                >
                  <div className={cn(
                    "px-5 py-3.5 shadow-sm text-[15px] leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary text-white rounded-2xl rounded-br-sm"
                      : "bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 rounded-2xl rounded-bl-sm border border-border"
                  )}>
                    {msg.role === "user" ? (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:text-white max-w-none break-words relative group">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {msg.content}
                        </ReactMarkdown>
                        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/50 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => navigator.clipboard.writeText(msg.content)}
                            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </button>
                          {i > 0 && currentChat.messages[i - 1].role === "user" && (
                            <button
                              onClick={() => currentChat.sendMessage(currentChat.messages[i - 1].content)}
                              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              Retry
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Processing indicator */}
              {currentChat.isProcessing && (
                <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mr-auto flex max-w-[80%]">
                  <div className="px-5 py-4 bg-white/90 dark:bg-slate-800/90 rounded-2xl rounded-bl-sm border border-border shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-4 md:p-5 mt-auto">
            {currentChat.error && (
              <div className="mb-3 flex items-center gap-2 text-xs text-red-500 bg-red-500/10 px-4 py-2 rounded-xl border border-red-500/20">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {currentChat.error}
                <button onClick={() => currentChat.clearMessages()} className="ml-auto hover:text-red-400"><X className="w-3.5 h-3.5" /></button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="relative flex items-center w-full transition-all duration-300 rounded-2xl border bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.06)] focus-within:border-primary/60 border-slate-200/80 dark:border-slate-700/80">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (input.trim() && !currentChat.isProcessing) handleSubmit(e);
                  }
                }}
                placeholder="Message AI…"
                className="w-full max-h-32 min-h-[56px] resize-none bg-transparent py-4 pl-12 pr-5 text-[15px] outline-none placeholder:text-slate-400"
                disabled={currentChat.isProcessing}
                rows={1}
              />
              {/* File Upload Button */}
              <label className="absolute left-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-xl transition-colors">
                <input type="file" className="hidden" onChange={handleFileUpload} />
                {uploadState === "uploading" ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                ) : uploadState === "done" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Paperclip className="w-4 h-4 text-slate-400" />
                )}
              </label>
              <div className="flex items-center gap-2 pr-3">
                {currentChat.messages.length > 0 && (
                  <button type="button" onClick={currentChat.clearMessages}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Clear chat"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!input.trim() || currentChat.isProcessing}
                  className="p-2.5 bg-primary hover:bg-indigo-600 disabled:opacity-40 disabled:hover:bg-primary text-white rounded-xl transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

      </main>
    </div>
  );
}
