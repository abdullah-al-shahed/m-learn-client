"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PhotoViewer from "@/components/PhotoViewer";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, friendlyError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import { formatDateTimeBn } from "@/lib/format";
import type { ResultDetail, ResultQuestion, StudentWrittenResult } from "@/lib/types";
import {
  commonText,
  formatTrueFalse,
  optionLetters,
  resultText,
  studentText,
  writtenText,
} from "@/lib/text";

type Verdict = { label: string; className: string };

function verdictOf(q: ResultQuestion): Verdict {
  if (q.type === "short") {
    if (q.marksObtained === null) {
      return { label: resultText.awaitingMarking, className: "bg-amber-100 text-amber-700" };
    }
    if (q.yourAnswer.trim() === "") {
      return { label: resultText.notAnswered, className: "bg-slate-100 text-muted" };
    }
    return { label: resultText.marked, className: "bg-brand-50 text-brand-800" };
  }
  if (q.yourAnswer.trim() === "") {
    return { label: resultText.notAnswered, className: "bg-slate-100 text-muted" };
  }
  if (q.marksObtained === q.marks) {
    return { label: commonText.correct, className: "bg-green-100 text-green-800" };
  }
  return { label: resultText.wrong, className: "bg-red-100 text-red-700" };
}

function QuestionResult({ q, index, reveal }: { q: ResultQuestion; index: number; reveal: boolean }) {
  const verdict = verdictOf(q);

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
            const isCorrect = reveal && q.correctAnswer === String(i);
            const style = isCorrect
              ? "border-success bg-green-50"
              : picked
              ? reveal
                ? "border-danger bg-red-50"
                : "border-brand-600 bg-brand-50"
              : "border-line bg-white";

            return (
              <li
                key={i}
                className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2 text-sm ${style}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-muted ring-1 ring-line">
                  {optionLetters[i]}
                </span>
                <span className="flex-1 text-ink">{option}</span>
                {picked && <span className="text-xs font-semibold text-muted">{resultText.yourAnswer}</span>}
                {isCorrect && <span className="text-xs font-semibold text-green-800">{commonText.correct}</span>}
              </li>
            );
          })}
        </ul>
      )}

      {q.type === "truefalse" && (
        <div className="space-y-1 pl-10 text-sm">
          <p className="text-muted">
            {resultText.yourAnswerColon}{" "}
            <span className="font-semibold text-ink">
              {q.yourAnswer ? formatTrueFalse(q.yourAnswer) : resultText.none}
            </span>
          </p>
          {reveal && q.correctAnswer && (
            <p className="text-muted">
              {resultText.correctAnswerLabel}{" "}
              <span className="font-semibold text-green-700">
                {formatTrueFalse(q.correctAnswer)}
              </span>
            </p>
          )}
        </div>
      )}

      {q.type === "short" && (
        <div className="space-y-3 pl-10 text-sm">
          <div>
            <p className="mb-1 text-muted">{resultText.yourAnswer}</p>
            <p className="whitespace-pre-wrap rounded-xl bg-slate-50 px-3 py-2 text-ink">
              {q.yourAnswer || resultText.noAnswer}
            </p>
          </div>
          {reveal && q.correctAnswer && (
            <div>
              <p className="mb-1 text-muted">{resultText.modelAnswer}</p>
              <p className="whitespace-pre-wrap rounded-xl bg-green-50 px-3 py-2 text-ink">
                {q.correctAnswer}
              </p>
            </div>
          )}
        </div>
      )}

      <p className="pl-10 text-sm font-semibold text-ink">
        {q.marksObtained === null ? "?" : q.marksObtained}
        <span className="font-medium text-muted">{resultText.marksOutOf(q.marks)}</span>
      </p>
    </li>
  );
}

