import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate } from "react-router";
import {
  Send, Copy, Check, AlertCircle, RefreshCw, X, Layers,
  Brain, FileText, GitBranch, Cpu, Sparkles, ArrowLeft,
  Moon, Sun, Database, Paperclip, CheckCircle2, Search,
  Terminal, ShieldCheck, Gauge, Info, ChevronRight, ListChecks, FileJson, ChevronDown
} from "lucide-react";
import { useChat, type PipelineStep } from "../hooks/useChat";
import { healthCheck, uploadFile, getDocuments, type ChatResponse, type StructuredDeepResponse } from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

// ─── Visual Components ────────────────────────────────────────────────────────
function FluidBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <motion.div
        animate={{ scale: [1, 1.1, 0.95, 1], x: [0, 30, -20, 0], y: [0, -50, 20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[10%] w-[50vw] h-[50vw] rounded-full bg-[#A78BFA] mix-blend-multiply filter blur-[100px] opacity-40 dark:opacity-20"
      />
      <motion.div
        animate={{ scale: [1, 0.9, 1.05, 1], x: [0, -20, 20, 0], y: [0, 20, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-[30%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-[#38BDF8] mix-blend-multiply filter blur-[100px] opacity-35 dark:opacity-15"
      />
    </div>
  );
}

function GlassPanel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white/40 dark:border-slate-800 shadow-xl rounded-[28px]", className)}>
      {children}
    </div>
  );
}

// ─── Cognitive Pipeline Components ────────────────────────────────────────────

function PipelineStepCard({ 
  step, 
  active, 
  completed, 
  title, 
  icon: Icon, 
  data, 
  time 
}: { 
  step: PipelineStep; 
  active: boolean; 
  completed: boolean; 
  title: string; 
  icon: any; 
  data?: any;
  time?: number;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: active ? 1 : 0.4, 
        scale: active ? 1.05 : 0.95,
        filter: active ? "blur(0px)" : "blur(2px)",
        y: active ? 0 : 20
      }}
      className={cn(
        "w-full max-w-md p-6 rounded-[24px] border transition-all duration-500",
        active ? "bg-white dark:bg-slate-800 border-indigo-500 shadow-2xl z-20" : "bg-white/40 dark:bg-slate-800/40 border-white/20 z-10"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            active ? "bg-indigo-500 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
          )}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-800 dark:text-white">{title}</h4>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {active ? "Processing..." : completed ? "Completed" : "Pending"}
            </span>
          </div>
        </div>
        {time !== undefined && (
          <span className="text-[11px] font-mono text-indigo-500 font-bold">{Math.round(time * 1000)}ms</span>
        )}
      </div>
      
      {active && data && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: "100%" }} 
              transition={{ duration: 2, repeat: Infinity }}
              className="h-full bg-indigo-500" 
            />
          </div>
          <pre className="text-[11px] font-mono bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg text-slate-600 dark:text-slate-400 overflow-hidden text-ellipsis">
            {JSON.stringify(data, null, 2).slice(0, 150)}...
          </pre>
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── Main Cognitive Workspace ─────────────────────────────────────────────────

export function LucidApp({ onSwitchMode }: { onSwitchMode?: () => void }) {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done">("idle");
  const [activeTab, setActiveTab] = useState<"summary" | "reasoning" | "evidence" | "metrics">("summary");
  const [showEvalJSON, setShowEvalJSON] = useState<any | null>(null);
  
  const [documents, setDocuments] = useState<any[]>([]);
  const { messages, isProcessing, error, lastTelemetry, currentStep, sendMessage, clearMessages } = useChat("lucid");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Dark mode
  useEffect(() => {
    if (isDark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [isDark]);

  const fetchDocs = async () => {
    try {
      const data = await getDocuments();
      setDocuments(data.documents);
    } catch (err) {
      console.error("Failed to fetch documents", err);
    }
  };

  // Health check & Initial Docs
  useEffect(() => {
    const check = async () => {
      try { await healthCheck(); setBackendStatus("online"); }
      catch { setBackendStatus("offline"); }
    };
    check();
    fetchDocs();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    const q = input;
    setInput("");
    await sendMessage(q);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadState("uploading");
    try {
      await uploadFile(file);
      setUploadState("done");
      fetchDocs(); // Refresh list after upload
      setTimeout(() => setUploadState("idle"), 3000);
    } catch {
      setUploadState("idle");
    }
  };

  const latestStructured = lastTelemetry?.structured_data;

  return (
    <div className="relative w-full h-screen overflow-hidden font-sans antialiased text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0B0F1A] selection:bg-indigo-500 selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Outfit', sans-serif; }
        .font-body { font-family: 'Plus+Jakarta+Sans', sans-serif; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
      
      <FluidBackground />

      <div className="relative z-10 w-full h-full flex flex-col md:flex-row p-4 md:p-6 gap-6 max-w-[1800px] mx-auto">
        
        {/* ─── Main Workspace Area ────────────────────────────────────────── */}
        <GlassPanel className="flex-1 flex flex-col min-w-0 overflow-hidden">
          
          {/* Workspace Header */}
          <header className="px-6 py-5 border-b border-white/20 dark:border-slate-800/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight">Cognitive Workspace</h1>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">System Ready • v3.0</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-white/20 dark:border-slate-700">
                 <button 
                   onClick={() => {
                     if (onSwitchMode) onSwitchMode();
                     else navigate("/chat");
                   }} 
                   className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all"
                 >
                   Baseline
                 </button>
                 <div className="px-3 py-1.5 rounded-lg text-[12px] font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm shadow-black/5 flex items-center gap-1.5">
                   <Sparkles className="w-3 h-3" /> LUCID
                 </div>
              </div>
              <button onClick={() => setIsDark(!isDark)} className="p-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800 transition-colors">
                {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-500" />}
              </button>
            </div>
          </header>

          {/* Cinematic Processing Overlay */}
          <AnimatePresence>
            {isProcessing && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md"
              >
                <div className="w-full max-w-xl flex flex-col items-center gap-4">
                   <div className="mb-6 text-center">
                      <motion.div 
                        animate={{ rotate: 360 }} 
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4"
                      >
                        <Layers className="w-8 h-8 text-indigo-500" />
                      </motion.div>
                      <h2 className="font-display text-2xl font-bold">Assembling Intelligence</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm">Adaptive cognition routing through optimized pipeline</p>
                   </div>

                   <div className="relative w-full flex flex-col gap-3 items-center">
                      <PipelineStepCard 
                        step="nlu" 
                        title="NLU & Classification" 
                        icon={Search} 
                        active={currentStep === "nlu"} 
                        completed={!!lastTelemetry?.nlu} 
                        data={lastTelemetry?.nlu}
                        time={lastTelemetry?.nlu?.time_taken}
                      />
                      <PipelineStepCard 
                        step="decomposition" 
                        title="Task Decomposition" 
                        icon={ListChecks} 
                        active={currentStep === "decomposition"} 
                        completed={!!lastTelemetry?.decomposition} 
                        data={lastTelemetry?.decomposition}
                        time={lastTelemetry?.decomposition?.time_taken}
                      />
                      <PipelineStepCard 
                        step="discovery" 
                        title="Context Discovery" 
                        icon={Database} 
                        active={currentStep === "discovery"} 
                        completed={!!lastTelemetry?.discovery} 
                        data={lastTelemetry?.discovery}
                        time={lastTelemetry?.discovery?.time_taken}
                      />
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Workspace Output View */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 no-scrollbar relative">
             {messages.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-20">
                  <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl mb-8 relative">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
                    <Cpu className="w-12 h-12 text-white relative z-10" />
                  </div>
                  <h2 className="font-display text-3xl font-bold mb-4">Deep Decision Engine</h2>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-10">
                    Upload documents or describe a complex research task. 
                    LUCID will decompose, reason, and validate evidence in real-time.
                  </p>
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <button onClick={() => setInput("Can you research the current trends in sustainable aviation fuels and compare them?")} className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-500 transition-all group">
                       <Search className="w-4 h-4 text-indigo-500 mb-2" />
                       <div className="text-[13px] font-bold group-hover:text-indigo-500">Research SAF Trends</div>
                    </button>
                    <button onClick={() => setInput("Evaluate the risks of migrating to a serverless architecture for a Fintech startup.")} className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-500 transition-all group">
                       <ShieldCheck className="w-4 h-4 text-emerald-500 mb-2" />
                       <div className="text-[13px] font-bold group-hover:text-indigo-500">Architecture Decision</div>
                    </button>
                  </div>
               </div>
             ) : (
               <div className="space-y-10">
                 {messages.map((msg, idx) => (
                   <motion.div 
                    key={msg.id} 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className={cn("flex gap-5", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
                   >
                     {/* Avatar */}
                     <div className={cn(
                       "w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center shadow-lg",
                       msg.role === "user" ? "bg-slate-800 text-white" : "bg-gradient-to-br from-indigo-600 to-indigo-400 text-white"
                     )}>
                       {msg.role === "user" ? <Info className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                     </div>

                     {/* Main Response Content */}
                     <div className={cn(
                       "max-w-[85%] space-y-4",
                       msg.role === "user" ? "items-end text-right" : "items-start text-left"
                     )}>
                        {msg.role === "user" ? (
                          <div className="bg-slate-100 dark:bg-slate-800 px-6 py-4 rounded-[22px] rounded-tr-none text-slate-800 dark:text-slate-200 font-medium whitespace-pre-wrap">
                            {msg.content}
                          </div>
                        ) : (
                          <section className="w-full">
                            {/* Metadata Header */}
                            <div className="flex flex-wrap gap-4 mb-4">
                               {msg.telemetry?.complexity && (
                                 <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full text-[10px] font-bold uppercase tracking-wider border border-indigo-500/20">
                                   <Gauge className="w-3 h-3" /> {msg.telemetry.complexity} Mode
                                 </div>
                               )}
                               {msg.telemetry?.nlu?.task_type && (
                                 <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                   <Terminal className="w-3 h-3" /> {msg.telemetry.nlu.task_type.replace('_', ' ')}
                                 </div>
                               )}
                               {msg.telemetry?.confidence?.score && (
                                 <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-500/20">
                                   <CheckCircle2 className="w-3 h-3" /> {Math.round(msg.telemetry.confidence.score * 100)}% Conf
                                   <button 
                                     onClick={() => setShowEvalJSON(msg.telemetry?.evaluation || { error: "No evaluation data available" })}
                                     className="ml-1 p-0.5 hover:bg-emerald-500/20 rounded-md transition-colors"
                                     title="View Evaluation Log"
                                   >
                                     <FileJson className="w-3 h-3" />
                                   </button>
                                 </div>
                               )}
                            </div>

                            {/* Deep Output Tabs */}
                            {msg.telemetry?.complexity === "deep" && msg.telemetry.structured_data ? (
                              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[28px] overflow-hidden shadow-2xl">
                                {/* Tabs */}
                                <div className="flex border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 p-1.5">
                                  {(["summary", "reasoning", "evidence", "metrics"] as const).map(tab => (
                                    <button 
                                      key={tab}
                                      onClick={() => setActiveTab(tab)}
                                      className={cn(
                                        "flex-1 py-3 px-4 rounded-xl text-[12px] font-bold uppercase tracking-widest transition-all",
                                        activeTab === tab ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-400 hover:text-slate-600"
                                      )}
                                    >
                                      {tab}
                                    </button>
                                  ))}
                                </div>
                                <div className="p-8 min-h-[300px]">
                                   {activeTab === "summary" && (
                                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-slate dark:prose-invert max-w-none">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.telemetry.structured_data.summary}</ReactMarkdown>
                                        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 not-prose">
                                          {msg.telemetry.structured_data.key_points.map((kp, i) => (
                                            <div key={i} className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                                              <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 text-[11px] font-bold">{i+1}</div>
                                              <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{kp}</p>
                                            </div>
                                          ))}
                                        </div>
                                     </motion.div>
                                   )}
                                   {activeTab === "reasoning" && (
                                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                        <h3 className="text-lg font-bold flex items-center gap-2">
                                          <GitBranch className="w-5 h-5 text-indigo-500" /> Cognitive Execution Trace
                                        </h3>
                                        <div className="space-y-4">
                                           {msg.telemetry.structured_data.reasoning_trace.map((step, i) => (
                                             <div key={i} className="flex gap-4 relative">
                                                {i < msg.telemetry!.structured_data!.reasoning_trace.length - 1 && (
                                                  <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-800" />
                                                )}
                                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 border-4 border-white dark:border-slate-800 relative z-10">
                                                   <span className="text-[11px] font-bold text-slate-500">{i+1}</span>
                                                </div>
                                                <div className="flex-1 pt-2 pb-6 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                                  <div className="text-[14px] font-bold text-slate-800 dark:text-slate-200">{step}</div>
                                                </div>
                                             </div>
                                           ))}
                                        </div>
                                     </motion.div>
                                   )}
                                   {activeTab === "evidence" && (
                                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                                        <div className="flex items-center justify-between">
                                          <h3 className="text-lg font-bold flex items-center gap-2">
                                            <ShieldCheck className="w-5 h-5 text-emerald-500" /> Grounding & Verification
                                          </h3>
                                          <div className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-[11px] font-bold uppercase">Validated</div>
                                        </div>
                                        
                                        {msg.telemetry.structured_data.conflicts.length > 0 && (
                                          <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl text-[13px] text-amber-700 dark:text-amber-400 flex gap-3">
                                            <AlertCircle className="w-5 h-5 shrink-0" />
                                            <div>
                                              <div className="font-bold mb-1">Potential Conflicts Identified:</div>
                                              <ul className="list-disc pl-4 space-y-1">
                                                {msg.telemetry.structured_data.conflicts.map((c, i) => <li key={i}>{c}</li>)}
                                              </ul>
                                            </div>
                                          </div>
                                        )}

                                        <div className="space-y-3">
                                          <h4 className="text-[12px] font-bold uppercase tracking-widest text-slate-400">Primary Sources</h4>
                                          <div className="flex flex-wrap gap-2">
                                             {msg.telemetry.structured_data.sources.map((s, i) => (
                                               <div key={i} className="px-4 py-2 bg-slate-100 dark:bg-slate-900/50 rounded-xl text-[12px] font-medium border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                                                 <FileText className="w-3.5 h-3.5 text-indigo-500" /> {s}
                                               </div>
                                             ))}
                                          </div>
                                        </div>
                                     </motion.div>
                                   )}
                                   {activeTab === "metrics" && msg.telemetry.evaluation && (
                                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 text-center max-w-md mx-auto py-6">
                                         <div className="relative inline-block">
                                            <svg className="w-40 h-40 transform -rotate-90">
                                               <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-900" />
                                               <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={440} strokeDashoffset={440 - (440 * (msg.telemetry.confidence?.score || 0))} className="text-indigo-500" />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                               <div className="text-3xl font-display font-bold">{Math.round((msg.telemetry.confidence?.score || 0) * 100)}%</div>
                                               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reliability</div>
                                            </div>
                                         </div>
                                         <div className="grid grid-cols-2 gap-6">
                                            <div className="space-y-1">
                                              <div className="text-[11px] font-bold text-slate-400 uppercase">Latency</div>
                                              <div className="text-2xl font-bold">{Math.round(msg.telemetry.evaluation.total_latency * 1000)}ms</div>
                                            </div>
                                            <div className="space-y-1">
                                              <div className="text-[11px] font-bold text-slate-400 uppercase">Self-Eval</div>
                                              <div className="text-2xl font-bold">{Math.round((msg.telemetry.confidence?.llm_self_score || 0) * 100)}%</div>
                                            </div>
                                         </div>
                                      </motion.div>
                                   )}
                                </div>
                              </div>
                            ) : (
                              <div className="bg-white dark:bg-slate-800 px-6 py-5 rounded-[22px] rounded-tl-none text-slate-800 dark:text-slate-200 border border-white/50 dark:border-slate-700 shadow-sm prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                              </div>
                            )}
                          </section>
                        )}
                     </div>
                   </motion.div>
                 ))}
                 <div ref={messagesEndRef} />
               </div>
             )}
          </div>

          {/* Action Footer */}
          <footer className="p-6 pt-0 shrink-0">
             {error && (
               <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm">
                 <AlertCircle className="w-4 h-4" /> {error}
               </div>
             )}
             <form onSubmit={handleSubmit} className="flex gap-4">
                <div className="flex-1 relative flex items-center">
                   {/* File Upload Button */}
                   <label className="absolute left-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-xl transition-colors">
                      <input type="file" className="hidden" onChange={handleFileUpload} />
                      {uploadState === "uploading" ? <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" /> : uploadState === "done" ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Paperclip className="w-5 h-5 text-slate-400" />}
                   </label>

                   <textarea 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
                    }}
                    placeholder="Describe your research task or decision objective..."
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-700/50 rounded-[24px] py-4 pl-16 pr-20 text-[15px] focus:ring-2 ring-indigo-500/20 transition-all outline-none resize-none min-h-[60px] max-h-40"
                    rows={1}
                   />

                   <div className="absolute right-3 flex items-center gap-2">
                      <button 
                        type="submit" 
                        disabled={!input.trim() || isProcessing}
                        className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-30 disabled:hover:bg-indigo-600 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                   </div>
                </div>
             </form>
             <div className="mt-3 flex items-center justify-center gap-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                <div className="flex items-center gap-1.5"><Layers className="w-3 h-3" /> Multi-Step Pipeline</div>
                <div className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> Grounded Evidence</div>
                <div className="flex items-center gap-1.5"><Gauge className="w-3 h-3" /> Adaptive Reasoning</div>
             </div>
          </footer>
        </GlassPanel>

        {/* ─── Right Panel: Static Telemetry Tracker ─────────────────────── */}
        <GlassPanel className="hidden xl:flex w-[420px] flex-col shrink-0 overflow-hidden">
           <header className="px-6 py-5 border-b border-white/20 dark:border-slate-800/50 flex items-center justify-between">
              <h2 className="font-display font-bold flex items-center gap-2">
                <ChevronRight className="w-5 h-5 text-indigo-500" /> System Trace
              </h2>
              <div className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded uppercase">Real-time</div>
           </header>
           
           <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              {/* Knowledge Library */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Knowledge Library</h3>
                  <button onClick={fetchDocs} className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Sync
                  </button>
                </div>
                <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar">
                  {documents.length > 0 ? (
                    documents.map((doc, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 group hover:border-indigo-500/30 transition-all">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-indigo-500" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12px] font-bold truncate text-slate-700 dark:text-slate-200">{doc.name}</div>
                            <div className="text-[10px] text-slate-400">{(doc.size / 1024).toFixed(1)} KB • {new Date(doc.modified * 1000).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                      <p className="text-[11px] text-slate-400">No documents indexed</p>
                    </div>
                  )}
                </div>
              </section>

              {/* NLU Track */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Intelligent Routing</h3>
                  {lastTelemetry?.nlu && <span className="text-[10px] font-bold text-emerald-500">Decided</span>}
                </div>
                {lastTelemetry?.nlu ? (
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-indigo-500" />
                      <span className="text-[13px] font-bold">{lastTelemetry.nlu.task_type}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {lastTelemetry.nlu.keywords.map((kw, i) => (
                        <span key={i} className="px-2 py-1 bg-white dark:bg-slate-800 text-[10px] font-medium rounded border border-slate-100 dark:border-slate-700">{kw}</span>
                      ))}
                    </div>
                  </div>
                ) : <div className="h-20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center text-slate-300 text-[11px]">Awaiting classification...</div>}
              </section>

              {/* Discovery Track */}
              <section className="space-y-4">
                 <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Knowledge Discovery</h3>
                  {lastTelemetry?.discovery && <span className="text-[10px] font-bold text-emerald-500">{lastTelemetry.discovery.document_count} Nodes</span>}
                </div>
                {lastTelemetry?.discovery ? (
                  <div className="space-y-3">
                     <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                        <Database className="w-4 h-4 text-sky-500 mt-1" />
                        <div className="flex-1 min-w-0">
                           <div className="text-[11px] font-bold text-slate-400 mb-1 uppercase">RAG Context</div>
                           <p className="text-[12px] line-clamp-3 text-slate-600 dark:text-slate-400 leading-relaxed italic">"{lastTelemetry.discovery.rag_context}"</p>
                        </div>
                     </div>
                     <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                        <RefreshCw className="w-4 h-4 text-purple-500" />
                        <div className="flex-1">
                           <div className="text-[11px] font-bold text-slate-400 uppercase">Context Search</div>
                           <div className="text-[12px] font-bold text-slate-800 dark:text-slate-200">STM Memory Integrated</div>
                        </div>
                     </div>
                  </div>
                ) : <div className="h-32 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center text-slate-300 text-[11px]">Vectorization inactive...</div>}
              </section>

              {/* Performance Track */}
              <section className="space-y-4 mt-auto">
                 <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Cognitive Load</h3>
                  {lastTelemetry?.evaluation && <span className="text-[10px] font-bold text-indigo-500">Optimized</span>}
                </div>
                {lastTelemetry?.evaluation ? (
                  <div className="p-5 bg-slate-900 text-white rounded-[24px] space-y-4 shadow-xl">
                     <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-slate-400">Total Latency</span>
                        <span className="text-xl font-display font-bold text-indigo-400">{Math.round(lastTelemetry.evaluation.total_latency * 1000)}ms</span>
                     </div>
                     <div className="space-y-2">
                        {Object.entries(lastTelemetry.evaluation.module_timings).map(([module, time]) => (
                          <div key={module} className="flex items-center justify-between group">
                             <span className="text-[10px] font-bold text-slate-500 uppercase group-hover:text-slate-300 transition-colors">{module}</span>
                             <div className="flex items-center gap-4 flex-1 mx-4">
                                <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                   <div className="h-full bg-indigo-500/50" style={{ width: `${(time / lastTelemetry!.evaluation!.total_latency) * 100}%` }} />
                                </div>
                             </div>
                             <span className="text-[10px] font-mono font-bold text-slate-400">{Math.round(time * 1000)}ms</span>
                          </div>
                        ))}
                     </div>
                  </div>
                ) : <div className="h-24 bg-slate-100 dark:bg-slate-900/40 rounded-[24px] animate-pulse" />}
              </section>
           </div>
        </GlassPanel>

      </div>

      {/* JSON Evaluation Modal */}
      <AnimatePresence>
        {showEvalJSON && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEvalJSON(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
            >
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                       <FileJson className="w-5 h-5" />
                    </div>
                    <div>
                       <h3 className="font-display font-bold text-lg">Evaluation Logger</h3>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Raw Telemetry Trace</p>
                    </div>
                 </div>
                 <button 
                  onClick={() => setShowEvalJSON(null)}
                  className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                 >
                   <X className="w-5 h-5" />
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
                 <pre className="text-[13px] font-mono p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 overflow-x-auto">
                    {JSON.stringify(showEvalJSON, null, 2)}
                 </pre>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                 <button 
                  onClick={() => setShowEvalJSON(null)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity"
                 >
                   Close Trace
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
