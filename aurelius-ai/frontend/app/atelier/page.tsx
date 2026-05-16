"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Hammer, Send, AlertCircle, CheckCircle2,
  Globe, GitBranch, Terminal,
} from "lucide-react";
import Link from "next/link";
import { createWorkflow, getWorkflow, getWorkflowGraph, getTraces } from "@/lib/api";
import type { Workflow, GraphNode, TraceSpan } from "@/lib/api";
import { WorkflowGraph } from "@/components/WorkflowGraph";
import { ArtifactViewer } from "@/components/ArtifactViewer";
import { LiveLogs } from "@/components/LiveLogs";
import { ConfigStatusPanel } from "@/components/ConfigStatus";
import { StudioHeader } from "@/components/StudioHeader";
import { useWorkflowSocket } from "@/hooks/useWorkflowSocket";
import { useSession } from "@/lib/use-session";
import { cn } from "@/lib/utils";

const EXAMPLE_IDEAS = [
  "A SaaS platform for indie hackers to track their MRR across multiple products",
  "An AI-powered code review tool that learns your team's coding style",
  "A B2B marketplace connecting sustainable suppliers with eco-conscious brands",
  "A real-time collaboration tool for remote design teams with AI suggestions",
  "A micro-SaaS for restaurants to manage reservations with predictive no-show alerts",
];

