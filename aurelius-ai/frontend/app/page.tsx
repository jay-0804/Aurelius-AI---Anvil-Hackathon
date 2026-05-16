"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Crown, ArrowRight, BookOpen, Hammer, Sparkles, Search,
  FileText, GitBranch, Megaphone, Globe, ScrollText, Compass,
  CheckCircle2, ChevronRight, Quote,
} from "lucide-react";
import Link from "next/link";

/* ----------------------------------------------------------------
   AURELIUS AI — Landing / Hub
   Presents the two studio tools: Scriptorium and Atelier.
-----------------------------------------------------------------*/

const tools = [
  {
    id: "scriptorium",
    name: "Scriptorium",
    tagline: "Research & Synthesis",
    href: "/scriptorium",
    icon: BookOpen,
    accent: "var(--gold)",
    accentSoft: "var(--gold-soft)",
    glow: "rgba(201,168,106,0.18)",
    description:
      "A multi-agent research desk. A Researcher agent gathers fresh evidence from across the web; a Writer agent distills it into a clear, structured briefing.",
    bullets: [
      "Live web research with cited sources",
      "Four output formats — from executive summary to deep analysis",
      "Adjustable research depth and topic suggestions",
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
    glow: "rgba(157,123,212,0.18)",
    description:
      "An autonomous build studio. Seven specialist agents plan, research, architect, code and market your idea — producing a real GitHub repo and launch assets.",
    bullets: [
      "Seven coordinated agents working in parallel",
      "Generates PRD, architecture, repo and marketing copy",
      "Live execution graph and real-time event console",
    ],
  },
];

const principles = [
  {
    icon: Compass,
    title: "One studio, two crafts",
    desc: "Research and creation share a single sign-in, a single design language, and a single backend.",
  },
  {
    icon: Search,
    title: "Grounded in evidence",
    desc: "Every agent works from live data — no guesswork, no stale assumptions.",
  },
  {
    icon: ScrollText,
    title: "Tangible output",
    desc: "Briefings, repositories, and launch assets you can keep, share, and deploy.",
  },
];

const atelierAgents = [
  { icon: GitBranch, label: "Planner" },
  { icon: Search, label: "Research" },
  { icon: FileText, label: "Product" },
  { icon: Hammer, label: "Architect" },
  { icon: Megaphone, label: "Marketing" },
  { icon: Globe, label: "Execution" },
];

function ToolCard({ tool, index }: { tool: (typeof tools)[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const Icon = tool.icon;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={tool.href} className="block group">
        <div
          className="glass glass-hover p-7 rounded-2xl h-full flex flex-col"
          style={{ boxShadow: `0 0 0 1px ${tool.glow}` }}
        >
          <div className="flex items-center justify-between mb-5">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: `${tool.accent}14`, border: `1px solid ${tool.accent}33` }}
            >
              <Icon className="w-6 h-6" style={{ color: tool.accent }} />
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

          <h3 className="font-display text-3xl font-semibold mb-1" style={{ color: "var(--text-1)" }}>
            {tool.name}
          </h3>
          <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--text-2)" }}>
            {tool.description}
          </p>

          <div className="space-y-2 mb-6">
            {tool.bullets.map((b) => (
              <div key={b} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: tool.accent }} />
                <span className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
                  {b}
                </span>
              </div>
            ))}
          </div>

          <div
            className="mt-auto flex items-center gap-2 text-sm font-medium transition-all group-hover:gap-3"
            style={{ color: tool.accentSoft }}
          >
            Enter {tool.name}
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen grid-bg overflow-x-hidden" style={{ background: "var(--bg)" }}>
      {/* Orbs */}
      <div className="orb w-[680px] h-[680px] top-[-22%] left-[-16%]" style={{ background: "rgba(201,168,106,0.07)" }} />
      <div className="orb w-[520px] h-[520px] top-[28%] right-[-16%]" style={{ background: "rgba(157,123,212,0.07)" }} />
      <div className="orb w-[420px] h-[420px] bottom-0 left-[24%]" style={{ background: "rgba(201,168,106,0.045)" }} />

      {/* Nav */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center">
            <Crown className="w-5 h-5" style={{ color: "#1a1408" }} />
          </div>
          <span className="font-display font-semibold text-xl tracking-tight" style={{ color: "var(--text-1)" }}>
            Aurelius AI
          </span>
        </div>
        <div className="hidden md:flex items-center gap-7">
          <a href="#tools" className="text-sm transition-colors hover:text-royal-goldSoft" style={{ color: "var(--text-2)" }}>
            The Tools
          </a>
          <a href="#principles" className="text-sm transition-colors hover:text-royal-goldSoft" style={{ color: "var(--text-2)" }}>
            Principles
          </a>
          <a href="#how" className="text-sm transition-colors hover:text-royal-goldSoft" style={{ color: "var(--text-2)" }}>
            How it works
          </a>
        </div>
        <Link href="/auth" className="btn-primary text-sm px-4 py-2">
          Enter Studio <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-8"
            style={{ background: "rgba(201,168,106,0.09)", border: "1px solid rgba(201,168,106,0.2)" }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
            <span className="text-xs font-medium tracking-wide" style={{ color: "var(--gold-soft)" }}>
              The Autonomous Intelligence Studio
            </span>
          </div>

          <h1 className="font-display text-6xl md:text-7xl font-semibold leading-[1.05] mb-6">
            <span style={{ color: "var(--text-1)" }}>Two crafts of intelligence,</span>
            <br />
            <span className="gradient-text">one royal studio.</span>
          </h1>

          <p className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: "var(--text-2)" }}>
            Aurelius AI brings together two autonomous agent systems —{" "}
            <span style={{ color: "var(--gold-soft)" }}>Scriptorium</span> for research and synthesis, and{" "}
            <span style={{ color: "var(--amethyst-soft)" }}>Atelier</span> for turning ideas into execution-ready startups.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth" className="btn-primary text-base px-8 py-3.5 w-full sm:w-auto justify-center">
              <Crown className="w-4 h-4" /> Enter the Studio
            </Link>
            <a
              href="#tools"
              className="btn-ghost text-sm px-6 py-3.5 w-full sm:w-auto justify-center"
            >
              Explore the Tools <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* Tools */}
      <section id="tools" className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <div className="rule-gold w-24 mx-auto mb-6" />
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-3" style={{ color: "var(--text-1)" }}>
            Choose your <span className="gradient-gold">instrument</span>
          </h2>
          <p className="text-base" style={{ color: "var(--text-2)" }}>
            Each tool is a distinct discipline. Both live under one sign-in.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map((tool, i) => (
            <ToolCard key={tool.id} tool={tool} index={i} />
          ))}
        </div>
      </section>

      {/* Principles */}
      <section id="principles" className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <div className="rule-gold w-24 mx-auto mb-6" />
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-3" style={{ color: "var(--text-1)" }}>
            Built on three <span className="gradient-gold">principles</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {principles.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="glass glass-hover p-6 rounded-xl"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: "rgba(201,168,106,0.1)", border: "1px solid rgba(201,168,106,0.22)" }}
              >
                <Icon className="w-5 h-5" style={{ color: "var(--gold)" }} />
              </div>
              <h3 className="text-base font-semibold mb-1.5" style={{ color: "var(--text-1)" }}>
                {title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                {desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <div className="rule-gold w-24 mx-auto mb-6" />
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-3" style={{ color: "var(--text-1)" }}>
            From <span className="gradient-gold">question</span> to <span className="gradient-gold">creation</span>
          </h2>
        </div>
        <div className="space-y-4">
          {[
            {
              n: "I",
              title: "Enter the studio",
              desc: "Sign in once with Google, GitHub, or Demo Mode. Both tools open from a single hub.",
            },
            {
              n: "II",
              title: "Open Scriptorium to research",
              desc: "Pose a question. The Researcher and Writer agents gather evidence and return a structured, cited briefing.",
            },
            {
              n: "III",
              title: "Open Atelier to build",
              desc: "Describe an idea. Seven agents plan, design, code and market it — producing a repository and launch assets in minutes.",
            },
          ].map(({ n, title, desc }, i) => (
            <motion.div
              key={n}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="flex gap-6 p-6 glass rounded-xl glass-hover"
            >
              <span className="font-display text-4xl font-semibold shrink-0 gradient-gold w-12">{n}</span>
              <div>
                <h3 className="text-base font-semibold mb-1.5" style={{ color: "var(--text-1)" }}>
                  {title}
                </h3>
                <p className="text-sm" style={{ color: "var(--text-2)" }}>
                  {desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Atelier agent strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 glass p-5 rounded-xl"
        >
          <p className="text-xs font-medium mb-4 text-center tracking-wide" style={{ color: "var(--text-3)" }}>
            ATELIER&apos;S COUNCIL OF AGENTS
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {atelierAgents.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                style={{ background: "rgba(157,123,212,0.08)", border: "1px solid rgba(157,123,212,0.2)" }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: "var(--amethyst)" }} />
                <span className="text-xs" style={{ color: "var(--text-2)" }}>
                  {label}
                </span>
              </div>
            ))}
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
              style={{ background: "rgba(157,123,212,0.08)", border: "1px solid rgba(157,123,212,0.2)" }}
            >
              <span className="text-xs" style={{ color: "var(--text-3)" }}>
                + Monitoring
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Quote */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-12 text-center">
        <Quote className="w-7 h-7 mx-auto mb-4" style={{ color: "var(--gold)", opacity: 0.5 }} />
        <p className="font-display text-2xl md:text-3xl leading-snug mb-3" style={{ color: "var(--text-1)" }}>
          &ldquo;Knowledge gathered, then made manifest. The two halves of every great endeavour.&rdquo;
        </p>
        <p className="text-xs tracking-wide" style={{ color: "var(--text-3)" }}>
          THE AURELIUS PRINCIPLE
        </p>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass p-10 rounded-2xl glow-gold"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center mx-auto mb-6">
            <Crown className="w-7 h-7" style={{ color: "#1a1408" }} />
          </div>
          <h2 className="font-display text-4xl font-semibold mb-3">
            <span style={{ color: "var(--text-1)" }}>Ready to enter</span>{" "}
            <span className="gradient-gold">Aurelius?</span>
          </h2>
          <p className="text-sm mb-8" style={{ color: "var(--text-2)" }}>
            Research and build with autonomous agents. Demo Mode available — no account required.
          </p>
          <Link href="/auth" className="btn-primary text-base px-8 py-3.5 inline-flex">
            <Crown className="w-4 h-4" /> Begin
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 px-6" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center">
            <Crown className="w-3 h-3" style={{ color: "#1a1408" }} />
          </div>
          <span className="font-display text-base font-semibold" style={{ color: "var(--text-1)" }}>
            Aurelius AI
          </span>
        </div>
        <p className="text-xs" style={{ color: "var(--text-3)" }}>
          Scriptorium · Atelier — built with LangGraph, FastAPI, and Next.js
        </p>
      </footer>
    </div>
  );
}
