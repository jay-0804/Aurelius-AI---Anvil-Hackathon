"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, ChevronDown, LogOut, User, LayoutGrid } from "lucide-react";
import { signOutUser } from "@/lib/firebase";
import { exitDemoMode } from "@/lib/demo";

type StudioHeaderProps = {
  /** Name of the active tool, e.g. "Scriptorium" — omit on the hub. */
  toolName?: string;
  /** Accent colour for the active tool badge. */
  accent?: string;
  displayName: string;
  photoURL?: string | null;
  /** Optional extra controls rendered to the left of the user menu. */
  children?: React.ReactNode;
};

export function StudioHeader({
  toolName,
  accent = "var(--gold)",
  displayName,
  photoURL,
  children,
}: StudioHeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      /* demo users have no Firebase session — ignore */
    }
    exitDemoMode();
    router.push("/auth");
  };

  return (
    <header
      className="relative z-30 flex items-center justify-between px-4 md:px-6 py-3.5"
      style={{ borderBottom: "1px solid var(--border)", background: "rgba(10,10,18,0.7)", backdropFilter: "blur(12px)" }}
    >
      {/* Left — brand + breadcrumb */}
      <div className="flex items-center gap-3">
        <Link href="/hub" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center">
            <Crown className="w-4 h-4" style={{ color: "#1a1408" }} />
          </div>
          <span
            className="font-display font-semibold text-lg tracking-tight transition-colors group-hover:text-royal-goldSoft"
            style={{ color: "var(--text-1)" }}
          >
            Aurelius
          </span>
        </Link>
        {toolName && (
          <>
            <span style={{ color: "var(--text-3)" }}>/</span>
            <span
              className="tag"
              style={{ background: `${accent}14`, color: accent, border: `1px solid ${accent}33` }}
            >
              {toolName}
            </span>
          </>
        )}
      </div>

      {/* Right — controls + user */}
      <div className="flex items-center gap-2">
        {children}

        <Link
          href="/hub"
          className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-all hover:text-royal-goldSoft"
          style={{ color: "var(--text-2)", border: "1px solid var(--border)" }}
        >
          <LayoutGrid className="w-3.5 h-3.5" /> Hub
        </Link>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-all"
            style={{ border: "1px solid var(--border)", background: "rgba(22,20,35,0.5)" }}
          >
            {photoURL ? (
              <img src={photoURL} alt="avatar" className="w-5 h-5 rounded-full" />
            ) : (
              <User className="w-4 h-4" style={{ color: "var(--text-2)" }} />
            )}
            <span style={{ color: "var(--text-1)" }}>{displayName}</span>
            <ChevronDown className="w-3 h-3" style={{ color: "var(--text-3)" }} />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-44 glass rounded-xl py-1 z-50"
                style={{ boxShadow: "0 16px 48px rgba(0,0,0,0.5)" }}
              >
                <Link
                  href="/hub"
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors hover:bg-white/5 rounded-lg"
                  style={{ color: "var(--text-2)" }}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Studio Hub
                </Link>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors hover:bg-white/5 rounded-lg"
                  style={{ color: "var(--text-2)" }}
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