function WrittenResultView({ result }: { result: StudentWrittenResult }) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const showPassBadge = result.passed !== null && result.exam.passMarks > 0;

  return (
    <>
      <div className="animate-fade-up mt-4 rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-brand-100">{result.exam.title}</p>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white">
            {writtenText.badge}
          </span>
        </div>

        {result.needsReview || result.score === null ? (
          <div className="mt-4 rounded-xl bg-white/10 p-4">
            <p className="text-lg font-bold">{resultText.awaitingMarking}</p>
            <p className="mt-1 text-sm text-brand-100">{writtenText.resultPending}</p>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div>
              <p className="text-sm text-brand-100">{writtenText.resultScore}</p>
              <p className="text-5xl font-bold">
                {result.score}
                <span className="text-xl font-medium text-brand-100">
                  {resultText.scoreSuffix(result.totalMarks)}
                </span>
              </p>
            </div>
            {showPassBadge && (
              <span
                className={`mb-1 rounded-full px-3 py-1 text-sm font-semibold ${
                  result.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                }`}
              >
                {result.passed ? resultText.passed : resultText.notPassed}
              </span>
            )}
          </div>
        )}

        <p className="mt-4 text-xs text-brand-100">
          {resultText.submittedAt(formatDateTimeBn(result.submittedAt))}
        </p>
      </div>

      {result.teacherComment && result.teacherComment.trim() && (
        <div className="card mt-4">
          <p className="text-sm font-semibold text-ink">{writtenText.teacherComment}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{result.teacherComment}</p>
        </div>
      )}

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">{writtenText.yourPhotos}</h2>
          <span className="text-sm text-muted">
            {result.photos.length} {writtenText.photoWord}
          </span>
        </div>

        {result.photos.length === 0 ? (
          <div className="card text-sm text-muted">{writtenText.emptyPhotos}</div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {result.photos.map((photo, index) => (
              <button
                key={`${photo.url}-${index}`}
                type="button"
                onClick={() => setViewerIndex(index)}
                className="card overflow-hidden p-0 text-left transition hover:shadow-md"
              >
                <div className="aspect-[4/5] bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail URL is transformed at runtime */}
                  <img
                    src={cldThumb(safeImgSrc(photo.url), 400)}
                    alt={writtenText.page(index + 1)}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-3 py-2 text-sm font-medium text-ink">{writtenText.page(index + 1)}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      {viewerIndex !== null && result.photos[viewerIndex] && (
        <PhotoViewer
          photos={result.photos.map((p) => ({ url: p.url }))}
          index={viewerIndex}
          title={result.exam.title}
          onClose={() => setViewerIndex(null)}
          onIndexChange={setViewerIndex}
          labels={{
            close: writtenText.close,
            prev: writtenText.prev,
            next: writtenText.next,
            openOriginal: writtenText.viewLarge,
            page: (n, total) => `${writtenText.page(n)} / ${total}`,
          }}
        />
      )}
    </>
  );
}

export default function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [result, setResult] = useState<ResultDetail | StudentWrittenResult | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/results/${attemptId}`)}`);
    }
  }, [authLoading, user, router, attemptId]);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    api<ResultDetail | StudentWrittenResult>(`/api/attempts/${attemptId}/result`)
      .then((data) => {
        if (!cancelled) setResult(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(friendlyError(err, resultText.fallbackLoadError));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attemptId, authLoading, user, retryKey]);

  function retry() {
    setError("");
    setResult(null);
    setRetryKey((n) => n + 1);
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const isWritten = result?.kind === "written";
  const mcq = !isWritten ? (result as ResultDetail | null) : null;
  const showPassBadge =
    mcq !== null && mcq.passed !== null && mcq.exam.passMarks > 0;

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-2xl px-4 py-8">
        <Link
          href="/dashboard/results"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> {studentText.results.title}
        </Link>

        {error ? (
          <div className="card mt-4 text-center">
            <p className="font-medium text-ink">{resultText.loadErrorHeading}</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {commonText.tryAgain}
            </button>
          </div>
        ) : result === null ? (
          <div className="mt-4 space-y-3">
            <div className="card h-36 animate-pulse bg-slate-100" />
            <div className="card h-40 animate-pulse bg-slate-100" />
          </div>
        ) : isWritten ? (
          <WrittenResultView result={result as StudentWrittenResult} />
        ) : (
          <>
            {/* Summary */}
            <div className="animate-fade-up mt-4 rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
              <p className="text-sm text-brand-100">{mcq!.exam.title}</p>

              {mcq!.needsReview ? (
                <>
                  <p className="mt-2 text-xl font-bold">{resultText.awaitingMarking}</p>
                  <p className="mt-1 text-sm text-brand-100">
                    {resultText.awaitingShortAnswers(mcq!.score ?? 0, mcq!.totalMarks)}
                  </p>
                </>
              ) : (
                <div className="mt-2 flex flex-wrap items-end gap-3">
                  <p className="text-5xl font-bold">
                    {mcq!.score ?? "—"}
                    <span className="text-xl font-medium text-brand-100">
                      {resultText.scoreSuffix(mcq!.totalMarks)}
                    </span>
                  </p>
                  {showPassBadge && (
                    <span
                      className={`mb-1 rounded-full px-3 py-1 text-sm font-semibold ${
                        mcq!.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {mcq!.passed ? resultText.passed : resultText.notPassed}
                    </span>
                  )}
                </div>
              )}

              <p className="mt-4 text-xs text-brand-100">
                {resultText.submittedAt(formatDateTimeBn(mcq!.submittedAt))}
              </p>
            </div>

            {!mcq!.correctAnswersVisible && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <Lock size={18} className="mt-0.5 shrink-0" />
                <p>{resultText.answersHiddenNotice}</p>
              </div>
            )}

            <ol className="mt-6 space-y-4">
              {mcq!.questions.map((q, index) => (
                <QuestionResult
                  key={q.questionId}
                  q={q}
                  index={index}
                  reveal={mcq!.correctAnswersVisible}
                />
              ))}
            </ol>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
