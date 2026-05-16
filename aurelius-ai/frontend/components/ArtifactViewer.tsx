"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import type { Artifact } from "@/lib/api";
import {
  ExternalLink, FileText, Code2, Megaphone, GitBranch,
  Activity, Copy, Check, Globe, Download, Eye, Search
} from "lucide-react";

const artifactConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  prd: { icon: FileText, color: "#c9a86a", label: "PRD" },
  architecture: { icon: Code2, color: "#34d399", label: "Architecture" },
  marketing: { icon: Megaphone, color: "#fbbf24", label: "Marketing" },
  github_repo: { icon: GitBranch, color: "#a78bfa", label: "GitHub" },
  monitoring: { icon: Activity, color: "#fb923c", label: "Monitoring" },
  website: { icon: Globe, color: "#60d9fa", label: "Website" },
  research_report: { icon: Search, color: "#818cf8", label: "Research" },
  sql_schema: { icon: Code2, color: "#34d399", label: "Schema" },
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      title="Copy"
      style={{
        display: "flex", alignItems: "center", gap: 4,
        padding: "4px 10px", borderRadius: 8, cursor: "pointer",
        fontSize: 11, fontWeight: 500,
        background: copied ? "rgba(52,211,153,0.1)" : "rgba(201,168,106,0.08)",
        border: `1px solid ${copied ? "rgba(52,211,153,0.3)" : "rgba(201,168,106,0.2)"}`,
        color: copied ? "var(--success)" : "var(--text-2)",
        transition: "all 0.2s",
      }}
    >
      {copied ? <Check style={{ width: 12, height: 12 }} /> : <Copy style={{ width: 12, height: 12 }} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function GithubCard({ content }: { content: string }) {
  let parsed: Record<string, unknown> = {};
  try { parsed = JSON.parse(content); } catch { /* raw */ }

  const repoUrl = parsed.repo_url as string;
  const repoName = parsed.repo_name as string;
  const issues = parsed.issues as { title: string; url: string; number: number }[] | undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {repoUrl && (
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
            borderRadius: 12, textDecoration: "none",
            background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.25)",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(167,139,250,0.14)")}
          onMouseLeave={e => (e.currentTarget.style.background = "rgba(167,139,250,0.08)")}
        >
          <div style={{ width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(167,139,250,0.15)", border: "1px solid rgba(167,139,250,0.3)", flexShrink: 0 }}>
            <GitBranch style={{ width: 18, height: 18, color: "#a78bfa" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-1)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {repoName || "Repository Created"}
            </p>
            <p style={{ fontSize: 12, color: "#a78bfa", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {repoUrl}
            </p>
          </div>
          <ExternalLink style={{ width: 16, height: 16, color: "#a78bfa", flexShrink: 0 }} />
        </a>
      )}

      {issues && issues.length > 0 && (
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
            Auto-created Issues ({issues.length})
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {issues.map((issue) => (
              <a
                key={issue.number}
                href={issue.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
                  borderRadius: 8, textDecoration: "none",
                  background: "rgba(201,168,106,0.05)", border: "1px solid var(--border)",
                  transition: "all 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(201,168,106,0.3)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
              >
                <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "monospace", flexShrink: 0 }}>#{issue.number}</span>
                <span style={{ fontSize: 13, color: "var(--text-1)", flex: 1 }}>{issue.title}</span>
                <ExternalLink style={{ width: 12, height: 12, color: "var(--text-3)", flexShrink: 0 }} />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WebsiteArtifact({ content }: { content: string }) {
  const [showPreview, setShowPreview] = useState(false);

  // Check if content is HTML
  const isHtml = content.trim().startsWith("<!DOCTYPE") || content.trim().startsWith("<html");

  // Extract github URL if appended at end
  const urlMatch = content.match(/\*\*Preview URL:\*\*\s*(https?:\/\/\S+)/);
  const previewUrl = urlMatch ? urlMatch[1] : null;

  const htmlContent = urlMatch
    ? content.slice(0, content.indexOf("\n\n**Preview URL")).trim()
    : content;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {previewUrl && (
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
            borderRadius: 10, textDecoration: "none",
            background: "rgba(96,217,250,0.08)", border: "1px solid rgba(96,217,250,0.25)",
          }}
        >
          <Globe style={{ width: 16, height: 16, color: "#60d9fa", flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: "#60d9fa", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{previewUrl}</span>
          <ExternalLink style={{ width: 14, height: 14, color: "#60d9fa" }} />
        </a>
      )}

      {isHtml && (
        <button
          onClick={() => setShowPreview(!showPreview)}
          style={{
            display: "flex", alignItems: "center", gap: 8, padding: "8px 14px",
            borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500,
            background: showPreview ? "rgba(96,217,250,0.12)" : "rgba(201,168,106,0.08)",
            border: `1px solid ${showPreview ? "rgba(96,217,250,0.3)" : "rgba(201,168,106,0.2)"}`,
            color: showPreview ? "#60d9fa" : "var(--text-2)",
            transition: "all 0.2s",
          }}
        >
          <Eye style={{ width: 14, height: 14 }} />
          {showPreview ? "Hide Preview" : "Preview Website"}
        </button>
      )}

      {showPreview && isHtml && (
        <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid var(--border)" }}>
          <div style={{ padding: "6px 12px", background: "rgba(5,8,16,0.8)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f87171" }} />
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fbbf24" }} />
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399" }} />
            <span style={{ fontSize: 11, color: "var(--text-3)", marginLeft: 8 }}>Website Preview</span>
          </div>
          <iframe
            srcDoc={htmlContent}
            style={{ width: "100%", height: 400, border: "none", background: "white" }}
            sandbox="allow-scripts"
            title="Website Preview"
          />
        </div>
      )}

      {/* Raw HTML code view */}
      <div>
        <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
          HTML Source ({(htmlContent.length / 1024).toFixed(1)} KB)
        </p>
        <pre style={{
          background: "rgba(5,8,16,0.8)", border: "1px solid var(--border)",
          borderRadius: 10, padding: "12px 14px", fontSize: 11,
          color: "var(--text-2)", overflowX: "auto", maxHeight: 300,
          overflowY: "auto", fontFamily: "JetBrains Mono, monospace",
          lineHeight: 1.6, margin: 0,
        }}>
          {htmlContent.slice(0, 3000)}{htmlContent.length > 3000 ? "\n\n… (truncated)" : ""}
        </pre>
      </div>
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose-forge">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}

export function ArtifactViewer({
  artifacts,
}: {
  artifacts: Artifact[];
  workflowId?: string | null;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const handleDownload = (artifact: Artifact) => {
    const ext = artifact.artifact_type === "website" ? "html" : "md";
    const blob = new Blob([artifact.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${artifact.title || artifact.artifact_type}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!artifacts.length) {
    return (
      <div
        className="glass"
        style={{
          minHeight: 400, height: "100%",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          gap: 8,
        }}
      >
        <div style={{ width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,168,106,0.08)", border: "1px solid var(--border)" }}>
          <FileText style={{ width: 22, height: 22, color: "var(--text-3)" }} />
        </div>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)", margin: 0 }}>No artifacts yet</p>
        <p style={{ fontSize: 12, color: "var(--text-3)", margin: 0 }}>Generated artifacts appear here as agents complete</p>
      </div>
    );
  }

  const current = artifacts[Math.min(selectedIdx, artifacts.length - 1)];
  const currentCfg = artifactConfig[current?.artifact_type] || artifactConfig.prd;

  return (
    <div className="glass" style={{ minHeight: 400, height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <currentCfg.icon style={{ width: 16, height: 16, color: currentCfg.color }} />
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-2)" }}>
            Artifacts
          </span>
          <span className="tag tag-blue">{artifacts.length}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {current && <CopyButton text={current.content} />}
          {current && (
            <button
              onClick={() => handleDownload(current)}
              title="Download"
              style={{
                display: "flex", alignItems: "center", gap: 4,
                padding: "4px 10px", borderRadius: 8, cursor: "pointer",
                fontSize: 11, fontWeight: 500,
                background: "rgba(201,168,106,0.08)", border: "1px solid rgba(201,168,106,0.2)",
                color: "var(--text-2)", transition: "all 0.2s",
              }}
            >
              <Download style={{ width: 12, height: 12 }} />
              Save
            </button>
          )}
        </div>
      </div>

      {/* Artifact tabs */}
      <div
        style={{
          display: "flex", gap: 6, padding: "10px 12px", overflowX: "auto",
          borderBottom: "1px solid var(--border)", flexShrink: 0,
        }}
      >
        {artifacts.map((a, i) => {
          const cfg = artifactConfig[a.artifact_type] || artifactConfig.prd;
          const Icon = cfg.icon;
          const isActive = i === selectedIdx;
          return (
            <button
              key={a.id}
              onClick={() => setSelectedIdx(i)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "5px 10px", borderRadius: 8, cursor: "pointer",
                fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0,
                background: isActive ? `${cfg.color}18` : "transparent",
                border: `1px solid ${isActive ? cfg.color + "45" : "var(--border)"}`,
                color: isActive ? cfg.color : "var(--text-3)",
                transition: "all 0.15s",
              }}
            >
              <Icon style={{ width: 12, height: 12 }} />
              {a.title || cfg.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable content — ONLY this section scrolls */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", minHeight: 0 }}>
        <AnimatePresence mode="wait">
          {current && (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {current.artifact_type === "github_repo" ? (
                <GithubCard content={current.content} />
              ) : current.artifact_type === "website" ? (
                <WebsiteArtifact content={current.content} />
              ) : (
                <MarkdownContent content={current.content} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
