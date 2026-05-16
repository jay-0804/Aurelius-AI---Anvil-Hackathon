"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  History, ArrowRight, CheckCircle2, XCircle, Loader2,
  Clock, Hammer, Plus, ChevronLeft
} from "lucide-react";
import { useSession } from "@/lib/use-session";
import { StudioHeader } from "@/components/StudioHeader";
import { cn } from "@/lib/utils";

type WorkflowSummary = {
  id: string;
  status: string;
  user_input: string;
  created_at?: string;
  artifact_count?: number;
};

export default function AtelierHistoryPage() {
  const { authorized, resolving, displayName, photoURL } = useSession();
  const router = useRouter();
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    fetch(`${api}/api/workflows`)
      .then((r) => r.json())
      .then((data: unknown) => {
        const list = Array.isArray(data) ? data : [];
        setWorkflows(list as WorkflowSummary[]);
      })
      .catch(() => setWorkflows([]))
      .finally(() => setFetching(false));
  }, []);

  const statusIcon = (status: string) => {
    if (status === "completed") return <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />;
    if (status === "failed") return <XCircle className="w-4 h-4" style={{ color: "var(--danger)" }} />;
    if (status === "running") return <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--accent-2)" }} />;
    return <Clock className="w-4 h-4" style={{ color: "var(--text-3)" }} />;
  };

  if (resolving || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-3)" }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg" style={{ background: "var(--bg)" }}>
      <div className="orb w-96 h-96 top-0 right-0 opacity-30" style={{ background: "rgba(157,123,212,0.12)" }} />

      <StudioHeader toolName="Atelier" accent="var(--amethyst)" displayName={displayName} photoURL={photoURL} />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/atelier")} className="p-2 rounded-lg glass-sm glass-hover transition-all">
              <ChevronLeft className="w-4 h-4" style={{ color: "var(--text-2)" }} />
            </button>
            <div>
              <h1 className="text-xl font-display font-semibold" style={{ color: "var(--text-1)" }}>
                Build History
              </h1>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                Every venture Atelier has assembled for you
              </p>
            </div>
          </div>
          <button onClick={() => router.push("/atelier")} className="btn-primary px-4 py-2 text-sm">
            <Plus className="w-4 h-4" /> New Build
          </button>
        </div>

        {fetching ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-3)" }} />
          </div>
        ) : workflows.length === 0 ? (
          <div className="glass rounded-xl p-16 flex flex-col items-center justify-center text-center">
            <History className="w-12 h-12 mb-4" style={{ color: "var(--text-3)" }} />
            <p className="text-base font-semibold mb-2" style={{ color: "var(--text-2)" }}>No builds yet</p>
            <p className="text-sm mb-6" style={{ color: "var(--text-3)" }}>
              Commission your first venture to see it here
            </p>
            <button onClick={() => router.push("/atelier")} className="btn-primary px-5 py-2.5 text-sm">
              <Hammer className="w-4 h-4" /> Start Your First Build
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {workflows.map((wf, i) => (
              <motion.div
                key={wf.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => router.push(`/atelier?wf=${wf.id}`)}
                className="glass glass-hover rounded-xl p-4 flex items-center gap-4 cursor-pointer"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "rgba(157,123,212,0.1)", border: "1px solid var(--border)" }}
                >
                  {statusIcon(wf.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>
                    {wf.user_input}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span
                      className={cn(
                        "tag text-xs",
                        wf.status === "completed" && "tag-green",
                        wf.status === "failed" && "tag-red",
                        wf.status === "running" && "tag-amethyst",
                        !["completed", "failed", "running"].includes(wf.status) && "tag-slate"
                      )}
                    >
                      {wf.status}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                      {wf.id.slice(0, 8)}…
                    </span>
                    {wf.created_at && (
                      <span className="text-xs" style={{ color: "var(--text-3)" }}>
                        {new Date(wf.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" style={{ color: "var(--text-3)" }} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
