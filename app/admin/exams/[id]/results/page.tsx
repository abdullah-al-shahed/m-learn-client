"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ExamResultsResponse, ExamResultRow } from "@/lib/types";

type Filter = "all" | "review";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card text-center">
      <p className="text-2xl font-bold text-brand-800">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}

function StatusBadge({ row }: { row: ExamResultRow }) {
  if (row.needsReview) {
    return (
      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
        Needs marking
      </span>
    );
  }
  if (row.passed === null) return null;
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        row.passed ? "bg-green-100 text-success" : "bg-red-100 text-danger"
      }`}
    >
      {row.passed ? "Passed" : "Not passed"}
    </span>
  );
}

export default function ExamResultsPage() {
  const { id } = useParams<{ id: string }>();

  const [data, setData] = useState<ExamResultsResponse | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    let cancelled = false;

    api<ExamResultsResponse>(`/api/exams/${id}/attempts`)
      .then((response) => {
        if (!cancelled) setData(response);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load the results");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, retryKey]);

  function retry() {
    setError("");
    setData(null);
    setRetryKey((n) => n + 1);
  }

  const rows = data?.results ?? [];
  const needsMarking = rows.filter((r) => r.needsReview).length;
  const average = rows.length
    ? Math.round((rows.reduce((sum, r) => sum + r.score, 0) / rows.length) * 10) / 10
    : 0;
  const visible = filter === "review" ? rows.filter((r) => r.needsReview) : rows;

  return (
    <div>
      <Link
        href="/admin/exams"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> All exams
      </Link>

      {error ? (
        <div className="card mt-4 text-center">
          <p className="font-medium text-ink">We couldn&apos;t load the results</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : data === null ? (
        <div className="mt-4 space-y-3">
          <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card h-20 animate-pulse bg-slate-100" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-ink">{data.exam.title}</h1>
            <p className="mt-1 text-muted">
              Results · {data.exam.totalMarks} marks · pass {data.exam.passMarks}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Submitted" value={data.count} />
            <Stat label="Need marking" value={needsMarking} />
            <Stat label="Average score" value={average} />
          </div>

          {/* Filter */}
          <div className="mt-6 inline-flex rounded-xl bg-slate-100 p-1">
            {(
              [
                { value: "all", label: `All (${rows.length})` },
                { value: "review", label: `Needs marking (${needsMarking})` },
              ] as { value: Filter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filter === tab.value
                    ? "bg-white text-brand-800 shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {visible.length === 0 ? (
              <div className="card text-center text-muted">
                {filter === "review"
                  ? "Nothing waiting for marking."
                  : "No one has submitted this exam yet."}
              </div>
            ) : (
              visible.map((row) => (
                <div key={row.attemptId} className="card animate-fade-up">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {row.student?.name ?? "Deleted student"}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                        {row.student?.studentId && (
                          <span className="rounded bg-brand-50 px-1.5 py-0.5 text-xs font-semibold text-brand-800">
                            {row.student.studentId}
                          </span>
                        )}
                        {row.student?.phone && (
                          <a href={`tel:${row.student.phone}`} className="hover:text-brand-600">
                            {row.student.phone}
                          </a>
                        )}
                      </p>
                    </div>
                    <p className="shrink-0 text-right text-xl font-bold text-brand-800">
                      {row.score}
                      <span className="text-sm font-medium text-muted"> / {row.totalMarks}</span>
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge row={row} />
                      <span className="text-xs text-muted">{formatDateTime(row.submittedAt)}</span>
                    </div>
                    <Link
                      href={`/admin/results/${row.attemptId}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
                    >
                      {row.needsReview ? "Mark answers" : "View answers"}
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}