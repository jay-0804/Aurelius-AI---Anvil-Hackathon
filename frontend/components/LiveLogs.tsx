"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LiveEvent } from "@/hooks/useWorkflowSocket";
import type { TraceSpan } from "@/lib/api";
import { Terminal, Wifi, WifiOff, Clock, ChevronRight, ChevronDown } from "lucide-react";

const eventColors: Record<string, string> = {
  "workflow.created": "#c9a86a",
  "workflow.started": "#60d9fa",
  "agent.start": "#a78bfa",
  "agent.complete": "#34d399",
  "agent.failed": "#f87171",
  "task.started": "#fbbf24",
  "task.completed": "#34d399",
  "artifact.created": "#f472b6",
  connected: "#34d399",
  "workflow.complete": "#34d399",
  "workflow.failed": "#f87171",
};

function EventRow({ ev }: { ev: LiveEvent }) {
  const [expanded, setExpanded] = useState(false);
  const color = eventColors[ev.type] || "var(--text-2)";
  const hasPayload = ev.payload && Object.keys(ev.payload).length > 0;

  return (
    <div style={{ borderRadius: 8, overflow: "hidden", background: "rgba(5,8,16,0.4)", border: "1px solid var(--border)" }}>
      <button
        onClick={() => hasPayload && setExpanded(!expanded)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          padding: "6px 10px", textAlign: "left",
          cursor: hasPayload ? "pointer" : "default", background: "none", border: "none",
        }}
      >
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontFamily: "JetBrains Mono, monospace", color, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {ev.type}
        </span>
        {ev.payload?.agent ? (
          <span style={{ fontSize: 11, color: "var(--text-3)", flexShrink: 0 }}>{String(ev.payload.agent)}</span>
        ) : null}
        {hasPayload && (
          expanded
            ? <ChevronDown style={{ width: 12, height: 12, color: "var(--text-3)", flexShrink: 0 }} />
            : <ChevronRight style={{ width: 12, height: 12, color: "var(--text-3)", flexShrink: 0 }} />
        )}
      </button>
      {expanded && hasPayload && (
        <div style={{ padding: "0 10px 8px" }}>
          <pre style={{
            fontSize: 10, background: "rgba(5,8,16,0.6)", borderRadius: 6,
            padding: "8px 10px", color: "var(--text-2)", overflowX: "auto", margin: 0,
            fontFamily: "JetBrains Mono, monospace",
          }}>
            {JSON.stringify(ev.payload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function TraceRow({ trace }: { trace: TraceSpan }) {
  const [expanded, setExpanded] = useState(false);
  const isOk = trace.status === "ok";
  const hasTools = (trace.tool_calls?.length ?? 0) > 0;

  return (
    <div style={{ borderRadius: 8, overflow: "hidden", background: "rgba(5,8,16,0.3)", border: "1px solid var(--border)" }}>
      <button
        onClick={() => hasTools && setExpanded(!expanded)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          padding: "6px 10px", textAlign: "left",
          cursor: hasTools ? "pointer" : "default", background: "none", border: "none",
        }}
      >
        <span style={{ fontSize: 10, fontFamily: "monospace", color: isOk ? "var(--success)" : "var(--warning)", flexShrink: 0, width: 44 }}>
          [{trace.status}]
        </span>
        <span style={{ fontSize: 11, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text-2)", fontFamily: "monospace" }}>
          {trace.name}
        </span>
        {trace.duration_ms != null && (
          <span style={{ fontSize: 10, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
            <Clock style={{ width: 10, height: 10 }} />{trace.duration_ms}ms
          </span>
        )}
      </button>
      {expanded && hasTools && (
        <div style={{ padding: "0 10px 8px", display: "flex", flexDirection: "column", gap: 3 }}>
          {trace.tool_calls!.map((tc, j) => (
            <div key={j} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 5, background: "rgba(201,168,106,0.05)" }}>
              <span style={{ color: "var(--text-3)", fontSize: 10 }}>└</span>
              <span style={{ fontSize: 11, fontFamily: "monospace", color: "var(--accent)" }}>{tc.tool}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LiveLogs({
  events,
  traces,
  connected,
}: {
  events: LiveEvent[];
  traces: TraceSpan[];
  connected: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"events" | "traces">("events");
  const [autoScroll, setAutoScroll] = useState(true);

  const displayEvents = events.filter((e) => e.type !== "ping");

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayEvents.length, traces.length, autoScroll]);

  return (
    <div className="glass" style={{ minHeight: 400, height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Terminal style={{ width: 16, height: 16, color: "var(--accent)" }} />
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-2)" }}>
            Live Console
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {connected
            ? <Wifi style={{ width: 13, height: 13, color: "var(--success)" }} />
            : <WifiOff style={{ width: 13, height: 13, color: "var(--text-3)" }} />
          }
          <span style={{ fontSize: 11, color: connected ? "var(--success)" : "var(--text-3)" }}>
            {connected ? "Live" : "Offline"}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        {(["events", "traces"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "4px 10px", borderRadius: 7, fontSize: 11, fontWeight: 500,
              cursor: "pointer", background: tab === t ? "rgba(201,168,106,0.12)" : "transparent",
              border: `1px solid ${tab === t ? "rgba(201,168,106,0.3)" : "transparent"}`,
              color: tab === t ? "var(--accent)" : "var(--text-3)",
              textTransform: "capitalize",
            }}
          >
            {t} ({t === "events" ? displayEvents.length : traces.length})
          </button>
        ))}
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          style={{
            marginLeft: "auto", padding: "3px 8px", borderRadius: 6, fontSize: 10,
            cursor: "pointer", fontWeight: 500,
            background: autoScroll ? "rgba(201,168,106,0.08)" : "transparent",
            border: "1px solid var(--border)",
            color: autoScroll ? "var(--accent)" : "var(--text-3)",
          }}
        >
          {autoScroll ? "↓ Auto" : "Manual"}
        </button>
      </div>

      {/* Scrollable log content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 4, minHeight: 0 }}>
        {tab === "events" ? (
          displayEvents.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 80 }}>
              <p style={{ fontSize: 12, color: "var(--text-3)" }}>
                {connected ? "Waiting for events…" : "Not connected to backend"}
              </p>
            </div>
          ) : (
            displayEvents.map((ev, i) => (
              <EventRow key={`${ev.type}-${i}`} ev={ev} />
            ))
          )
        ) : (
          traces.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 80 }}>
              <p style={{ fontSize: 12, color: "var(--text-3)" }}>No traces yet</p>
            </div>
          ) : (
            traces.map((t) => <TraceRow key={t.id} trace={t} />)
          )
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
