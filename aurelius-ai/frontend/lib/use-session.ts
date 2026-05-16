"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { isDemoMode } from "@/lib/demo";

/* useSession — unified gate for protected pages.
   A visitor is "in" if Firebase has a user OR Demo Mode is active.
   While Firebase is still resolving, we wait; once resolved with
   neither, we redirect to /auth. */
export function useSession() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [demo, setDemo] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setDemo(isDemoMode());
    setChecked(true);
  }, []);

  const authorized = !!user || demo;
  const resolving = loading || !checked;

  useEffect(() => {
    if (!resolving && !authorized) {
      router.push("/auth");
    }
  }, [resolving, authorized, router]);

  const displayName = user?.displayName?.split(" ")[0] || (demo ? "Guest" : "User");
  const photoURL = user?.photoURL || null;

  return { authorized, resolving, demo, user, displayName, photoURL };
}
