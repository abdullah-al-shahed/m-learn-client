"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { StudentSummary } from "@/lib/types";

let cached: StudentSummary | null = null;
let inFlight: Promise<StudentSummary> | null = null;
let lastFetch = 0;
const TTL_MS = 30_000;

function nowMs(): number {
  return Date.now();
}

function load(force = false): Promise<StudentSummary> {
  if (!force && cached && nowMs() - lastFetch < TTL_MS) return Promise.resolve(cached);
  if (inFlight) return inFlight;
  inFlight = api<StudentSummary>("/api/student/summary")
    .then((data) => {
      cached = data;
      lastFetch = nowMs();
      return data;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export function useStudentSummary(enabled: boolean): StudentSummary | null {
  const [summary, setSummary] = useState<StudentSummary | null>(cached);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        // non-critical badge data
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return summary;
}
