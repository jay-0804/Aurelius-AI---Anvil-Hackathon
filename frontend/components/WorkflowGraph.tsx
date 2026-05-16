"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { GraphNode } from "@/lib/api";
import {
  CheckCircle2, Circle, Loader2, XCircle, Cpu, Search,
  FileText, Megaphone, Code2, Activity, GitBranch, Zap, Globe
} from "lucide-react";

const agentIcons: Record<string, React.ElementType> = {
  planner: GitBranch,
  research: Search,
  product_manager: FileText,
  technical_architect: Code2,
  marketing: Megaphone,
  execution: Zap,
  website_generator: Globe,
  monitoring: Activity,
};

const agentColors: Record<string, string> = {
  planner: "#c9a86a",
  research: "#60d9fa",
  product_manager: "#a78bfa",
  technical_architect: "#34d399",
  marketing: "#fbbf24",
  execution: "#f472b6",
  website_generator: "#60d9fa",
  monitoring: "#fb923c",
};

export function WorkflowGraph({
  nodes,
  workflowStatus,
}: {
  nodes: GraphNode[];
  workflowStatus?: string;
}) {
  // Count by actual status from backend
  const completedCount = nodes.filter((n) => n.status === "completed").length;
  const runningCount = nodes.filter((n) => n.status === "running").length;
  const failedCount = nodes.filter((n) => n.status === "failed").length;
  const totalCount = nodes.length;

  // If workflow is done, treat all non-failed as completed for display
  const effectiveCompleted =
    workflowStatus === "completed" ? totalCount - failedCount : completedCount;
  const progress =
    totalCount > 0 ? Math.round((effectiveCompleted / totalCount) * 100) : 0;

  return (
    <div
      className="glass flex flex-col"
      style={{ minHeight: 400, height: "100%" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4" style={{ color: "var(--accent)" }} />
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-2)" }}
          >
            Agent Pipeline
          </span>
        </div>
        <span className="text-xs font-mono font-semibold" style={{ color: "var(--text-1)" }}>
          {effectiveCompleted}/{totalCount}
        </span>
      </div>

      {/* Progress bar */}
      <div className="px-4 pt-3 pb-1 shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs" style={{ color: "var(--text-3)" }}>
            {runningCount > 0
              ? "Running…"
              : workflowStatus === "completed"
              ? "All done"
              : workflowStatus === "failed"
              ? "Failed"
              : totalCount === 0
              ? "Waiting…"
              : "Queued"}
          </span>
          <span
            className="text-xs font-semibold"
            style={{
              color:
                workflowStatus === "completed"
                  ? "var(--success)"
                  : workflowStatus === "failed"
                  ? "var(--danger)"
                  : "var(--accent)",
            }}
          >
            {progress}%
          </span>
        </div>
        <div
          className="h-1.5 rounded-full overflow-hidden"
          style={{ background: "rgba(201,168,106,0.1)" }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background:
                workflowStatus === "completed"
                  ? "linear-gradient(90deg, var(--success), #22d3ee)"
                  : workflowStatus === "failed"
                  ? "var(--danger)"
                  : "linear-gradient(90deg, var(--accent), var(--accent-2, #a78bfa))",
            }}
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Node list — NO overflow scroll on graph */}
      <div className="flex-1 px-3 pb-3 pt-2 flex flex-col gap-1.5">
        {totalCount === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <Circle className="w-8 h-8 mb-2" style={{ color: "var(--text-3)" }} />
            <p className="text-xs" style={{ color: "var(--text-3)" }}>
              Agents appear when workflow starts
            </p>
          </div>
        ) : (
          nodes.map((node, i) => {
            const agentKey = node.agent || node.id;
            const AgentIcon = agentIcons[agentKey] || Cpu;
            const agentColor = agentColors[agentKey] || "var(--accent)";

            // Determine effective status — if workflow completed, mark pending as completed
            let effectiveStatus = node.status;
            if (
              workflowStatus === "completed" &&
              effectiveStatus === "pending"
            ) {
              effectiveStatus = "completed";
            }

            const isRunning = effectiveStatus === "running";
            const isComplete = effectiveStatus === "completed";
            const isFailed = effectiveStatus === "failed";

            const borderColor = isRunning
              ? "rgba(201,168,106,0.5)"
              : isComplete
              ? "rgba(52,211,153,0.3)"
              : isFailed
              ? "rgba(248,113,113,0.3)"
              : "var(--border)";

            const bgColor = isRunning
              ? "rgba(201,168,106,0.07)"
              : isComplete
              ? "rgba(52,211,153,0.05)"
              : isFailed
              ? "rgba(248,113,113,0.05)"
              : "transparent";

            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                className={isRunning ? "node-running" : ""}
                style={{
                  background: bgColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: 12,
                  padding: "10px 12px",
                  transition: "all 0.3s ease",
                }}
              >
                <div className="flex items-center gap-3">
                  {/* Icon */}
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: isComplete
                        ? "rgba(52,211,153,0.12)"
                        : `${agentColor}18`,
                      border: `1px solid ${
                        isComplete
                          ? "rgba(52,211,153,0.3)"
                          : `${agentColor}35`
                      }`,
                      flexShrink: 0,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <AgentIcon
                      style={{
                        width: 15,
                        height: 15,
                        color: isComplete ? "var(--success)" : agentColor,
                      }}
                    />
                  </div>

                  {/* Label */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      className="text-xs font-semibold truncate"
                      style={{ color: "var(--text-1)" }}
                    >
                      {node.label}
                    </p>
                    <p
                      className="text-xs mt-0.5 capitalize"
                      style={{ color: "var(--text-3)" }}
                    >
                      {agentKey.replace(/_/g, " ")}
                    </p>
                  </div>

                  {/* Status badge */}
                  <div className="shrink-0 flex items-center gap-1.5">
                    {isRunning && (
                      <>
                        <Loader2
                          className="animate-spin"
                          style={{ width: 14, height: 14, color: "var(--accent)" }}
                        />
                        <span
                          className="text-xs font-medium"
                          style={{ color: "var(--accent)" }}
                        >
                          running
                        </span>
                      </>
                    )}
                    {isComplete && (
                      <>
                        <CheckCircle2
                          style={{ width: 14, height: 14, color: "var(--success)" }}
                        />
                        <span
                          className="text-xs font-medium"
                          style={{ color: "var(--success)" }}
                        >
                          done
                        </span>
                      </>
                    )}
                    {isFailed && (
                      <>
                        <XCircle
                          style={{ width: 14, height: 14, color: "var(--danger)" }}
                        />
                        <span
                          className="text-xs font-medium"
                          style={{ color: "var(--danger)" }}
                        >
                          failed
                        </span>
                      </>
                    )}
                    {!isRunning && !isComplete && !isFailed && (
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          border: "2px solid var(--border)",
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Shimmer bar when running */}
                {isRunning && (
                  <div
                    className="mt-2 rounded-full overflow-hidden"
                    style={{ height: 2, background: "rgba(201,168,106,0.1)" }}
                  >
                    <div
                      className="h-full rounded-full progress-shimmer"
                      style={{ width: "100%" }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })
        )}

        {/* Completion banner */}
        <AnimatePresence>
          {workflowStatus === "completed" && totalCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: 4,
                padding: "10px 14px",
                borderRadius: 10,
                background: "rgba(52,211,153,0.08)",
                border: "1px solid rgba(52,211,153,0.25)",
                textAlign: "center",
              }}
            >
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--success)" }}
              >
                ✓ All {totalCount} agents completed
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
