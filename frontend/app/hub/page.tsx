"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen, Hammer, ArrowRight, Search, FileText, GitBranch,
  Megaphone, Globe, Sparkles, History,
} from "lucide-react";
import { StudioHeader } from "@/components/StudioHeader";
import { useSession } from "@/lib/use-session";

const tools = [
  {
    id: "scriptorium",
    name: "Scriptorium",
    tagline: "Research & Synthesis",
    href: "/scriptorium",
    icon: BookOpen,
    accent: "var(--gold)",
    accentSoft: "var(--gold-soft)",
    glow: "rgba(201,168,106,0.2)",
    blurb:
      "Pose a question. A Researcher agent gathers fresh evidence from the open web; a Writer agent distils it into a structured, cited briefing.",
    capability: [
      { icon: Search, text: "Live web research" },
      { icon: FileText, text: "Four briefing formats" },
    ],
  },
  {
    id: "atelier",
    name: "Atelier",
    tagline: "Idea → Execution",
    href: "/atelier",
    icon: Hammer,
    accent: "var(--amethyst)",
    accentSoft: "var(--amethyst-soft)",
    glow: "rgba(157,123,212,0.2)",
    blurb:
      "Describe an idea. Seven specialist agents plan, research, architect, code and market it — producing a real GitHub repo and launch assets.",
    capability: [
      { icon: GitBranch, text: "Seven parallel agents" },
      { icon: Globe, text: "Repo + launch assets" },
    ],
  },
];

export default function HubPage() {
  const { authorized, resolving, displayName, photoURL } = useSession();

  if (resolving || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-royal-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col" style={{ background: "var(--bg)" }}>
      <div className="orb w-[560px] h-[560px] top-[-18%] left-[-12%]" style={{ background: "rgba(201,168,106,0.07)" }} />
      <div className="orb w-[460px] h-[460px] bottom-[-12%] right-[-12%]" style={{ background: "rgba(157,123,212,0.07)" }} />

      <StudioHeader displayName={displayName} photoURL={photoURL} />

      <main className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5"
            style={{ background: "rgba(201,168,106,0.09)", border: "1px solid rgba(201,168,106,0.2)" }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
            <span className="text-xs font-medium" style={{ color: "var(--gold-soft)" }}>
              The Studio Hub
            </span>
          </div>
          <h1 className="font-display text-5xl font-semibold mb-3" style={{ color: "var(--text-1)" }}>
            Welcome back, <span className="gradient-gold">{displayName}</span>
          </h1>
          <p className="text-base" style={{ color: "var(--text-2)" }}>
            Choose an instrument to begin. Both tools share this single workspace.
          </p>
        </motion.div>

        {/* Tool cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link href={tool.href} className="block group">
                  <div
                    className="glass glass-hover p-7 rounded-2xl h-full flex flex-col"
                    style={{ boxShadow: `0 0 0 1px ${tool.glow}` }}
                  >
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center"
                        style={{ background: `${tool.accent}14`, border: `1px solid ${tool.accent}33` }}
                      >
                        <Icon className="w-7 h-7" style={{ color: tool.accent }} />
                      </div>
                      <span
                        className="tag"
                        style={{
                          background: `${tool.accent}14`,
                          color: tool.accent,
                          border: `1px solid ${tool.accent}33`,
                        }}
                      >
                        {tool.tagline}
                      </span>
                    </div>

                    <h2 className="font-display text-3xl font-semibold mb-2" style={{ color: "var(--text-1)" }}>
                      {tool.name}
                    </h2>
                    <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--text-2)" }}>
                      {tool.blurb}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {tool.capability.map(({ icon: CapIcon, text }) => (
                        <span
                          key={text}
                          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg"
                          style={{ background: `${tool.accent}10`, color: "var(--text-2)", border: "1px solid var(--border)" }}
                        >
                          <CapIcon className="w-3 h-3" style={{ color: tool.accent }} /> {text}
                        </span>
                      ))}
                    </div>

                    <div
                      className="mt-auto flex items-center gap-2 text-sm font-medium transition-all group-hover:gap-3"
                      style={{ color: tool.accentSoft }}
                    >
                      Open {tool.name}
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/atelier/history"
            className="flex items-center gap-2 text-xs px-4 py-2 rounded-lg transition-all glass-hover"
            style={{ color: "var(--text-2)", border: "1px solid var(--border)" }}
          >
            <History className="w-3.5 h-3.5" style={{ color: "var(--amethyst)" }} />
            Atelier build history
          </Link>
          <Link
            href="/scriptorium"
            className="flex items-center gap-2 text-xs px-4 py-2 rounded-lg transition-all glass-hover"
            style={{ color: "var(--text-2)", border: "1px solid var(--border)" }}
          >
            <Megaphone className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
            New research briefing
          </Link>
        </motion.div>
      </main>

      <footer className="relative z-10 text-center py-6 px-6" style={{ borderTop: "1px solid var(--border)" }}>
        <p className="text-xs" style={{ color: "var(--text-3)" }}>
          Aurelius AI — Scriptorium &amp; Atelier
        </p>
      </footer>
    </div>
  );
}
