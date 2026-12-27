"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";

const STORAGE_KEY = "mla_visitor";
const BEAT_MS = 30000;

// One anonymous ID per browser, kept on the device
function getVisitorId(): string | null {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) +
            Math.random().toString(36).slice(2) +
            Date.now().toString(36);
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return null; // storage blocked: skip tracking quietly
  }
}

export default function VisitTracker() {
  const pathname = usePathname();
  const skip = pathname.startsWith("/admin");

  useEffect(() => {
    if (skip) return;
    const visitorId = getVisitorId();
    if (!visitorId) return;

    const beat = () => {
      // A hidden tab is not "active"
      if (document.visibilityState !== "visible") return;
      api("/api/track", { method: "POST", body: { visitorId } }).catch(() => {
        /* tracking must never bother the visitor */
      });
    };

    beat();
    const timer = setInterval(beat, BEAT_MS);
    document.addEventListener("visibilitychange", beat);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
    };
  }, [skip]);

  return null;
}