/* Lightweight Demo Mode — lets users explore both tools without Firebase.
   Stored in memory + a session flag so a reload within the tab keeps it. */

const DEMO_KEY = "aurelius_demo_mode";

export function enterDemoMode() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(DEMO_KEY, "1");
    } catch {
      /* sessionStorage unavailable — non-fatal */
    }
  }
}

export function exitDemoMode() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(DEMO_KEY);
    } catch {
      /* ignore */
    }
  }
}

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
}
