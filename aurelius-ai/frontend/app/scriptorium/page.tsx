"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  BookOpen, Search, Sparkles, Send, FileText, Link2, Clock,
  Hash, Copy, Check, Download, AlertCircle, Settings2, Quote,
  ChevronRight, ScrollText,
} from "lucide-react";
import { StudioHeader } from "@/components/StudioHeader";
import { useSession } from "@/lib/use-session";
import { runResearch } from "@/lib/api";
import type { ResearchResult } from "@/lib/api";

const FORMATS = ["Detailed Analysis", "Summary Only", "Bullet Points", "Executive Summary"];
const TIME_FILTERS = ["Any Time", "Past Week", "Past Month", "Past Year"];

const EXAMPLE_TOPICS = [
  "Latest breakthroughs in CRISPR gene editing",
  "How effective are modern carbon capture technologies?",
  "The state of small-modular-reactor nuclear power",
  "Emerging treatments for early-stage Alzheimer's disease",
  "How is AI changing drug discovery in 2025?",
];

const PROGRESS_STEPS = [
  "Summoning the Researcher agent…",
  "Gathering evidence from across the web…",
  "Cross-checking and weighing sources…",
  "The Writer agent is composing your briefing…",
  "Finishing the manuscript…",
];

export default function ScriptoriumPage() {
  const { authorized, resolving, displayName, photoURL } = useSession();

  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState(FORMATS[0]);
  const [depth, setDepth] = useState(3);
  const [timeFilter, setTimeFilter] = useState(TIME_FILTERS[0]);
  const [citations, setCitations] = useState(true);
  const [relatedTopics, setRelatedTopics] = useState(true);
  const [showSettings, setShowSettings] = useState(true);

  const [loading, setLoading] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [copied, setCopied] = useState(false);

  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startProgress = () => {
    setProgressStep(0);
    progressTimer.current = setInterval(() => {
      setProgressStep((s) => Math.min(s + 1, PROGRESS_STEPS.length - 1));
    }, 1600);
  };
  const stopProgress = () => {
    if (progressTimer.current) clearInterval(progressTimer.current);
    progressTimer.current = null;
  };

  const handleResearch = async () => {
    const t = topic.trim();
    if (t.length < 3 || loading) return;
    setError(null);
    setResult(null);
    setLoading(true);
    startProgress();
    try {
      const res = await runResearch(t, {
        response_format: format,
        depth,
        citations,
        related_topics: relatedTopics,
        time_filter: timeFilter,
      });
      setResult(res);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Research failed";
      setError(
        msg.includes("TAVILY") || msg.includes("GROQ") || msg.includes("required")
          ? `${msg} — add the missing key to backend/.env and restart the backend.`
          : msg
      );
    } finally {
      stopProgress();
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.briefing);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const md = `# Research Briefing: ${result.topic}\n\n${result.briefing}\n\n---\n\n## Sources\n\n${result.sources
      .map((s) => `${s.index}. [${s.title}](${s.url})`)
      .join("\n")}\n`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scriptorium-briefing-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (resolving || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-royal-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col" style={{ background: "var(--bg)" }}>
      <div className="orb w-[560px] h-[560px] top-[-20%] right-[-14%]" style={{ background: "rgba(201,168,106,0.08)" }} />
      <div className="orb w-[420px] h-[420px] bottom-[-12%] left-[-10%]" style={{ background: "rgba(157,123,212,0.05)" }} />

      <StudioHeader toolName="Scriptorium" accent="var(--gold)" displayName={displayName} photoURL={photoURL} />

      <main className="relative z-10 flex-1 max-w-screen-2xl mx-auto w-full px-4 md:px-6 py-6">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-6 flex items-start gap-3"
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "rgba(201,168,106,0.12)", border: "1px solid rgba(201,168,106,0.3)" }}
          >
            <BookOpen className="w-6 h-6" style={{ color: "var(--gold)" }} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold" style={{ color: "var(--text-1)" }}>
              The Scriptorium
            </h1>
            <p className="text-sm" style={{ color: "var(--text-2)" }}>
              Pose a question — the Researcher and Writer agents return a structured, cited briefing.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          {/* ---- Main column ---- */}
          <div className="space-y-5">
            {/* Query card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="glass p-5"
              style={{ boxShadow: "0 0 0 1px rgba(201,168,106,0.1)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Search className="w-4 h-4" style={{ color: "var(--gold)" }} />
                <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                  Your research question
                </p>
              </div>
              <textarea
                ref={textareaRef}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleResearch();
                }}
                placeholder="e.g. What are the latest developments in quantum error correction?"
                rows={3}
                className="w-full rounded-xl p-4 text-sm resize-none focus:outline-none transition-all"
                style={{
                  background: "rgba(10,10,18,0.6)",
                  border: "1px solid var(--border)",
                  color: "var(--text-1)",
                  caretColor: "var(--gold)",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,106,0.4)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />

              {/* Example chips */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {EXAMPLE_TOPICS.slice(0, 3).map((ex) => (
                  <button
                    key={ex}
                    onClick={() => {
                      setTopic(ex);
                      textareaRef.current?.focus();
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg transition-all"
                    style={{
                      background: "rgba(201,168,106,0.07)",
                      border: "1px solid var(--border)",
                      color: "var(--text-2)",
                    }}
                  >
                    {ex}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 mt-4">
                <button
                  onClick={handleResearch}
                  disabled={loading || topic.trim().length < 3}
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      Researching…
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Begin Research
                    </>
                  )}
                </button>
                <span className="text-xs" style={{ color: "var(--text-3)" }}>
                  ⌘/Ctrl + Enter
                </span>
              </div>
            </motion.div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="glass p-4 flex items-start gap-3"
                  style={{ border: "1px solid rgba(217,118,118,0.3)" }}
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--danger)" }} />
                  <div>
                    <p className="text-sm font-medium" style={{ color: "var(--danger)" }}>
                      Research could not be completed
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-2)" }}>
                      {error}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Loading state */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center node-running"
                        style={{ background: "rgba(201,168,106,0.12)", border: "1px solid rgba(201,168,106,0.3)" }}>
                        <ScrollText className="w-5 h-5" style={{ color: "var(--gold)" }} />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                        {PROGRESS_STEPS[progressStep]}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-3)" }}>
                        Step {progressStep + 1} of {PROGRESS_STEPS.length}
                      </p>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(201,168,106,0.1)" }}>
                    <div
                      className="h-full progress-shimmer rounded-full transition-all duration-700"
                      style={{ width: `${((progressStep + 1) / PROGRESS_STEPS.length) * 100}%` }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result */}
            <AnimatePresence>
              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="glass overflow-hidden"
                  style={{ boxShadow: "0 0 0 1px rgba(201,168,106,0.1)" }}
                >
                  {/* Briefing header */}
                  <div
                    className="px-5 py-4 flex items-center justify-between flex-wrap gap-3"
                    style={{ borderBottom: "1px solid var(--border)", background: "rgba(201,168,106,0.04)" }}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: "var(--gold)" }} />
                      <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                        Research Briefing
                      </span>
                      <span className="tag tag-gold">{result.metrics.format}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
                        style={{
                          background: copied ? "rgba(110,207,154,0.1)" : "rgba(201,168,106,0.08)",
                          border: `1px solid ${copied ? "rgba(110,207,154,0.3)" : "var(--border)"}`,
                          color: copied ? "var(--success)" : "var(--text-2)",
                        }}
                      >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
                        style={{ background: "rgba(201,168,106,0.08)", border: "1px solid var(--border)", color: "var(--text-2)" }}
                      >
                        <Download className="w-3 h-3" /> Markdown
                      </button>
                    </div>
                  </div>

                  {/* Topic line */}
                  <div className="px-5 pt-4">
                    <div className="flex items-start gap-2">
                      <Quote className="w-4 h-4 mt-1 shrink-0" style={{ color: "var(--gold)", opacity: 0.6 }} />
                      <p className="font-display text-xl" style={{ color: "var(--text-1)" }}>
                        {result.topic}
                      </p>
                    </div>
                    <div className="rule-gold mt-3" />
                  </div>

                  {/* Briefing body */}
                  <div className="px-5 py-4 prose-royal">
                    <ReactMarkdown>{result.briefing}</ReactMarkdown>
                  </div>

                  {/* Sources */}
                  {result.sources.length > 0 && (
                    <div className="px-5 pb-5">
                      <div className="rule-gold mb-4" />
                      <div className="flex items-center gap-2 mb-3">
                        <Link2 className="w-4 h-4" style={{ color: "var(--gold)" }} />
                        <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                          Sources ({result.sources.length})
                        </span>
                      </div>
                      <div className="space-y-2">
                        {result.sources.map((s) => (
                          <a
                            key={s.index}
                            href={s.url || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-sm glass-hover p-3 flex items-start gap-3 group"
                          >
                            <span
                              className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-semibold shrink-0"
                              style={{ background: "rgba(201,168,106,0.12)", color: "var(--gold)" }}
                            >
                              {s.index}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium truncate" style={{ color: "var(--text-1)" }}>
                                {s.title}
                              </p>
                              <p className="text-xs mt-0.5 line-clamp-2" style={{ color: "var(--text-3)" }}>
                                {s.snippet}
                              </p>
                            </div>
                            <ChevronRight
                              className="w-3.5 h-3.5 mt-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ color: "var(--gold)" }}
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Empty state */}
            {!result && !loading && !error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass p-8 text-center"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(201,168,106,0.1)", border: "1px solid rgba(201,168,106,0.22)" }}
                >
                  <BookOpen className="w-6 h-6" style={{ color: "var(--gold)" }} />
                </div>
                <p className="font-display text-xl mb-1" style={{ color: "var(--text-1)" }}>
                  The desk is ready
                </p>
                <p className="text-sm mb-5" style={{ color: "var(--text-2)" }}>
                  Enter a question above, or try one of these:
                </p>
                <div className="flex flex-col gap-2 max-w-md mx-auto">
                  {EXAMPLE_TOPICS.slice(2).map((ex) => (
                    <button
                      key={ex}
                      onClick={() => {
                        setTopic(ex);
                        textareaRef.current?.focus();
                      }}
                      className="text-xs px-3 py-2 rounded-lg text-left transition-all glass-hover flex items-center gap-2"
                      style={{ border: "1px solid var(--border)", color: "var(--text-2)" }}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" style={{ color: "var(--gold)" }} />
                      {ex}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* ---- Settings sidebar ---- */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass p-5"
            >
              <button
                onClick={() => setShowSettings((v) => !v)}
                className="w-full flex items-center justify-between mb-1"
              >
                <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                  <Settings2 className="w-4 h-4" style={{ color: "var(--gold)" }} />
                  Briefing Settings
                </span>
                <ChevronRight
                  className="w-4 h-4 transition-transform"
                  style={{ color: "var(--text-3)", transform: showSettings ? "rotate(90deg)" : "none" }}
                />
              </button>

              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-4">
                      {/* Format */}
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--text-2)" }}>
                          Output format
                        </label>
                        <select
                          value={format}
                          onChange={(e) => setFormat(e.target.value)}
                          className="w-full text-xs rounded-lg px-3 py-2 focus:outline-none"
                          style={{
                            background: "rgba(10,10,18,0.6)",
                            border: "1px solid var(--border)",
                            color: "var(--text-1)",
                          }}
                        >
                          {FORMATS.map((f) => (
                            <option key={f} value={f} style={{ background: "#14121f" }}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Depth */}
                      <div>
                        <label className="text-xs font-medium flex items-center justify-between mb-1.5" style={{ color: "var(--text-2)" }}>
                          <span>Research depth</span>
                          <span style={{ color: "var(--gold)" }}>{depth}</span>
                        </label>
                        <input
                          type="range"
                          min={1}
                          max={5}
                          value={depth}
                          onChange={(e) => setDepth(Number(e.target.value))}
                          className="w-full accent-royal-gold"
                          style={{ accentColor: "var(--gold)" }}
                        />
                        <div className="flex justify-between text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                          <span>Quick</span>
                          <span>Thorough</span>
                        </div>
                      </div>

                      {/* Time filter */}
                      <div>
                        <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--text-2)" }}>
                          Time range
                        </label>
                        <select
                          value={timeFilter}
                          onChange={(e) => setTimeFilter(e.target.value)}
                          className="w-full text-xs rounded-lg px-3 py-2 focus:outline-none"
                          style={{
                            background: "rgba(10,10,18,0.6)",
                            border: "1px solid var(--border)",
                            color: "var(--text-1)",
                          }}
                        >
                          {TIME_FILTERS.map((t) => (
                            <option key={t} value={t} style={{ background: "#14121f" }}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Toggles */}
                      <div className="space-y-2">
                        {[
                          { label: "Inline citations", value: citations, set: setCitations },
                          { label: "Suggest related topics", value: relatedTopics, set: setRelatedTopics },
                        ].map(({ label, value, set }) => (
                          <button
                            key={label}
                            onClick={() => set(!value)}
                            className="w-full flex items-center justify-between text-xs py-1.5"
                          >
                            <span style={{ color: "var(--text-2)" }}>{label}</span>
                            <span
                              className="w-9 h-5 rounded-full p-0.5 transition-all"
                              style={{
                                background: value ? "var(--gold)" : "rgba(107,101,87,0.4)",
                              }}
                            >
                              <span
                                className="block w-4 h-4 rounded-full bg-white transition-transform"
                                style={{ transform: value ? "translateX(16px)" : "none" }}
                              />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Metrics */}
            {result && (
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass p-5"
              >
                <p className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--text-1)" }}>
                  <Hash className="w-4 h-4" style={{ color: "var(--gold)" }} />
                  Briefing Metrics
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Clock, label: "Time", value: `${result.metrics.elapsed_seconds}s` },
                    { icon: Link2, label: "Sources", value: result.metrics.sources_found },
                    { icon: FileText, label: "Words", value: result.metrics.word_count },
                    { icon: Search, label: "Depth", value: `${result.metrics.depth}/5` },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="glass-sm p-3"
                    >
                      <Icon className="w-3.5 h-3.5 mb-1" style={{ color: "var(--gold)" }} />
                      <p className="text-lg font-semibold" style={{ color: "var(--text-1)" }}>
                        {value}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-3)" }}>
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* About card */}
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="glass p-5"
            >
              <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-1)" }}>
                How Scriptorium works
              </p>
              <div className="space-y-2.5">
                {[
                  { n: "1", t: "Researcher agent", d: "Searches the live web for fresh, relevant evidence." },
                  { n: "2", t: "Writer agent", d: "Synthesises the evidence into your chosen format." },
                ].map(({ n, t, d }) => (
                  <div key={n} className="flex gap-2.5">
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-semibold shrink-0"
                      style={{ background: "rgba(201,168,106,0.12)", color: "var(--gold)" }}
                    >
                      {n}
                    </span>
                    <div>
                      <p className="text-xs font-medium" style={{ color: "var(--text-1)" }}>
                        {t}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-3)" }}>
                        {d}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center py-6 px-6" style={{ borderTop: "1px solid var(--border)" }}>
        <p className="text-xs" style={{ color: "var(--text-3)" }}>
          Scriptorium — a tool of Aurelius AI
        </p>
      </footer>
    </div>
  );
}
