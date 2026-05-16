"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Github, Chrome, ArrowRight, Sparkles, BookOpen, Hammer } from "lucide-react";
import { signInWithGoogle, signInWithGithub } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { enterDemoMode } from "@/lib/demo";

export default function AuthPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<"google" | "github" | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (!loading && user) router.push("/hub");
  }, [user, loading, router]);

  const friendlyError = (msg: string): string | null => {
    if (msg.includes("popup-closed") || msg.includes("cancelled")) return null;
    if (
      msg.includes("configuration-not-found") ||
      msg.includes("api-key-not-valid") ||
      msg.includes("demo-key")
    ) {
      return "Sign-in provider not configured — use Demo Mode below, or add your Firebase keys to .env.local";
    }
    return msg;
  };

  const handleGoogle = async () => {
    setAuthError(null);
    setSigningIn("google");
    try {
      await signInWithGoogle();
      router.push("/hub");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Sign in failed";
      setAuthError(friendlyError(msg));
    } finally {
      setSigningIn(null);
    }
  };

  const handleGithub = async () => {
    setAuthError(null);
    setSigningIn("github");
    try {
      await signInWithGithub();
      router.push("/hub");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Sign in failed";
      setAuthError(friendlyError(msg));
    } finally {
      setSigningIn(null);
    }
  };

  const handleDemo = () => {
    setDemoMode(true);
    enterDemoMode();
    setTimeout(() => router.push("/hub"), 700);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-royal-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col items-center justify-center relative overflow-hidden px-4">
      <div className="orb w-96 h-96 top-[-10%] left-[-10%]" style={{ background: "rgba(201,168,106,0.13)" }} />
      <div className="orb w-80 h-80 bottom-[-10%] right-[-10%]" style={{ background: "rgba(157,123,212,0.11)" }} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-6 left-6 flex items-center gap-2.5"
      >
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center">
          <Crown className="w-5 h-5" style={{ color: "#1a1408" }} />
        </div>
        <span className="font-display font-semibold text-xl tracking-tight" style={{ color: "var(--text-1)" }}>
          Aurelius AI
        </span>
      </motion.div>

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Crest */}
          <div className="flex justify-center mb-7">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
              className="relative"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-royal-gold/20 to-royal-amethyst/20 border border-royal-gold/30 flex items-center justify-center glow-gold">
                <Crown className="w-9 h-9" style={{ color: "var(--gold)" }} />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-royal-goldSoft to-royal-goldDeep flex items-center justify-center">
                <Sparkles className="w-3 h-3" style={{ color: "#1a1408" }} />
              </div>
            </motion.div>
          </div>

          <div className="text-center mb-7">
            <h1 className="font-display text-4xl font-semibold mb-2">
              <span className="gradient-gold">Enter</span>{" "}
              <span style={{ color: "var(--text-1)" }}>the Studio</span>
            </h1>
            <p className="text-sm" style={{ color: "var(--text-2)" }}>
              One sign-in opens both Scriptorium and Atelier
            </p>
          </div>

          {/* Tool preview strip */}
          <div className="grid grid-cols-2 gap-3 mb-7">
            {[
              { icon: BookOpen, label: "Scriptorium", desc: "Research & synthesis", color: "var(--gold)" },
              { icon: Hammer, label: "Atelier", desc: "Idea → execution", color: "var(--amethyst)" },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div key={label} className="glass-sm p-3.5 text-center">
                <Icon className="w-5 h-5 mx-auto mb-1.5" style={{ color }} />
                <p className="text-xs font-semibold" style={{ color: "var(--text-1)" }}>
                  {label}
                </p>
                <p className="text-xs" style={{ color: "var(--text-3)" }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>

          {/* Auth card */}
          <div className="glass p-6 glow-gold">
            <p className="text-xs font-medium mb-4 text-center" style={{ color: "var(--text-2)" }}>
              Sign in to begin
            </p>

            <div className="space-y-3">
              <button
                onClick={handleGoogle}
                disabled={!!signingIn || demoMode}
                className="w-full py-3 px-4 rounded-xl border text-sm font-medium transition-all duration-200 flex items-center justify-center gap-3 group"
                style={{
                  background: "rgba(244,240,230,0.04)",
                  borderColor: "rgba(201,168,106,0.22)",
                  color: "var(--text-1)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,240,230,0.08)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(201,168,106,0.45)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,240,230,0.04)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(201,168,106,0.22)";
                }}
              >
                {signingIn === "google" ? (
                  <span className="w-4 h-4 border-2 border-royal-gold border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Chrome className="w-4 h-4" />
                )}
                Continue with Google
                <ArrowRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              <button
                onClick={handleGithub}
                disabled={!!signingIn || demoMode}
                className="w-full py-3 px-4 rounded-xl border text-sm font-medium transition-all duration-200 flex items-center justify-center gap-3 group"
                style={{
                  background: "rgba(244,240,230,0.04)",
                  borderColor: "rgba(201,168,106,0.22)",
                  color: "var(--text-1)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,240,230,0.08)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(201,168,106,0.45)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,240,230,0.04)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(201,168,106,0.22)";
                }}
              >
                {signingIn === "github" ? (
                  <span className="w-4 h-4 border-2 border-royal-gold border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Github className="w-4 h-4" />
                )}
                Continue with GitHub
                <ArrowRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              <div className="relative flex items-center gap-3 my-4">
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                <span className="text-xs" style={{ color: "var(--text-3)" }}>
                  or
                </span>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              </div>

              <button
                onClick={handleDemo}
                disabled={!!signingIn || demoMode}
                className="w-full py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 btn-primary"
              >
                {demoMode ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />{" "}
                    Entering…
                  </>
                ) : (
                  <>
                    <Crown className="w-4 h-4" /> Try Demo Mode
                  </>
                )}
              </button>
            </div>

            <AnimatePresence>
              {authError && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 text-xs p-3 rounded-lg"
                  style={{
                    background: "rgba(217,118,118,0.1)",
                    color: "var(--danger)",
                    border: "1px solid rgba(217,118,118,0.22)",
                  }}
                >
                  {authError}
                </motion.p>
              )}
            </AnimatePresence>

            <p className="text-xs text-center mt-4" style={{ color: "var(--text-3)" }}>
              By continuing, you agree to the Terms of Service. No credit card required.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
