"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

type ConfigStatus = {
  ready: boolean;
  missing_required: string[];
  missing?: string[];
  required: { env: string; configured: boolean; purpose: string }[];
  database?: { ok: boolean; error?: string };
  redis?: { ok: boolean; error?: string };
};

export function ConfigStatusPanel() {
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    fetch(`${api}/api/config/status`)
      .then(r => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  if (!status) return null;

  const missing = status.missing_required || status.missing || [];

  if (status.ready) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs"
        style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", color: "var(--success)" }}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span className="font-medium">All systems operational</span>
        <span style={{ color: "rgba(52,211,153,0.6)" }}>— Backend connected, all API keys configured</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid rgba(251,191,36,0.2)", background: "rgba(251,191,36,0.04)" }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: "var(--warning)" }} />
        <div className="flex-1 min-w-0">
          <span className="text-xs font-semibold" style={{ color: "var(--warning)" }}>
            {missing.length} API key{missing.length !== 1 ? "s" : ""} missing
          </span>
          <span className="text-xs ml-2" style={{ color: "rgba(251,191,36,0.6)" }}>
            — click to see setup guide
          </span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "var(--warning)" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "var(--warning)" }} />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4" style={{ borderTop: "1px solid rgba(251,191,36,0.1)" }}>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {missing.map(k => (
                  <div key={k} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.15)" }}>
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--warning)" }} />
                    <code className="text-xs font-mono" style={{ color: "var(--warning)" }}>{k}</code>
                  </div>
                ))}
              </div>
              {status.database && !status.database.ok && (
                <p className="text-xs mt-2" style={{ color: "var(--danger)" }}>
                  ✗ Database: {status.database.error || "not connected"}
                </p>
              )}
              <div className="mt-3 flex items-center gap-3">
                <p className="text-xs" style={{ color: "rgba(251,191,36,0.6)" }}>
                  See <code className="text-xs" style={{ color: "var(--warning)" }}>GPT_SETUP_MASTER.md</code> for free API key setup
                </p>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs transition-opacity hover:opacity-80"
                  style={{ color: "var(--accent)" }}
                >
                  <ExternalLink className="w-3 h-3" /> Docs
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
