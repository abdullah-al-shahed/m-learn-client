"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ClipboardList, LogOut, Trophy } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ResultSummary } from "@/lib/types";

function ResultCard({ result }: { result: ResultSummary }) {
  const showPassBadge =
    result.passed !== null && result.exam !== null && result.exam.passMarks > 0;

  return (
    <Link
      href={`/results/${result.attemptId}`}
      className="card flex items-center justify-between gap-4 transition hover:shadow-md"
    >
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-ink">
          {result.exam?.title ?? "Removed exam"}
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          Submitted {formatDateTime(result.submittedAt)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        {result.needsReview ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            Awaiting marking
          </span>
        ) : (
          <>
            <p className="text-xl font-bold text-brand-800">
              {result.score}
              <span className="text-sm font-medium text-muted">
                {" "}
                / {result.totalMarks}
              </span>
            </p>
            {showPassBadge && (
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  result.passed
                    ? "bg-green-100 text-success"
                    : "bg-red-100 text-danger"
                }`}
              >
                {result.passed ? "Passed" : "Not passed"}
              </span>
            )}
          </>
        )}
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();

  const [results, setResults] = useState<ResultSummary[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/sign-in");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    api<{ results: ResultSummary[] }>("/api/attempts/my")
      .then((data) => {
        if (!cancelled) setResults(data.results);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not load your results",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, retryKey]);

  function retry() {
    setError("");
    setResults(null);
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
          {user.studentId && (
            <p className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
              Student ID: {user.studentId}
            </p>
          )}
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
                <p className="font-medium text-ink">
                  We couldn&apos;t load your results
                </p>
                <p className="mt-1 text-sm text-muted">{error}</p>
                <button onClick={retry} className="btn btn-primary mt-4">
                  Try again
                </button>
              </div>
            ) : results === null ? (
              [0, 1].map((i) => (
                <div key={i} className="card space-y-3">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                </div>
              ))
            ) : results.length === 0 ? (
              <div className="card text-center text-muted">
                You haven&apos;t taken any exam yet.{" "}
                <Link
                  href="/exams"
                  className="font-medium text-brand-600 hover:underline"
                >
                  See upcoming exams
                </Link>
              </div>
            ) : (
              results.map((result) => (
                <ResultCard key={result.attemptId} result={result} />
              ))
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
