"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Play } from "lucide-react";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Exam, ExamQuestion } from "@/lib/types";

type StartResponse = {
  attempt: {
    _id: string;
    endsAt: string;
    answers?: Record<string, string>;
  };
  questions: ExamQuestion[];
  serverTime?: string;
};

type Phase = "loading" | "intro" | "running" | "error";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function TakeExamPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [phase, setPhase] = useState<Phase>("loading");
  const [exam, setExam] = useState<Exam | null>(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);

  // Must be signed in
  useEffect(() => {
    if (!authLoading && !user) router.replace("/sign-in");
  }, [authLoading, user, router]);

  // Load exam info for the intro screen
  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    api<{ exams: Exam[] }>("/api/exams")
      .then((data) => {
        if (cancelled) return;
        const found = data.exams.find((item) => item._id === id);
        if (!found) {
          setError("This exam was not found.");
          setPhase("error");
          return;
        }
        setExam(found);
        setPhase("intro");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Could not load the exam");
        setPhase("error");
      });

    return () => {
      cancelled = true;
    };
  }, [id, authLoading, user]);

  async function handleStart() {
    setStarting(true);
    setError("");
    try {
      // Starts a new attempt, or resumes the one already in progress
      const data = await api<StartResponse>(`/api/exams/${id}/start`, {
        method: "POST",
      });
      console.log("start response:", data);
      setAttemptId(data.attempt._id);
      setQuestions(data.questions);
      setAnswers(data.attempt.answers ?? {});
      setCurrent(0);
      setPhase("running");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start the exam");
      setPhase("error");
    } finally {
      setStarting(false);
    }
  }

  function setAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  /* ---------- Screens ---------- */

  if (phase === "loading" || authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <div className="card w-full text-center">
          <p className="font-semibold text-ink">We can&apos;t open this exam</p>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <Link href="/exams" className="btn btn-primary mt-5">
            Back to exams
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "intro" && exam) {
    return (
      <div className="mx-auto min-h-screen max-w-xl px-4 py-8">
        <Link
          href="/exams"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> All exams
        </Link>

        <div className="card animate-fade-up mt-4 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-ink">{exam.title}</h1>
            <p className="mt-1 text-muted">{exam.course?.title}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-brand-50 p-4 text-sm">
            <div>
              <dt className="text-muted">Duration</dt>
              <dd className="text-lg font-semibold text-brand-800">{exam.durationMin} min</dd>
            </div>
            <div>
              <dt className="text-muted">Total marks</dt>
              <dd className="text-lg font-semibold text-brand-800">{exam.totalMarks}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted">Closes at</dt>
              <dd className="font-medium text-ink">{formatDateTime(exam.endAt)}</dd>
            </div>
          </dl>

          <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
            <li>The timer starts the moment you press Start.</li>
            <li>Your answers are saved automatically while you work.</li>
            <li>When time runs out, your exam is submitted automatically.</li>
            <li>Keep your internet connection on until you submit.</li>
          </ul>

          <button onClick={handleStart} disabled={starting} className="btn btn-primary w-full">
            {starting ? (
              <>
                <Spinner /> Starting...
              </>
            ) : (
              <>
                <Play size={18} /> Start exam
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
        <div className="card w-full text-center text-muted">This exam has no questions.</div>
      </div>
    );
  }

  const answeredCount = questions.filter((q) => (answers[q._id] ?? "").trim() !== "").length;
  const isLast = current === questions.length - 1;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{exam?.title}</p>
            <p className="text-xs text-muted">
              Question {current + 1} of {questions.length} · {answeredCount} answered
            </p>
          </div>
          {/* Timer goes here in the next step */}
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
                aria-label={`Go to question ${index + 1}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition ${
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
            <p className="text-lg font-medium leading-relaxed text-ink">{question.text}</p>
            <span className="shrink-0 rounded-full bg-accent-400/20 px-2.5 py-1 text-xs font-semibold text-ink">
              {question.marks} {question.marks === 1 ? "mark" : "marks"}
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
                        selected ? "bg-brand-600 text-white" : "bg-slate-100 text-muted"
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
                    {value}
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
              placeholder="Write your answer here"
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
            <ChevronLeft size={18} /> Previous
          </button>

          {isLast ? (
            <span className="text-sm text-muted">Submit comes next step</span>
          ) : (
            <button onClick={() => setCurrent((n) => n + 1)} className="btn btn-primary">
              Next <ChevronRight size={18} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}