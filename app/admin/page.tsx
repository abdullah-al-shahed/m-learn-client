"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ClipboardList, Eye, GraduationCap, Trophy } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import type { AdminStats } from "@/lib/types";

const REFRESH_MS = 15000;

function StatCard({
  label,
  value,
  icon,
  href,
  hint,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  href?: string;
  hint?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          {icon}
        </span>
        <p className="text-3xl font-bold text-ink tabular-nums">{value}</p>
      </div>
      <p className="mt-3 text-sm font-medium text-ink">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </>
  );

  return href ? (
    <Link href={href} className="card block transition hover:shadow-md">
      {body}
    </Link>
  ) : (
    <div className="card">{body}</div>
  );
}

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api<AdminStats>("/api/admin/stats");
        if (cancelled) return;
        setStats(data);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load the numbers");
      }
    }

    load();
    const timer = setInterval(load, REFRESH_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setStats(null);
    setRetryKey((n) => n + 1);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">
        Welcome{user ? `, ${user.name}` : ""}
      </h1>
      <p className="mt-1 text-muted">Here is how the academy is doing right now.</p>

      {stats === null && error ? (
        <div className="card mt-6 text-center">
          <p className="font-medium text-ink">We couldn&apos;t load the numbers</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : stats === null ? (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : (
        <>
          {/* Live traffic */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
              <div className="flex items-center gap-2 text-sm text-brand-100">
                <Eye size={18} /> Visitors today
              </div>
              <p className="mt-3 text-5xl font-bold tabular-nums">{stats.todayVisitors}</p>
              <p className="mt-2 text-xs text-brand-100">Counted once per device, Bangladesh time</p>
            </div>

            <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-green-700 to-green-500 p-6 text-white">
              <div className="flex items-center gap-2 text-sm text-green-100">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-white" />
                </span>
                Active now
              </div>
              <p className="mt-3 text-5xl font-bold tabular-nums">{stats.activeNow}</p>
              <p className="mt-2 text-xs text-green-100">On the site in the last minute</p>
            </div>
          </div>

          {error && (
            <p className="mt-3 text-xs text-muted">Live updates paused: {error}. Retrying...</p>
          )}

          {/* Totals */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Students"
              value={stats.totalStudents}
              icon={<GraduationCap size={20} />}
            />
            <StatCard
              label="Courses"
              value={stats.totalCourses}
              icon={<BookOpen size={20} />}
              href="/admin/courses"
            />
            <StatCard
              label="Published exams"
              value={stats.publishedExams}
              icon={<ClipboardList size={20} />}
              href="/admin/exams"
            />
            <StatCard
              label="Waiting for marking"
              value={stats.needsMarking}
              icon={<Trophy size={20} />}
              href="/admin/exams"
              hint={stats.needsMarking > 0 ? "Open an exam's Results" : undefined}
            />
          </div>
        </>
      )}
    </div>
  );
}