export default function AtelierPage() {
  const { authorized, resolving, displayName, photoURL } = useSession();

  const [idea, setIdea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [traces, setTraces] = useState<TraceSpan[]>([]);
  const [activeTab, setActiveTab] = useState<"graph" | "logs" | "artifacts">("graph");
  const [charCount, setCharCount] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { events, connected } = useWorkflowSocket(workflowId);

  const poll = useCallback(async (id: string) => {
    try {
      const [wf, graph, tr] = await Promise.all([
        getWorkflow(id),
        getWorkflowGraph(id),
        getTraces(id),
      ]);
      setWorkflow(wf);
      setNodes(graph.nodes);
      setTraces(tr.traces);
      if (wf.status === "completed" || wf.status === "failed") {
        if (pollRef.current) clearInterval(pollRef.current);
      }
    } catch {
      /* ignore transient poll errors */
    }
  }, []);

  useEffect(() => {
    if (!workflowId) return;
    poll(workflowId);
    pollRef.current = setInterval(() => poll(workflowId), 1000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [workflowId, poll]);

  useEffect(() => {
    if (workflowId && events.length > 0) poll(workflowId);
  }, [events, workflowId, poll]);

  const handleSubmit = async () => {
    const trimmed = idea.trim();
    if (!trimmed || isLoading) return;
    setError(null);
    setIsLoading(true);
    setWorkflow(null);
    setNodes([]);
    setTraces([]);
    setWorkflowId(null);
    setActiveTab("graph");
    try {
      const result = await createWorkflow(trimmed);
      setWorkflowId(result.workflow_id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to start the build");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
  };

  const handleIdeaChange = (v: string) => {
    setIdea(v);
    setCharCount(v.length);
  };

  const isRunning = workflow?.status === "running";
  const isComplete = workflow?.status === "completed";
  const isFailed = workflow?.status === "failed";

  const completedNodes = isComplete
    ? nodes.length
    : nodes.filter((n) => n.status === "completed").length;
  const progress = nodes.length > 0 ? (completedNodes / nodes.length) * 100 : 0;

  if (resolving || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-royal-amethyst border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col" style={{ background: "var(--bg)" }}>
      <div className="orb w-[600px] h-[600px] top-[-20%] left-[-15%]" style={{ background: "rgba(157,123,212,0.07)" }} />
      <div className="orb w-[400px] h-[400px] bottom-[-10%] right-[-10%]" style={{ background: "rgba(201,168,106,0.05)" }} />

      <StudioHeader toolName="Atelier" accent="var(--amethyst)" displayName={displayName} photoURL={photoURL}>
        <Link
          href="/atelier/history"
          className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-all hover:text-royal-amethystSoft"
          style={{ color: "var(--text-2)", border: "1px solid var(--border)" }}
        >
          <Terminal className="w-3.5 h-3.5" /> History
        </Link>
        {workflowId && (
          <div className="hidden md:flex items-center gap-2 text-xs" style={{ color: "var(--text-2)" }}>
            <span className="font-mono opacity-60">{workflowId.slice(0, 8)}…</span>
            <span
              className={cn(
                "tag",
                isRunning && "tag-blue",
                isComplete && "tag-green",
                isFailed && "tag-red",
                !isRunning && !isComplete && !isFailed && "tag-slate"
              )}
            >
              {workflow?.status?.toUpperCase() || "QUEUED"}
            </span>
          </div>
        )}
      </StudioHeader>

      <div className="relative z-10 flex-1 flex flex-col p-4 md:p-6 gap-4 max-w-screen-2xl mx-auto w-full">
        {/* Config status */}
        <ConfigStatusPanel />

        {/* Idea input */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-5"
          style={{ boxShadow: "0 0 0 1px rgba(157,123,212,0.08), 0 24px 48px rgba(0,0,0,0.3)" }}
        >
          <div className="flex items-start gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-royal-amethyst/20 to-royal-gold/20 border border-royal-amethyst/20 flex items-center justify-center shrink-0">
              <Hammer className="w-5 h-5" style={{ color: "var(--amethyst)" }} />
            </div>
            <div>
              <p className="font-display text-xl font-semibold" style={{ color: "var(--text-1)" }}>
                Describe your idea
              </p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                Seven agents will plan, research, architect, code and market it — producing a GitHub repo, PRD, architecture, and launch assets.
              </p>
            </div>
          </div>

          <div className="relative">
            <textarea
              ref={textareaRef}
              value={idea}
              onChange={(e) => handleIdeaChange(e.target.value)}
              onKeyDown={handleKey}
              placeholder="e.g. A SaaS platform for indie hackers to track their MRR across multiple products with AI-powered insights…"
              className="w-full rounded-xl p-4 text-sm resize-none focus:outline-none transition-all"
              style={{
                background: "rgba(10,10,18,0.6)",
                border: "1px solid var(--border)",
                color: "var(--text-1)",
                caretColor: "var(--amethyst)",
                minHeight: "80px",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(157,123,212,0.4)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              rows={3}
            />
            <span
              className="absolute bottom-2 right-3 text-xs"
              style={{ color: charCount > 1800 ? "var(--warning)" : "var(--text-3)" }}
            >
              {charCount}/2000
            </span>
          </div>

          {/* Example chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {EXAMPLE_IDEAS.slice(0, 3).map((ex, i) => (
              <button
                key={i}
                onClick={() => {
                  setIdea(ex);
                  setCharCount(ex.length);
                  textareaRef.current?.focus();
                }}
                className="text-xs px-2.5 py-1 rounded-lg transition-all"
                style={{
                  background: "rgba(157,123,212,0.07)",
                  border: "1px solid var(--border)",
                  color: "var(--text-2)",
                }}
              >
                {ex.slice(0, 42)}…
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-xs" style={{ color: "var(--text-3)" }}>
              <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: "rgba(157,123,212,0.1)", color: "var(--text-2)" }}>⌘</kbd>
              {" + "}
              <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: "rgba(157,123,212,0.1)", color: "var(--text-2)" }}>↵</kbd>
              {" to begin"}
            </p>
            <button
              onClick={handleSubmit}
              disabled={isLoading || !idea.trim()}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Summoning agents…
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" /> Begin Build
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass px-4 py-3 flex items-start gap-2"
              style={{ border: "1px solid rgba(217,118,118,0.25)" }}
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--danger)" }} />
              <p className="text-sm" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workflow active area */}
        <AnimatePresence>
          {workflowId && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4"
            >
              {/* Status + Progress */}
              <div className="glass p-4" style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  className={isRunning ? "node-running" : ""}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: isComplete
                      ? "rgba(110,207,154,0.1)"
                      : isFailed
                      ? "rgba(217,118,118,0.1)"
                      : "rgba(157,123,212,0.1)",
                    border: `1px solid ${
                      isComplete
                        ? "rgba(110,207,154,0.35)"
                        : isFailed
                        ? "rgba(217,118,118,0.35)"
                        : "rgba(157,123,212,0.35)"
                    }`,
                  }}
                >
                  {isComplete ? (
                    <CheckCircle2 style={{ width: 16, height: 16, color: "var(--success)" }} />
                  ) : isFailed ? (
                    <AlertCircle style={{ width: 16, height: 16, color: "var(--danger)" }} />
                  ) : (
                    <Hammer style={{ width: 16, height: 16, color: "var(--amethyst)" }} />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span
                      className={cn(
                        "tag",
                        isRunning && "tag-blue",
                        isComplete && "tag-green",
                        isFailed && "tag-red",
                        !isRunning && !isComplete && !isFailed && "tag-slate"
                      )}
                    >
                      {workflow?.status?.toUpperCase() ?? "QUEUED"}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                      {workflowId.slice(0, 8)}…
                    </span>
                    {nodes.length > 0 && (
                      <span
                        className="text-xs font-semibold"
                        style={{ color: isComplete ? "var(--success)" : "var(--amethyst)" }}
                      >
                        {completedNodes}/{nodes.length} agents
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)", maxWidth: "100%" }}>
                    {workflow?.user_input ?? idea}
                  </p>
                </div>

                {nodes.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 6,
                      flexShrink: 0,
                      minWidth: 110,
                    }}
                  >
                    <span
                      className="text-xs font-bold"
                      style={{ color: isComplete ? "var(--success)" : "var(--amethyst)" }}
                    >
                      {Math.round(progress)}%
                    </span>
                    <div
                      style={{
                        width: 110,
                        height: 6,
                        borderRadius: 99,
                        overflow: "hidden",
                        background: "rgba(157,123,212,0.1)",
                      }}
                    >
                      <motion.div
                        style={{
                          height: "100%",
                          borderRadius: 99,
                          background: isComplete
                            ? "linear-gradient(90deg, var(--success), #22d3ee)"
                            : "linear-gradient(90deg, var(--amethyst), var(--gold))",
                        }}
                        initial={{ width: "0%" }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile tab switcher */}
              <div className="flex md:hidden gap-1 glass-sm p-1">
                {(["graph", "logs", "artifacts"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                    style={{
                      background: activeTab === tab ? "rgba(157,123,212,0.15)" : "transparent",
                      color: activeTab === tab ? "var(--amethyst)" : "var(--text-3)",
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* 3-column grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ height: 580 }}>
                <div
                  className={cn("md:block", activeTab !== "graph" && "hidden md:block")}
                  style={{ height: "100%", overflow: "hidden" }}
                >
                  <WorkflowGraph nodes={nodes} workflowStatus={workflow?.status} />
                </div>
                <div
                  className={cn("md:block", activeTab !== "logs" && "hidden md:block")}
                  style={{ height: "100%", overflow: "hidden" }}
                >
                  <LiveLogs events={events} traces={traces} connected={connected} />
                </div>
                <div
                  className={cn("md:block", activeTab !== "artifacts" && "hidden md:block")}
                  style={{ height: "100%", overflow: "hidden" }}
                >
                  <ArtifactViewer artifacts={workflow?.artifacts ?? []} workflowId={workflowId} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!workflowId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex-1 flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-royal-amethyst/10 to-royal-gold/10 border border-royal-amethyst/20 flex items-center justify-center mb-4">
              <Hammer className="w-8 h-8" style={{ color: "var(--text-3)" }} />
            </div>
            <p className="font-display text-xl mb-1" style={{ color: "var(--text-2)" }}>
              The workshop awaits
            </p>
            <p className="text-xs" style={{ color: "var(--text-3)" }}>
              Describe your idea above and seven agents will build it autonomously
            </p>
            <div className="flex items-center gap-6 mt-8">
              {[
                { icon: Globe, label: "GitHub Repo" },
                { icon: Sparkles, label: "PRD & Architecture" },
                { icon: GitBranch, label: "Marketing Assets" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-xl glass flex items-center justify-center">
                    <Icon className="w-4 h-4" style={{ color: "var(--amethyst)" }} />
                  </div>
                  <span className="text-xs" style={{ color: "var(--text-3)" }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
