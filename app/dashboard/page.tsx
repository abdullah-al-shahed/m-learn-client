"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ClipboardList, LogOut, Play, Trophy } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { AttemptSummary } from "@/lib/types";

function ResultCard({ attempt }: { attempt: AttemptSummary }) {
  const { exam } = attempt;

  if (attempt.status === "in_progress") {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-ink">{exam.title}</h3>
          <p className="mt-0.5 text-sm text-muted">In progress</p>
        </div>
        <Link href={`/exams/${exam._id}`} className="btn btn-primary">
          <Play size={18} /> Continue
        </Link>
      </div>
    );
  }

  const hasScore = typeof attempt.score === "number" && typeof attempt.totalMarks === "number";
  const passMarks = exam.passMarks ?? 0;
  const passed = hasScore && passMarks > 0 ? (attempt.score as number) >= passMarks : null;

  return (
    <div className="card flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-ink">{exam.title}</h3>
        {attempt.submittedAt && (
          <p className="mt-0.5 text-sm text-muted">
            Submitted {formatDateTime(attempt.submittedAt)}
          </p>
        )}
      </div>

      <div className="shrink-0 text-right">
        {attempt.needsReview ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            Awaiting marking
          </span>
        ) : hasScore ? (
          <>
            <p className="text-xl font-bold text-brand-800">
              {attempt.score}
              <span className="text-sm font-medium text-muted"> / {attempt.totalMarks}</span>
            </p>
            {passed !== null && (
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  passed ? "bg-green-100 text-success" : "bg-red-100 text-danger"
                }`}
              >
                {passed ? "Passed" : "Not passed"}
              </span>
            )}
          </>
        ) : (
          <span className="text-sm text-muted">Pending</span>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();

  const [attempts, setAttempts] = useState<AttemptSummary[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/sign-in");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    api<{ attempts: AttemptSummary[] }>("/api/attempts/my")
      .then((data) => {
        if (!cancelled) setAttempts(data.attempts);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load your results");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, retryKey]);

  function retry() {
    setError("");
    setAttempts(null);
    setRetryKey((n) => n + 1);
  }

  function handleSignOut() {
    signOut();
    router.push("/");
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-10">
        {/* Welcome */}
        <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
          <p className="text-sm text-brand-100">Welcome back</p>
          <h1 className="mt-1 text-2xl font-bold">{user.name}</h1>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/exams" className="btn btn-accent">
              <ClipboardList size={18} /> Go to exams
            </Link>
            <Link
              href="/"
              className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <BookOpen size={18} /> Browse courses
            </Link>
          </div>
        </div>

        {/* Results */}
        <div className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Trophy size={20} className="text-accent-500" /> My results
          </h2>

          <div className="mt-4 space-y-3">
            {error ? (
              <div className="card text-center">
                <p className="font-medium text-ink">We couldn&apos;t load your results</p>
                <p className="mt-1 text-sm text-muted">{error}</p>
                <button onClick={retry} className="btn btn-primary mt-4">
                  Try again
                </button>
              </div>
            ) : attempts === null ? (
              [0, 1].map((i) => (
                <div key={i} className="card space-y-3">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                </div>
              ))
            ) : attempts.length === 0 ? (
              <div className="card text-center text-muted">
                You haven&apos;t taken any exam yet.{" "}
                <Link href="/exams" className="font-medium text-brand-600 hover:underline">
                  See upcoming exams
                </Link>
              </div>
            ) : (
              attempts.map((attempt) => <ResultCard key={attempt._id} attempt={attempt} />)
            )}
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-danger"
        >
          <LogOut size={16} /> Sign out
        </button>
      </main>
      <Footer />
    </>
  );
}