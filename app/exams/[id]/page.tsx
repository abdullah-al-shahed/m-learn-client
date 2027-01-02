"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
} from "lucide-react";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError, friendlyError } from "@/lib/api";
import { examCourseLabel, formatDateTimeBn } from "@/lib/format";
import type { Exam, ExamQuestion } from "@/lib/types";
import WrittenExam from "@/components/exam/WrittenExam";
import { commonText, examRunText, formatTrueFalse, optionLetters, studentText } from "@/lib/text";

type StartResponse = {
  message?: string;
  attemptId: string;
  startedAt?: string;
  endsAt: string;
  serverTime?: string;
  answers?: Record<string, string>;
  questions: ExamQuestion[];
};

type Phase = "loading" | "intro" | "running" | "submitted" | "error";
type SaveState = "saved" | "pending" | "saving" | "offline";

const LETTERS = optionLetters;
const AUTOSAVE_MS = 30000;
const backupKey = (attemptId: string) => `mla_attempt_${attemptId}`;
function currentTime(): number {
  return Date.now();
}

function formatClock(total: number): string {
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

const SAVE_LABEL: Record<SaveState, { text: string; dot: string }> = {
  saved: { text: examRunText.saveSaved, dot: "bg-success" },
  pending: { text: examRunText.savePending, dot: "bg-accent-500" },
  saving: { text: examRunText.saveSaving, dot: "bg-accent-500" },
  offline: { text: examRunText.saveOffline, dot: "bg-danger" },
};

function startExamError(err: unknown): string {
  // Server returns this 403 for non-student roles (including admin). In the
  // exam-start flow only, show a clear Bengali message instead of the generic
  // permission text (which would be confusing on a student exam page).
  if (err instanceof ApiError && err.status === 403 && err.message === "You do not have permission to do this") {
    return examRunText.adminCannotTake;
  }
  return friendlyError(err, examRunText.fallbackStartError);
}

function rawErrorDetail(err: unknown): string {
  if (process.env.NODE_ENV === "production") return "";
  if (err instanceof ApiError) {
    const code = err.code ? ` [${err.code}]` : "";
    return `${err.status}: ${err.message}${code}`;
  }
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  return String(err);
}

function logDevError(context: string, err: unknown): void {
  if (process.env.NODE_ENV === "production") return;
  const stack = err instanceof Error && err.stack ? err.stack : err;
  console.error(context, stack, err);
}

export default function TakeExamPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [phase, setPhase] = useState<Phase>("loading");
  const [exam, setExam] = useState<Exam | null>(null);
  const [error, setError] = useState("");
  const [errorDetail, setErrorDetail] = useState("");
  const [startRetryInfo, setStartRetryInfo] = useState<{ message: string; detail: string } | null>(null);
  const [starting, setStarting] = useState(false);

  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);

  const [remaining, setRemaining] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Refs hold values that timers and callbacks must always see fresh
  const answersRef = useRef<Record<string, string>>({});
  const dirtyRef = useRef<Set<string>>(new Set());
  const offsetRef = useRef(0); // server time minus device time
  const endsAtRef = useRef(0);
  const savingRef = useRef<Promise<boolean> | null>(null);
  const submittingRef = useRef(false);
  const submittedRef = useRef(false);
  const timeUpSubmitFailedRef = useRef(false);
  const [timeUpSubmitFailed, setTimeUpSubmitFailed] = useState(false);

  const secondsLeft = useCallback(() => {
    const serverNow = currentTime() + offsetRef.current;
    return Math.max(0, Math.ceil((endsAtRef.current - serverNow) / 1000));
  }, []);

  // Must be signed in
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/exams/${id}`)}`);
    }
  }, [authLoading, user, router, id]);

  // Load exam info for the intro screen
  useEffect(() => {
    if (authLoading || !user || user.role !== "student") return;
    let cancelled = false;

    api<{ exams: Exam[] }>("/api/exams")
      .then((data) => {
        if (cancelled) return;
        const found = data.exams.find((item) => item._id === id);
        if (!found) {
          setError(examRunText.notFound);
          setErrorDetail("");
          setPhase("error");
          return;
        }
        setExam(found);
        setPhase("intro");
      })
      .catch((err) => {
        if (cancelled) return;
        // Stale/expired token: api.ts already cleared the token and dispatched
        // mla:unauthorized, but handle it here too so this page never gets stuck
        // on a generic error when the session is no longer valid.
        if (err instanceof ApiError && err.status === 401) {
          // api.ts already cleared the stale token and dispatched mla:unauthorized.
          router.replace(`/sign-in?next=${encodeURIComponent(`/exams/${id}`)}`);
          return;
        }
        setError(friendlyError(err, examRunText.fallbackLoadError));
        setErrorDetail(rawErrorDetail(err));
        setPhase("error");
      });

    return () => {
      cancelled = true;
    };
  }, [id, authLoading, user, router]);

  async function handleStart() {
    if (user?.role === "admin") {
      setError(examRunText.adminCannotTake);
      setErrorDetail("");
      setPhase("error");
      return;
    }
    setStarting(true);
    setError("");
    setErrorDetail("");
    setStartRetryInfo(null);
    try {
      // 1) API call only. A failure here means /start itself failed.
      let data: StartResponse;
      try {
        // Starts a new attempt, or resumes the one already in progress
        data = await api<StartResponse>(`/api/exams/${id}/start`, {
          method: "POST",
        });
      } catch (err) {
        logDevError("Exam start request failed:", err);
        if (err instanceof ApiError && err.status === 401) {
          // Stale/expired token. api.ts clears the rejected token and signals
          // AuthProvider; make sure we land on sign-in rather than the error card.
          router.replace(`/sign-in?next=${encodeURIComponent(`/exams/${id}`)}`);
          return;
        }
        if (err instanceof ApiError && err.status === 403 && err.code === "MUST_CHANGE_PASSWORD") {
          // AuthProvider/StudentShell will redirect to /change-password; don't
          // replace that with a generic exam error.
          return;
        }
        setError(startExamError(err));
        setErrorDetail(rawErrorDetail(err));
        setPhase("error");
        return;
      }

      // 2) Post-processing AFTER a successful start/resume. The attempt already
      // exists on the server, so a failure here must never show "could not start".
      try {
        if (!data || typeof data.attemptId !== "string" || !data.attemptId) {
          throw new Error("Start response is missing attemptId");
        }
        const endsAtMs = new Date(data.endsAt).getTime();
        if (!Number.isFinite(endsAtMs)) {
          throw new Error(`Invalid endsAt in start response: ${String(data.endsAt)}`);
        }
        const list = Array.isArray(data.questions) ? data.questions : [];
        const aid = data.attemptId;
        const merged: Record<string, string> = {
          ...(data.answers ?? {}),
        };

        dirtyRef.current.clear();
        // Answers kept on this phone that the server may not have yet
        try {
          const raw = localStorage.getItem(backupKey(aid));
          if (raw) {
            const local = JSON.parse(raw) as Record<string, string> | null;
            if (local && typeof local === "object" && !Array.isArray(local)) {
              for (const [qid, value] of Object.entries(local)) {
                if (typeof value === "string" && merged[qid] !== value) {
                  merged[qid] = value;
                  dirtyRef.current.add(qid);
                }
              }
            }
          }
        } catch {
          /* ignore a broken backup */
        }

        answersRef.current = merged;
        const serverMs = data.serverTime ? new Date(data.serverTime).getTime() : NaN;
        offsetRef.current = Number.isFinite(serverMs) ? serverMs - currentTime() : 0;
        endsAtRef.current = endsAtMs;

        submittedRef.current = false;
        setAttemptId(aid);
        setQuestions(list);
        setAnswers(merged);
        setCurrent(0);
        setRemaining(secondsLeft());
        setSaveState(dirtyRef.current.size ? "pending" : "saved");
        setPhase("running");
      } catch (err) {
        logDevError("Exam start post-processing failed:", err);
        // Stay on the exam intro with a neutral retry button that resumes via /start.
        setStartRetryInfo({
          message: examRunText.startUiRetry,
          detail: rawErrorDetail(err),
        });
        setPhase("intro");
      }
    } finally {
      setStarting(false);
    }
  }

  function setAnswer(questionId: string, value: string) {
    answersRef.current = { ...answersRef.current, [questionId]: value };
    dirtyRef.current.add(questionId);
    setAnswers(answersRef.current);
    setSaveState("pending");
    try {
      localStorage.setItem(
        backupKey(attemptId),
        JSON.stringify(answersRef.current),
      );
    } catch {
      /* storage full or blocked, server save still works */
    }
  }

  // Send only the changed answers to the server
  const saveNow = useCallback(async (): Promise<boolean> => {
    if (!attemptId) return true;
    if (savingRef.current) {
      await savingRef.current;
      if (dirtyRef.current.size === 0) return true;
    }
    if (dirtyRef.current.size === 0) return true;

    const run = (async (): Promise<boolean> => {
      const ids = Array.from(dirtyRef.current);
      const payload: Record<string, string> = {};
      ids.forEach((qid) => {
        payload[qid] = answersRef.current[qid] ?? "";
      });

      setSaveState("saving");
      try {
        await api(`/api/attempts/${attemptId}/answers`, {
          method: "PATCH",
          body: { answers: payload },
        });
        // Keep it marked dirty if the student changed it again while saving
        ids.forEach((qid) => {
          if ((answersRef.current[qid] ?? "") === payload[qid]) {
            dirtyRef.current.delete(qid);
          }
        });
        setSaveState(dirtyRef.current.size ? "pending" : "saved");
        return true;
      } catch {
        setSaveState("offline");
        return false;
      } finally {
        savingRef.current = null;
      }
    })();

    savingRef.current = run;
    return run;
  }, [attemptId]);

  const submitExam = useCallback(
    async (auto: boolean) => {
      if (submittedRef.current || submittingRef.current) return;
      if (timeUpSubmitFailedRef.current && auto) return;
      submittingRef.current = true;
      setSubmitting(true);
      setSubmitError("");

      try {
        const saved = await saveNow();
        // A manual submit must not lose answers. At time-up we submit regardless.
        if (!saved && !auto) {
          setSubmitError(examRunText.saveFailed);
          return;
        }

        await api(`/api/attempts/${attemptId}/submit`, { method: "POST" });
        submittedRef.current = true;
        try {
          localStorage.removeItem(backupKey(attemptId));
        } catch {
          /* ignore */
        }
        setConfirmOpen(false);
        setPhase("submitted");
      } catch (err) {
        if (err instanceof ApiError && err.message === "This attempt is already submitted") {
          submittedRef.current = true;
          try {
            localStorage.removeItem(backupKey(attemptId));
          } catch {
            /* ignore */
          }
          setConfirmOpen(false);
          setPhase("submitted");
          return;
        }
        if (auto && err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 408 && err.status !== 429) {
          timeUpSubmitFailedRef.current = true;
          setTimeUpSubmitFailed(true);
          setSubmitError(examRunText.submitFailed);
          return;
        }
        setSubmitError(friendlyError(err, examRunText.fallbackSubmitError));
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [attemptId, saveNow],
  );

  // Countdown: recalculated from the server-adjusted clock every second
  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => setRemaining(secondsLeft());
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [phase, secondsLeft]);

  // Auto-save every 30s, and as soon as the internet comes back
  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      saveNow();
    }, AUTOSAVE_MS);
    const onOnline = () => {
      saveNow();
    };
    window.addEventListener("online", onOnline);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", onOnline);
    };
  }, [phase, saveNow]);

  // Time is up: submit now, and keep retrying if the network is down
  useEffect(() => {
    if (phase !== "running" || remaining !== 0) return;

    const tick = () => {
      if (submittedRef.current || timeUpSubmitFailedRef.current) return;
      submitExam(true);
    };
    const first = setTimeout(tick, 0);
    const retry = setInterval(tick, 5000);

    return () => {
      clearTimeout(first);
      clearInterval(retry);
    };
  }, [phase, remaining, submitExam]);

  // Warn before closing when there are unsaved answers
  useEffect(() => {
    if (phase !== "running") return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (dirtyRef.current.size > 0 || savingRef.current) {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [phase]);

  /* ---------- Screens ---------- */

  if (authLoading || !user || (phase === "loading" && user.role !== "admin")) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-muted">
        <Spinner /> {commonText.loading}
      </div>
    );
  }

  const listHref = (exam?.kind ?? "mcq") === "written" ? "/written" : "/exams";

  if (user.role === "admin") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="card w-full text-center">
          <p className="font-semibold text-ink">{examRunText.cannotOpen}</p>
          <p className="mt-2 text-sm text-muted">{examRunText.adminCannotTake}</p>
          <Link href="/exams" className="btn btn-primary mt-5">
            {examRunText.backToExams}
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="card w-full text-center">
          <p className="font-semibold text-ink">{examRunText.cannotOpen}</p>
          <p className="mt-2 text-sm text-muted">{error}</p>
          {errorDetail && (
            <p className="mt-2 break-words text-xs text-muted">{errorDetail}</p>
          )}
          <Link href={listHref} className="btn btn-primary mt-5">
            {examRunText.backToExams}
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "submitted") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="card animate-fade-up w-full text-center">
          <CheckCircle2 size={56} className="mx-auto text-success" />
          <h1 className="mt-4 text-2xl font-bold text-ink">
            {examRunText.submittedTitle}
          </h1>
          <p className="mt-2 text-muted">{examRunText.submittedBody}</p>
          <Link href={listHref} className="btn btn-primary mt-6 w-full">
            {examRunText.backToExams}
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "intro" && exam) {
    if ((exam.kind ?? "mcq") === "written") {
      return <WrittenExam exam={exam} />;
    }

    return (
      <div className="mx-auto min-h-screen max-w-xl px-4 py-8">
        <Link
          href="/exams"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> {studentText.back}
        </Link>

        <div className="card animate-fade-up mt-4 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-ink">{exam.title}</h1>
            <p className="mt-1 text-muted">{examCourseLabel(exam)}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-brand-50 p-4 text-sm">
            <div>
              <dt className="text-muted">{commonText.duration}</dt>
              <dd className="text-lg font-semibold text-brand-800">
                {commonText.minutes(exam.durationMin)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">{commonText.totalMarks}</dt>
              <dd className="text-lg font-semibold text-brand-800">
                {exam.totalMarks}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted">{examRunText.closesAt}</dt>
              <dd className="font-medium text-ink">
                {formatDateTimeBn(exam.endAt)}
              </dd>
            </div>
          </dl>

          <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
            {examRunText.introTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          {startRetryInfo && (
            <div
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900"
            >
              <p className="text-sm font-medium">{startRetryInfo.message}</p>
              {startRetryInfo.detail && (
                <p className="mt-2 break-words text-xs text-muted">{startRetryInfo.detail}</p>
              )}
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={starting}
            className="btn btn-primary w-full"
          >
            {starting ? (
              <>
                <Spinner /> {examRunText.starting}
              </>
            ) : startRetryInfo ? (
              <>
                <Play size={18} /> {commonText.tryAgain}
              </>
            ) : (
              <>
                <Play size={18} /> {commonText.startExam}
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Running ---------- */

  const question = questions[current];
  if (!question) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="card w-full text-center text-muted">
          {examRunText.noQuestions}
        </div>
      </div>
    );
  }

  const answeredCount = questions.filter(
    (q) => (answers[q._id] ?? "").trim() !== "",
  ).length;
  const isLast = current === questions.length - 1;
  const timeUp = remaining === 0;
  const lowTime = remaining !== null && remaining <= 300;
  const save = SAVE_LABEL[saveState];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {exam?.title}
            </p>
            <p className="text-xs text-muted">
              {examRunText.progress(current + 1, questions.length, answeredCount)}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
              <span className={`h-1.5 w-1.5 rounded-full ${save.dot}`} />
              {save.text}
            </p>
          </div>

          <div
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-lg font-bold tabular-nums ${
              lowTime
                ? "animate-pulse bg-red-50 text-red-700"
                : "bg-brand-50 text-brand-800"
            }`}
            aria-label={examRunText.timeLeft}
          >
            <Clock size={18} />
            {remaining === null ? "--:--" : formatClock(remaining)}
          </div>
        </div>
        <div className="h-1 bg-slate-100">
          <div
            className="h-full bg-brand-600 transition-all duration-300"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        {/* Question number strip */}
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
          {questions.map((q, index) => {
            const answered = (answers[q._id] ?? "").trim() !== "";
            const active = index === current;
            return (
              <button
                key={q._id}
                onClick={() => setCurrent(index)}
                aria-label={examRunText.goToQuestion(index + 1)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition ${
                  active
                    ? "bg-brand-800 text-white ring-2 ring-accent-400"
                    : answered
                      ? "bg-brand-100 text-brand-800"
                      : "bg-white text-muted ring-1 ring-line"
                }`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        <div key={question._id} className="card animate-fade-up space-y-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg font-medium leading-relaxed text-ink">
              {question.text}
            </p>
            <span className="shrink-0 rounded-full bg-accent-400/20 px-2.5 py-1 text-xs font-semibold text-ink">
              {examRunText.marks(question.marks)}
            </span>
          </div>

          {question.type === "mcq" && (
            <div className="space-y-3">
              {question.options.map((option, index) => {
                const selected = answers[question._id] === String(index);
                return (
                  <button
                    key={index}
                    onClick={() => setAnswer(question._id, String(index))}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${
                      selected
                        ? "border-brand-600 bg-brand-50"
                        : "border-line bg-white hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        selected
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 text-muted"
                      }`}
                    >
                      {LETTERS[index]}
                    </span>
                    <span className="text-ink">{option}</span>
                  </button>
                );
              })}
            </div>
          )}

          {question.type === "truefalse" && (
            <div className="grid grid-cols-2 gap-3">
              {["true", "false"].map((value) => {
                const selected = answers[question._id] === value;
                return (
                  <button
                    key={value}
                    onClick={() => setAnswer(question._id, value)}
                    className={`min-h-14 rounded-xl border-2 text-base font-semibold capitalize transition ${
                      selected
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-line bg-white text-muted hover:border-slate-300"
                    }`}
                  >
                    {formatTrueFalse(value)}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === "short" && (
            <textarea
              rows={6}
              value={answers[question._id] ?? ""}
              onChange={(e) => setAnswer(question._id, e.target.value)}
              placeholder={examRunText.writeAnswerPlaceholder}
              className="input resize-none"
            />
          )}
        </div>
      </main>

      {/* Bottom navigation */}
      <footer className="sticky bottom-0 border-t border-line bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => setCurrent((n) => Math.max(0, n - 1))}
            disabled={current === 0}
            className="btn btn-outline"
          >
            <ChevronLeft size={18} /> {commonText.previous}
          </button>

          {isLast ? (
            <button
              onClick={() => {
                setSubmitError("");
                setConfirmOpen(true);
              }}
              className="btn btn-accent"
            >
              {examRunText.submitExam}
            </button>
          ) : (
            <button
              onClick={() => setCurrent((n) => n + 1)}
              className="btn btn-primary"
            >
              {examRunText.next} <ChevronRight size={18} />
            </button>
          )}
        </div>
      </footer>

      {/* Confirm submit */}
      {confirmOpen && !timeUp && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mcq-confirm-submit-title"
            className="card animate-fade-up max-h-[90vh] w-full max-w-sm space-y-4 overflow-y-auto"
          >
            <h2 id="mcq-confirm-submit-title" className="text-lg font-semibold text-ink">
              {examRunText.confirmTitle}
            </h2>
            <p className="text-sm text-muted">
              {examRunText.confirmSummary(answeredCount, questions.length)}
              {answeredCount < questions.length && examRunText.confirmUnanswered}{" "}
              {examRunText.confirmNoChanges}
            </p>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="btn btn-outline flex-1"
              >
                {examRunText.keepWorking}
              </button>
              <button
                onClick={() => submitExam(false)}
                disabled={submitting}
                className="btn btn-primary flex-1"
              >
                {submitting ? <Spinner /> : commonText.submit}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time is up */}
      {timeUp && !timeUpSubmitFailed && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mcq-time-up-title"
            className="card max-h-[90vh] w-full max-w-sm space-y-3 overflow-y-auto text-center"
          >
            <Spinner />
            <p id="mcq-time-up-title" className="font-semibold text-ink">{examRunText.timeUp}</p>
            {submitError && (
              <p className="text-sm text-red-700">
                {submitError} {examRunText.retrying}
              </p>
            )}
          </div>
        </div>
      )}

      {timeUp && timeUpSubmitFailed && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mcq-time-up-failed-title"
            className="card max-h-[90vh] w-full max-w-sm space-y-4 overflow-y-auto text-center"
          >
            <p id="mcq-time-up-failed-title" className="text-lg font-semibold text-ink">{examRunText.submitFailed}</p>
            <p className="text-sm text-muted">{submitError}</p>
            <div className="flex flex-col gap-2">
              <Link href="/dashboard/results" className="btn btn-primary w-full min-h-11">
                {studentText.results.title}
              </Link>
              <Link href="/dashboard" className="btn btn-outline w-full min-h-11">
                {studentText.nav.home}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
