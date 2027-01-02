"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, friendlyError } from "@/lib/api";
import { formatDateTimeBn } from "@/lib/format";
import type { ResultSummary } from "@/lib/types";
import { resultText, studentText, writtenText } from "@/lib/text";

function ResultCard({ result }: { result: ResultSummary }) {
  const showPassBadge =
    result.passed !== null && result.exam !== null && result.exam.passMarks > 0;
  const isWritten = (result.kind ?? result.exam?.kind ?? "mcq") === "written";

  return (
    <Link
      href={`/results/${result.attemptId}`}
      className="card flex items-center justify-between gap-4 transition hover:shadow-md"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold text-ink">
            {result.exam?.title ?? "—"}
          </h3>
          {isWritten && (
            <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
              {writtenText.badge}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-sm text-muted">
          {formatDateTimeBn(result.submittedAt)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        {result.needsReview ? (
          <p className="text-sm font-semibold text-amber-700">{resultText.awaitingMarking}</p>
        ) : (
          <p className="text-lg font-bold text-brand-800">
            {result.score ?? "—"}
            <span className="text-sm font-medium text-muted">
              {resultText.scoreSuffix(result.totalMarks)}
            </span>
          </p>
        )}
        {showPassBadge && !result.needsReview && (
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              result.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
            }`}
          >
            {result.passed ? resultText.pass : resultText.fail}
          </span>
        )}
      </div>
    </Link>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [results, setResults] = useState<ResultSummary[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fdashboard%2Fresults");
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    api<{ results: ResultSummary[] }>("/api/attempts/my")
      .then((data) => {
        if (!cancelled) setResults(data.results);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(friendlyError(err, studentText.loadError));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [loading, user, retryKey]);

  function retry() {
    setError("");
    setResults(null);
    setRetryKey((n) => n + 1);
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-6 sm:px-5 sm:py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> {studentText.back}
        </Link>

        <div className="mt-4 mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Trophy size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">{studentText.results.title}</h1>
            <p className="text-sm text-muted">{user.name}</p>
          </div>
        </div>

        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">{studentText.loadError}</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {studentText.retry}
            </button>
          </div>
        ) : results === null ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card h-20 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="card py-10 text-center">
            <Trophy size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-ink">{studentText.results.empty}</p>
            <Link href="/exams" className="btn btn-primary mt-4">
              {studentText.tiles.exams.title}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((result) => (
              <ResultCard key={result.attemptId} result={result} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
