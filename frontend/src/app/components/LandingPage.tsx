import { useState, useEffect } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { Moon, Sun, ArrowRight, Sparkles, ShieldCheck, FlaskConical, Zap, Brain, Network, Code2, Database } from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

// ─── Component ───────────────────────────────────────────────────────────────
export function LandingPage() {
  const [isDark, setIsDark] = useState(false);

  // Apply / remove "dark" class on <html>
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <div
      className={cn(
        "min-h-screen font-body overflow-x-hidden transition-colors duration-500",
        isDark
          ? "bg-[#060e20] text-[#dee5ff]"
          : "bg-[#f5f7f9] text-[#2c2f31]"
      )}
    >
      {/* ── Fluid background spheres ── */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div
          className={cn(
            "absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full blur-[130px] transition-all duration-700",
            isDark ? "bg-[#cb97ff]/10" : "bg-[#6a37d4]/5"
          )}
        />
        <div
          className={cn(
            "absolute -bottom-[15%] -right-[10%] w-[55vw] h-[55vw] rounded-full blur-[130px] transition-all duration-700",
            isDark ? "bg-[#2db7f2]/10" : "bg-[#a4d8ff]/15"
          )}
        />
        <div
          className={cn(
            "absolute top-[40%] left-[40%] w-[40vw] h-[40vw] rounded-full blur-[100px] transition-all duration-700",
            isDark ? "bg-[#ff86c3]/7" : "bg-[#ff8bc5]/5"
          )}
        />
      </div>

      {/* ── Navigation ────────────────────────────────────────────────────── */}
      <nav
        className={cn(
          "fixed top-0 w-full z-50 backdrop-blur-2xl transition-all duration-500",
          isDark
            ? "bg-[#060e20]/60 shadow-[0_8px_32px_0_rgba(203,151,255,0.08)]"
            : "bg-white/70 shadow-[0_8px_32px_rgba(139,92,246,0.06)]"
        )}
      >
        <div className="flex items-center justify-between px-6 md:px-10 py-4 max-w-7xl mx-auto relative">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center",
                isDark ? "bg-[#cb97ff]/20" : "bg-[#6a37d4]/10"
              )}
            >
              <Sparkles
                className={cn("w-4 h-4", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")}
              />
            </div>
            <span
              className={cn(
                "text-xl font-bold tracking-tight font-heading",
                isDark ? "text-white" : "text-slate-900"
              )}
            >
              LUCID
            </span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-8">
            {["Features", "About", "Documentation"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={cn(
                  "text-sm font-medium transition-colors duration-200 font-heading tracking-wide",
                  isDark
                    ? "text-[#a3aac4] hover:text-white"
                    : "text-slate-600 hover:text-[#6a37d4]"
                )}
              >
                {item}
              </a>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Dark mode toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle dark mode"
              className={cn(
                "p-2 rounded-full transition-all duration-300",
                isDark
                  ? "bg-[#192540] hover:bg-[#1f2b49] text-[#cb97ff]"
                  : "bg-slate-100 hover:bg-slate-200 text-[#6a37d4]"
              )}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/chat"
              className={cn(
                "px-5 py-2 rounded-lg font-heading font-bold text-sm tracking-wide uppercase transition-all duration-300 active:scale-95",
                isDark
                  ? "bg-gradient-to-r from-[#cb97ff] to-[#b378ef] text-[#46007c] shadow-[0_0_20px_rgba(203,151,255,0.3)] hover:shadow-[0_0_30px_rgba(203,151,255,0.5)]"
                  : "bg-gradient-to-r from-[#6a37d4] to-[#ae8dff] text-white shadow-lg shadow-[#6a37d4]/30 hover:shadow-xl hover:shadow-[#6a37d4]/40"
              )}
            >
              Explore
            </Link>
            <Link
              to="/lucid"
              className={cn(
                "px-4 py-2 rounded-lg font-heading font-semibold text-sm tracking-wide transition-all duration-300 active:scale-95 flex items-center gap-1.5",
                isDark
                  ? "border border-[#cb97ff]/30 text-[#cb97ff] hover:bg-[#cb97ff]/10"
                  : "border border-[#6a37d4]/20 text-[#6a37d4] hover:bg-[#6a37d4]/5"
              )}
            >
              ✦ LUCID UI
            </Link>
          </div>

          {/* Bottom divider */}
          <div
            className={cn(
              "absolute bottom-0 left-0 right-0 h-[1px]",
              isDark
                ? "bg-gradient-to-r from-transparent via-[#cb97ff]/10 to-transparent"
                : "bg-gradient-to-r from-transparent via-[#6a37d4]/10 to-transparent"
            )}
          />
        </div>
      </nav>

      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 lg:pt-40 lg:pb-32 px-6 md:px-10 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="order-2 lg:order-1"
          >
            {/* Pill badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-medium tracking-widest uppercase mb-8",
                isDark
                  ? "border-[#40485d] bg-[#0f1930]/70 text-[#ff86c3] backdrop-blur-md"
                  : "border-[#ae8dff]/30 bg-white/50 text-[#6a37d4] backdrop-blur-md"
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Cognitive Layer V2.0 Live
            </motion.div>

            <h1
              className={cn(
                "font-heading text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]",
                isDark ? "text-white" : "text-[#2c2f31]"
              )}
            >
              The{" "}
              <span
                className={cn(
                  "italic",
                  isDark
                    ? "text-[#cb97ff] [text-shadow:0_0_30px_rgba(203,151,255,0.4)]"
                    : "text-[#6a37d4]"
                )}
              >
                Luminous
              </span>{" "}
              <br />
              Ether of AI
            </h1>

            <p
              className={cn(
                "text-lg max-w-lg mb-10 leading-relaxed",
                isDark ? "text-[#a3aac4]" : "text-[#595c5e]"
              )}
            >
              Experience machine intelligence through a high-clarity lens. LUCID renders 
              complex neural architectures into intuitive, ethereal interfaces. See exactly 
              how your AI thinks — memory, RAG, and context fusion in real time.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/chat"
                className={cn(
                  "inline-flex items-center gap-2 px-8 py-4 rounded-lg font-heading font-bold tracking-wide uppercase transition-all duration-300 hover:-translate-y-0.5 active:scale-95",
                  isDark
                    ? "bg-gradient-to-r from-[#cb97ff] to-[#b378ef] text-[#46007c] shadow-[0_0_30px_rgba(203,151,255,0.35)] hover:shadow-[0_0_45px_rgba(203,151,255,0.55)]"
                    : "bg-gradient-to-r from-[#6a37d4] to-[#ae8dff] text-white shadow-lg shadow-[#6a37d4]/25 hover:shadow-xl hover:shadow-[#6a37d4]/40"
                )}
              >
                Explore LUCID
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#features"
                className={cn(
                  "px-8 py-4 rounded-lg font-heading font-bold transition-all duration-300 hover:-translate-y-0.5",
                  isDark
                    ? "border border-[#40485d] text-[#cb97ff] hover:bg-[#192540]"
                    : "border border-[#6a37d4]/20 text-[#6a37d4] hover:bg-[#f5f7f9]"
                )}
              >
                View Documentation
              </a>
            </div>
          </motion.div>

          {/* Right: visual card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="order-1 lg:order-2 relative"
          >
            <div
              className={cn(
                "aspect-square rounded-3xl overflow-hidden shadow-2xl relative group",
                isDark
                  ? "bg-[#0f1930]/60 border border-[#192540]"
                  : "bg-white/40 border border-white/60"
              )}
              style={{ backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
            >
              {/* Animated pulsing orbs inside the card */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className={cn(
                    "w-40 h-40 rounded-full blur-2xl",
                    isDark ? "bg-[#cb97ff]/30" : "bg-[#6a37d4]/20"
                  )}
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.55, 0.3] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className={cn(
                    "w-60 h-60 rounded-full blur-3xl",
                    isDark ? "bg-[#2db7f2]/15" : "bg-[#a4d8ff]/25"
                  )}
                />
              </div>

              {/* Neural node visualization */}
              <div className="absolute inset-0 flex items-center justify-center">
                <NeuralViz isDark={isDark} />
              </div>

              <div
                className={cn(
                  "absolute inset-0",
                  isDark
                    ? "bg-gradient-to-tr from-[#cb97ff]/5 to-[#2db7f2]/10"
                    : "bg-gradient-to-tr from-[#6a37d4]/5 to-[#a4d8ff]/10"
                )}
              />
            </div>

            {/* Floating badge */}
            <motion.div
              initial={{ opacity: 0, rotate: 12, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 12, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className={cn(
                "absolute -top-5 -right-5 w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl rotate-12 hidden md:flex",
                isDark
                  ? "bg-[#0f1930]/80 border border-[#192540] backdrop-blur-xl"
                  : "bg-white/60 backdrop-blur-xl border border-white/80"
              )}
            >
              <Sparkles
                className={cn("w-8 h-8", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")}
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Comparison Section ────────────────────────────────────────────── */}
      <section
        id="features"
        className={cn(
          "py-24 transition-colors duration-500",
          isDark ? "bg-[#091328]/50" : "bg-[#eef1f3]/60"
        )}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={cn(
                "font-heading text-3xl lg:text-5xl font-bold tracking-tight mb-4",
                isDark ? "text-white" : "text-[#2c2f31]"
              )}
            >
              Evolution of Perspective
            </motion.h2>
            <p className={cn("max-w-2xl mx-auto", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
              Compare the clarity of traditional AI interfaces against the ethereal precision of
              the LUCID environment.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Baseline Mode Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={cn(
                "p-8 rounded-3xl border shadow-sm hover:shadow-md transition-shadow",
                isDark
                  ? "bg-[#0f1930]/60 border-[#40485d]/20 backdrop-blur-2xl"
                  : "bg-white/40 border-white/20 backdrop-blur-2xl"
              )}
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block",
                      isDark
                        ? "bg-[#192540] text-[#a3aac4]"
                        : "bg-[#e5e9eb] text-[#595c5e]"
                    )}
                  >
                    State 01
                  </span>
                  <h3
                    className={cn(
                      "font-heading text-2xl font-bold",
                      isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
                    )}
                  >
                    Baseline Mode
                  </h3>
                </div>
                <Code2 className={cn("w-6 h-6", isDark ? "text-[#6d758c]" : "text-[#abadaf]")} />
              </div>
              <div className="space-y-3 mb-8">
                {[100, 75, 85].map((w, i) => (
                  <div
                    key={i}
                    style={{ width: `${w}%` }}
                    className={cn(
                      "h-4 rounded-full",
                      isDark ? "bg-[#192540]" : "bg-[#e5e9eb]/70"
                    )}
                  />
                ))}
              </div>
              <p className={cn("text-sm italic", isDark ? "text-[#a3aac4]" : "text-[#747779]")}>
                Standard opaque processing with limited visibility into neural decision paths.
              </p>
            </motion.div>

            {/* LUCID Mode Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className={cn(
                "p-8 rounded-3xl border shadow-xl relative overflow-hidden group",
                isDark
                  ? "bg-[#0f1930]/60 border-[#cb97ff]/20 ring-1 ring-[#cb97ff]/10 backdrop-blur-2xl"
                  : "bg-white/40 border-[#6a37d4]/20 ring-1 ring-[#6a37d4]/10 backdrop-blur-2xl"
              )}
            >
              {/* Pulsing dot */}
              <div className="absolute top-4 right-4">
                <div
                  className={cn(
                    "w-2 h-2 rounded-full animate-pulse",
                    isDark ? "bg-[#cb97ff]" : "bg-[#6a37d4]"
                  )}
                />
              </div>
              <div className="flex justify-between items-start mb-10">
                <div>
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block text-white",
                      isDark
                        ? "bg-gradient-to-r from-[#cb97ff] to-[#b378ef]"
                        : "bg-gradient-to-r from-[#6a37d4] to-[#ae8dff]"
                    )}
                  >
                    State 02
                  </span>
                  <h3
                    className={cn(
                      "font-heading text-2xl font-bold",
                      isDark ? "text-[#cb97ff]" : "text-[#6a37d4]"
                    )}
                  >
                    LUCID Mode
                  </h3>
                </div>
                <Sparkles className={cn("w-6 h-6", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")} />
              </div>
              <div className="space-y-3 mb-8">
                {[100, 75, 85].map((w, i) => (
                  <div
                    key={i}
                    style={{ width: `${w}%` }}
                    className={cn(
                      "h-4 rounded-full relative overflow-hidden",
                      isDark ? "bg-[#cb97ff]/10" : "bg-[#6a37d4]/10"
                    )}
                  >
                    <motion.div
                      className={cn(
                        "absolute inset-0 rounded-full",
                        isDark
                          ? "bg-gradient-to-r from-[#cb97ff] to-[#b378ef] opacity-50"
                          : "bg-gradient-to-r from-[#6a37d4] to-[#ae8dff] opacity-40"
                      )}
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
                    />
                  </div>
                ))}
              </div>
              <p className={cn("text-sm font-medium", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
                Full spectrum transparency with real-time refraction of AI logic flows.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Intelligence Lab & Ethics ─────────────────────────────────────── */}
      <section id="about" className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Maker Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={cn(
              "group relative p-10 rounded-3xl border flex flex-col hover:-translate-y-2 transition-transform duration-500",
              isDark
                ? "bg-[#0f1930]/60 border-[#40485d]/20 backdrop-blur-2xl"
                : "bg-white/50 border-white/30 backdrop-blur-2xl shadow-sm"
            )}
          >
            <div
              className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-8",
                isDark ? "bg-[#cb97ff]/10" : "bg-[#6a37d4]/5"
              )}
            >
              <FlaskConical className={cn("w-8 h-8", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")} />
            </div>
            <span
              className={cn(
                "text-xs font-bold tracking-widest uppercase mb-4 font-heading",
                isDark ? "text-[#cb97ff]" : "text-[#6a37d4]"
              )}
            >
              The Maker
            </span>
            <h3
              className={cn(
                "font-heading text-3xl font-bold mb-6",
                isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
              )}
            >
              ADSC Studio Lab
            </h3>
            <p className={cn("leading-relaxed mb-8", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
              Dedicated to the research and development of hyper-legible AI models. Our lab 
              focuses on the intersection of human cognitive patterns and machine logic.
            </p>
            <div className="mt-auto">
              <span
                className={cn(
                  "flex items-center gap-2 font-bold text-sm",
                  isDark ? "text-[#cb97ff]" : "text-[#6a37d4]"
                )}
              >
                Learn our process <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </motion.div>

          {/* Auditor Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className={cn(
              "group relative p-10 rounded-3xl border flex flex-col hover:-translate-y-2 transition-transform duration-500",
              isDark
                ? "bg-[#0f1930]/60 border-[#40485d]/20 backdrop-blur-2xl"
                : "bg-white/50 border-white/30 backdrop-blur-2xl shadow-sm"
            )}
          >
            <div
              className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-8 overflow-hidden transition-all duration-300",
                isDark 
                  ? "bg-white/10 border border-white/5 shadow-[0_0_20px_rgba(255,255,255,0.05)]" 
                  : "bg-white border border-slate-200 shadow-sm"
              )}
            >
              <img
                src="/cuj_logo.png"
                alt="Central University of Jharkhand Logo"
                className="w-14 h-14 object-contain"
              />
            </div>
            <span
              className={cn(
                "text-xs font-bold tracking-widest uppercase mb-4 font-heading",
                isDark ? "text-[#2db7f2]" : "text-[#00628c]"
              )}
            >
              The Auditor
            </span>
            <h3
              className={cn(
                "font-heading text-3xl font-bold mb-6",
                isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
              )}
            >
              Central University of Jharkhand, Ranchi
            </h3>
            <p className={cn("leading-relaxed mb-8", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
              A premier Central University established in 2009 under the Central Universities Act.
              Located in Ranchi, Jharkhand, India — providing independent academic oversight
              and ethical validation of the LUCID system's research and deployment standards.
            </p>
            <div className="mt-auto">
              <span
                className={cn(
                  "flex items-center gap-2 font-bold text-sm",
                  isDark ? "text-[#2db7f2]" : "text-[#00628c]"
                )}
              >
                Visit cuj.ac.in <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Bento Grid ─────────────────────────────────────────────────────── */}
      <section id="documentation" className="max-w-7xl mx-auto px-6 md:px-10 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:h-[560px]">
          {/* Large left */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={cn(
              "md:col-span-2 rounded-3xl overflow-hidden relative p-8 flex flex-col justify-end min-h-[240px]",
              isDark
                ? "bg-[#0f1930]/70 border border-[#40485d]/20 backdrop-blur-2xl"
                : "bg-white/40 border border-white/30 backdrop-blur-2xl"
            )}
          >
            {/* Animated background orbs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <motion.div
                animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className={cn(
                  "absolute top-1/4 left-1/4 w-32 h-32 rounded-full blur-2xl",
                  isDark ? "bg-[#cb97ff]/15" : "bg-[#6a37d4]/8"
                )}
              />
              <motion.div
                animate={{ x: [15, -15, 15], y: [10, -10, 10] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className={cn(
                  "absolute bottom-1/4 right-1/4 w-24 h-24 rounded-full blur-xl",
                  isDark ? "bg-[#2db7f2]/15" : "bg-[#a4d8ff]/30"
                )}
              />
              {/* Mini neural nodes animation */}
              {[0,1,2,3,4].map((i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: 6 + (i % 3) * 3,
                    height: 6 + (i % 3) * 3,
                    left: `${15 + i * 17}%`,
                    top: `${20 + (i % 2) * 35}%`,
                    backgroundColor: isDark ? (i % 2 === 0 ? '#cb97ff' : '#2db7f2') : (i % 2 === 0 ? '#6a37d4' : '#00628c'),
                    boxShadow: `0 0 ${10 + i*3}px ${isDark ? (i % 2 === 0 ? '#cb97ff88' : '#2db7f288') : (i % 2 === 0 ? '#6a37d455' : '#00628c55')}`,
                  }}
                  animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
                />
              ))}
              {/* Connecting lines SVG */}
              <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.25 }}>
                {[["15%","20%","32%","55%"],["32%","55%","49%","20%"],["49%","20%","66%","55%"],["66%","55%","83%","20%"]].map(([x1,y1,x2,y2],idx) => (
                  <motion.line
                    key={idx}
                    x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={isDark ? "#cb97ff" : "#6a37d4"}
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.5, delay: idx * 0.3, repeat: Infinity, repeatDelay: 2 }}
                  />
                ))}
              </svg>
            </div>
            <h4
              className={cn(
                "font-heading text-2xl font-bold relative z-10",
                isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
              )}
            >
              Ethereal Processing
            </h4>
            <p className={cn("max-w-sm text-sm mt-2 relative z-10", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
              Watch neurons fire in real-time through our proprietary visual refraction engine.
            </p>
          </motion.div>

          {/* Neural Tokens */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className={cn(
              "rounded-3xl p-8 flex flex-col items-center justify-center text-center border relative overflow-hidden",
              isDark
                ? "bg-[#0f1930]/70 border-[#cb97ff]/10 backdrop-blur-2xl"
                : "bg-white/40 border-[#6a37d4]/10 backdrop-blur-2xl"
            )}
          >
            {/* Spinning orbit ring behind brain */}
            <div className="relative flex items-center justify-center mb-4">
              <motion.div
                className="absolute rounded-full border-2"
                style={{
                  width: 80, height: 80,
                  borderColor: isDark ? 'rgba(203,151,255,0.25)' : 'rgba(106,55,212,0.15)',
                  borderStyle: 'dashed',
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute rounded-full border"
                style={{
                  width: 55, height: 55,
                  borderColor: isDark ? 'rgba(45,183,242,0.2)' : 'rgba(0,98,140,0.12)',
                }}
                animate={{ rotate: -360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
              <div
                className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center relative z-10",
                  isDark ? "bg-[#cb97ff]/10" : "bg-[#6a37d4]/5"
                )}
              >
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Brain className={cn("w-8 h-8", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")} />
                </motion.div>
              </div>
            </div>
            <h4
              className={cn(
                "font-heading text-xl font-bold mb-2",
                isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
              )}
            >
              Neural Tokens
            </h4>
            <p className={cn("text-sm", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
              Precision tracking at the sub-atomic data layer.
            </p>
          </motion.div>

          {/* Infinite Scaling */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className={cn(
              "rounded-3xl p-8 flex flex-col justify-between border relative overflow-hidden",
              isDark
                ? "bg-[#0f1930]/70 border-[#40485d]/20 backdrop-blur-2xl"
                : "bg-white/40 border-white/30 backdrop-blur-2xl"
            )}
          >
            {/* Pulsing ring animation */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {[1,2,3].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute rounded-full border"
                  style={{
                    borderColor: isDark ? `rgba(203,151,255,${0.12 - ring*0.03})` : `rgba(106,55,212,${0.08 - ring*0.02})`,
                  }}
                  animate={{ scale: [ring * 0.5, ring * 1.2, ring * 0.5], opacity: [0.8, 0.2, 0.8] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: ring * 0.5 }}
                  initial={{ width: ring * 30, height: ring * 30 }}
                />
              ))}
            </div>
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Zap className={cn("w-8 h-8 relative z-10", isDark ? "text-[#cb97ff]" : "text-[#6a37d4]")} />
            </motion.div>
            <div>
              <h4
                className={cn(
                  "font-heading text-xl font-bold mb-1",
                  isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
                )}
              >
                Infinite Scaling
              </h4>
              <p className={cn("text-sm", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
                From desktop to planetary cloud clusters.
              </p>
            </div>
          </motion.div>

          {/* Collaborative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className={cn(
              "md:col-span-2 rounded-3xl p-8 flex items-center justify-between border relative overflow-hidden",
              isDark
                ? "bg-[#0f1930]/70 border-[#40485d]/20 backdrop-blur-2xl"
                : "bg-white/40 border-white/30 backdrop-blur-2xl"
            )}
          >
            {/* Animated wave lines in background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[0,1,2].map((idx) => (
                <motion.div
                  key={idx}
                  className="absolute h-px w-full"
                  style={{
                    top: `${30 + idx*20}%`,
                    background: isDark
                      ? `linear-gradient(90deg, transparent, rgba(203,151,255,0.15), rgba(45,183,242,0.15), transparent)`
                      : `linear-gradient(90deg, transparent, rgba(106,55,212,0.08), rgba(0,98,140,0.08), transparent)`,
                  }}
                  animate={{ scaleX: [0, 1, 0], x: ["-100%", "0%", "100%"] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: idx * 1.2 }}
                />
              ))}
            </div>
            <div className="max-w-xs relative z-10">
              <h4
                className={cn(
                  "font-heading text-2xl font-bold mb-2",
                  isDark ? "text-[#dee5ff]" : "text-[#2c2f31]"
                )}
              >
                Collaborative Intelligence
              </h4>
              <p className={cn("text-sm", isDark ? "text-[#a3aac4]" : "text-[#595c5e]")}>
                Shared glass workspaces for distributed AI teams.
              </p>
            </div>
            <div className="flex -space-x-3 relative z-10">
              {[
                { bg: isDark ? "bg-[#192540]" : "bg-[#e5e9eb]", delay: 0 },
                { bg: isDark ? "bg-[#cb97ff]/20" : "bg-[#ae8dff]/30", delay: 0.4 },
                { bg: isDark ? "bg-[#2db7f2]/20" : "bg-[#a4d8ff]/30", delay: 0.8 },
              ].map(({ bg, delay }, i) => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay }}
                  className={cn(
                    "w-10 h-10 rounded-full border-2",
                    bg,
                    isDark ? "border-[#060e20]" : "border-[#f5f7f9]"
                  )}
                >
                  <Network
                    className={cn(
                      "w-full h-full p-2",
                      isDark ? "text-[#a3aac4]" : "text-[#747779]"
                    )}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer
        className={cn(
          "w-full border-t transition-colors duration-500",
          isDark
            ? "bg-[#000000] border-[#192540]"
            : "bg-slate-50 border-slate-200"
        )}
      >
        <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-10 py-12 max-w-7xl mx-auto gap-6">
          <div className="flex flex-col gap-1 items-center md:items-start">
            <span
              className={cn(
                "font-heading font-bold text-xl tracking-tighter",
                isDark ? "text-white" : "text-slate-900"
              )}
            >
              LUCID
            </span>
            <span className={cn("text-sm", isDark ? "text-slate-500" : "text-slate-400")}>
              © 2024 LUCID Intelligence. Crafted for the Luminous Ether.
            </span>
          </div>

          <div className="flex gap-8">
            {["Maker", "Documentation", "Privacy", "Terms"].map((item) => (
              <a
                key={item}
                href="#"
                className={cn(
                  "text-sm transition-all opacity-80 hover:opacity-100",
                  isDark
                    ? "text-slate-500 hover:text-[#ff86c3]"
                    : "text-slate-500 hover:text-[#6a37d4] underline decoration-[#6a37d4]/20 underline-offset-4"
                )}
              >
                {item}
              </a>
            ))}
          </div>

          <div className={cn("text-sm", isDark ? "text-slate-500" : "text-slate-400")}>
            Designed &amp; Developed by{" "}
            <span
              className={cn(
                "font-heading font-semibold",
                isDark ? "text-[#cb97ff]" : "text-[#6a37d4]"
              )}
            >
              ADSC
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── Neural Viz Sub-component ─────────────────────────────────────────────────
function NeuralViz({ isDark }: { isDark: boolean }) {
  const nodes = [
    { x: "50%", y: "20%", size: 12, color: isDark ? "#cb97ff" : "#6a37d4", delay: 0 },
    { x: "25%", y: "45%", size: 9, color: isDark ? "#2db7f2" : "#00628c", delay: 0.3 },
    { x: "75%", y: "45%", size: 9, color: isDark ? "#ff86c3" : "#a02d70", delay: 0.6 },
    { x: "35%", y: "72%", size: 7, color: isDark ? "#cb97ff" : "#6a37d4", delay: 0.9 },
    { x: "65%", y: "72%", size: 7, color: isDark ? "#2db7f2" : "#00628c", delay: 1.2 },
  ];

  return (
    <div className="relative w-full h-full">
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.35 }}>
        {[
          ["50%", "20%", "25%", "45%"],
          ["50%", "20%", "75%", "45%"],
          ["25%", "45%", "35%", "72%"],
          ["75%", "45%", "65%", "72%"],
          ["25%", "45%", "65%", "72%"],
        ].map(([x1, y1, x2, y2], i) => (
          <motion.line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={isDark ? "#cb97ff" : "#6a37d4"}
            strokeWidth="1.5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity, repeatDelay: 3 }}
          />
        ))}
      </svg>
      {nodes.map((node, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: node.x,
            top: node.y,
            width: node.size,
            height: node.size,
            backgroundColor: node.color,
            transform: "translate(-50%, -50%)",
            boxShadow: `0 0 ${node.size * 2}px ${node.color}88`,
          }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: node.delay }}
        />
      ))}
    </div>
  );
}
