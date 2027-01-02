"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import WrittenReview from "@/components/admin/WrittenReview";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { AdminReview, ResultQuestion, ReviewDetail, WrittenReview as WrittenReviewData } from "@/lib/types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function verdictOf(q: ResultQuestion): { label: string; className: string } {
  const answered = q.yourAnswer.trim() !== "";
  if (!answered) return { label: "Not answered", className: "bg-slate-100 text-muted" };

  if (q.type === "short") {
    return q.marksObtained === null
      ? { label: "Needs marking", className: "bg-amber-100 text-amber-700" }
      : { label: "Marked", className: "bg-brand-50 text-brand-800" };
  }

  return q.marksObtained === q.marks
    ? { label: "Correct", className: "bg-green-100 text-green-800" }
    : { label: "Wrong", className: "bg-red-100 text-red-700" };
}

function ReviewQuestion({
  q,
  index,
  value,
  onChange,
}: {
  q: ResultQuestion;
  index: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const verdict = verdictOf(q);
  const answered = q.yourAnswer.trim() !== "";

  return (
    <li className="card space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-800">
            {index + 1}
          </span>
          <p className="font-medium leading-relaxed text-ink">{q.text}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${verdict.className}`}
        >
          {verdict.label}
        </span>
      </div>

      {q.type === "mcq" && (
        <ul className="space-y-2 pl-10">
          {q.options.map((option, i) => {
            const picked = q.yourAnswer === String(i);
            const isCorrect = q.correctAnswer === String(i);
            const style = isCorrect
              ? "border-success bg-green-50"
              : picked
              ? "border-danger bg-red-50"
              : "border-line bg-white";
            return (
              <li
                key={i}
                className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2 text-sm ${style}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-muted ring-1 ring-line">
                  {LETTERS[i]}
                </span>
                <span className="flex-1 text-ink">{option}</span>
                {picked && <span className="text-xs font-semibold text-muted">Student&apos;s answer</span>}
                {isCorrect && <span className="text-xs font-semibold text-green-700">Correct</span>}
              </li>
            );
          })}
        </ul>
      )}

      {q.type === "truefalse" && (
        <div className="space-y-1 pl-10 text-sm text-muted">
          <p>
            Student&apos;s answer:{" "}
            <span className="font-semibold capitalize text-ink">{q.yourAnswer || "none"}</span>
          </p>
          <p>
            Correct answer:{" "}
            <span className="font-semibold capitalize text-green-700">{q.correctAnswer}</span>
          </p>
        </div>
      )}

      {q.type === "short" && (
        <div className="space-y-3 pl-10 text-sm">
          <div>
            <p className="mb-1 text-muted">Student&apos;s answer</p>
            <p className="whitespace-pre-wrap rounded-xl bg-slate-50 px-3 py-2 text-ink">
              {q.yourAnswer || "No answer"}
            </p>
          </div>
          {q.correctAnswer && (
            <div>
              <p className="mb-1 text-muted">Model answer</p>
              <p className="whitespace-pre-wrap rounded-xl bg-green-50 px-3 py-2 text-ink">
                {q.correctAnswer}
              </p>
            </div>
          )}

          {answered && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label htmlFor={`marks-${q.questionId}`} className="font-medium text-ink">
                Marks
              </label>
              <input
                id={`marks-${q.questionId}`}
                type="number"
                min={0}
                max={q.marks}
                step={0.5}
                inputMode="decimal"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="0"
                className="input !w-24 text-center"
              />
              <span className="text-muted">/ {q.marks}</span>
              <button
                type="button"
                onClick={() => onChange(String(q.marks))}
                className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-800 hover:bg-green-100"
              >
                Full marks
              </button>
              <button
                type="button"
                onClick={() => onChange("0")}
                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-muted hover:bg-slate-200"
              >
                Zero
              </button>
            </div>
          )}
        </div>
      )}

      {q.type !== "short" && (
        <p className="pl-10 text-sm font-semibold text-ink">
          {q.marksObtained ?? 0}
          <span className="font-medium text-muted"> / {q.marks} marks</span>
        </p>
      )}
      {q.type === "short" && !answered && (
        <p className="pl-10 text-sm font-semibold text-ink">
          0<span className="font-medium text-muted"> / {q.marks} marks</span>
        </p>
      )}
    </li>
  );
}

export default function AdminReviewPage() {
  const { attemptId } = useParams<{ attemptId: string }>();

  const [data, setData] = useState<AdminReview | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<AdminReview>(`/api/attempts/${attemptId}/review`)
      .then((response) => {
        if (cancelled) return;
        setData(response);
        // start the inputs from marks already given (MCQ review only)
        if (response.kind !== "written") {
          const initial: Record<string, string> = {};
          response.questions.forEach((q) => {
            if (q.type === "short" && q.marksObtained !== null) {
              initial[q.questionId] = String(q.marksObtained);
            }
          });
          setMarks(initial);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load the answer sheet");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attemptId, retryKey]);

  function retry() {
    setError("");
    setData(null);
    setRetryKey((n) => n + 1);
  }

  async function handleSave() {
    if (!data || data.kind === "written") return;

    const payload: Record<string, number> = {};
    for (const q of data.questions) {
      if (q.type !== "short" || q.yourAnswer.trim() === "") continue;
      const raw = (marks[q.questionId] ?? "").trim();
      if (raw === "") continue; // not marked yet, leave it waiting

      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0 || value > q.marks) {
        toast.error(`Marks must be between 0 and ${q.marks}`);
        return;
      }
      payload[q.questionId] = value;
    }

    if (Object.keys(payload).length === 0) {
      toast.error("Enter marks for at least one answer");
      return;
    }

    setSaving(true);
    try {
      const result = await api<{ score: number; totalMarks: number; needsReview: boolean }>(
        `/api/attempts/${attemptId}/short-marks`,
        { method: "PATCH", body: { marks: payload } }
      );

      setData((previous) =>
        previous && previous.kind !== "written"
          ? {
              ...previous,
              score: result.score,
              totalMarks: result.totalMarks,
              needsReview: result.needsReview,
              passed: result.needsReview ? null : result.score >= previous.exam.passMarks,
              questions: previous.questions.map((q) =>
                payload[q.questionId] !== undefined
                  ? { ...q, marksObtained: payload[q.questionId] }
                  : q
              ),
            }
          : previous
      );
      toast.success(result.needsReview ? "Marks saved. Some answers still need marking." : "Marks saved");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const backHref = data ? `/admin/exams/${data.exam._id}/results` : "/admin/exams";

  if (data?.kind === "written") {
    const written = data as WrittenReviewData;
    return (
      <div className="pb-24">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> Results
        </Link>
        <WrittenReview
          data={written}
          onSaved={(patch) =>
            setData((previous) =>
              previous && previous.kind === "written" ? { ...previous, ...patch } : previous,
            )
          }
        />
      </div>
    );
  }

  const mcq = data as ReviewDetail | null;
  const shortAnswered = mcq
    ? mcq.questions.filter((q) => q.type === "short" && q.yourAnswer.trim() !== "")
    : [];
  const showPassBadge = mcq !== null && mcq.passed !== null && mcq.exam.passMarks > 0;

  return (
    <div className="pb-24">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> Results
      </Link>

      {error ? (
        <div className="card mt-4 text-center">
          <p className="font-medium text-ink">We couldn&apos;t load this answer sheet</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : mcq === null ? (
        <div className="mt-4 space-y-3">
          <div className="card h-32 animate-pulse bg-slate-100" />
          <div className="card h-40 animate-pulse bg-slate-100" />
        </div>
      ) : (
        <>
          <div className="animate-fade-up mt-4 rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
            <p className="text-sm text-brand-100">{mcq.exam.title}</p>
            <h1 className="mt-1 text-xl font-bold">{mcq.student?.name ?? "Deleted student"}</h1>
            <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-brand-100">
              {mcq.student?.studentId && <span>ID {mcq.student.studentId}</span>}
              {mcq.student?.phone && <span>{mcq.student.phone}</span>}
            </p>

            <div className="mt-4 flex flex-wrap items-end gap-3">
              <p className="text-4xl font-bold">
                {mcq.score}
                <span className="text-lg font-medium text-brand-100"> / {mcq.totalMarks}</span>
              </p>
              {mcq.needsReview && (
                <span className="mb-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                  Needs marking
                </span>
              )}
              {showPassBadge && (
                <span
                  className={`mb-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    mcq.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                  }`}
                >
                  {mcq.passed ? "Passed" : "Not passed"}
                </span>
              )}
            </div>
            <p className="mt-3 text-xs text-brand-100">Submitted {formatDateTime(mcq.submittedAt)}</p>
          </div>

          <ol className="mt-6 space-y-4">
            {mcq.questions.map((q, index) => (
              <ReviewQuestion
                key={q.questionId}
                q={q}
                index={index}
                value={marks[q.questionId] ?? ""}
                onChange={(value) => setMarks((prev) => ({ ...prev, [q.questionId]: value }))}
              />
            ))}
          </ol>

          {shortAnswered.length > 0 && (
            <div className="fixed inset-x-0 bottom-16 z-10 border-t border-line bg-white md:bottom-0 md:left-64">
              <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
                <p className="text-sm text-muted">
                  {shortAnswered.length} short answer{shortAnswered.length > 1 ? "s" : ""}
                </p>
                <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                  {saving ? (
                    <>
                      <Spinner /> Saving...
                    </>
                  ) : (
                    "Save marks"
                  )}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
