"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Play } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { api, friendlyError } from "@/lib/api";
import { examCourseLabel, formatDateTimeBn } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { commonText, examListText, examTabsText, writtenText } from "@/lib/text";

type Status = "live" | "upcoming" | "closed";

function getStatus(exam: Exam, now: number): Status {
  if (now < new Date(exam.startAt).getTime()) return "upcoming";
  if (now >= new Date(exam.endAt).getTime()) return "closed";
  return "live";
}

function timeUntil(target: string, now: number): string {
  const minutes = Math.max(1, Math.ceil((new Date(target).getTime() - now) / 60000));
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return examListText.timeDaysHours(d, h);
  if (h > 0) return examListText.timeHoursMins(h, m);
  return examListText.timeMins(m);
}

const BADGE: Record<Status, { label: string; className: string }> = {
  live: { label: examListText.liveNow, className: "bg-green-100 text-green-800" },
  upcoming: { label: examListText.upcoming, className: "bg-brand-50 text-brand-800" },
  closed: { label: examListText.closed, className: "bg-slate-100 text-muted" },
};

const ORDER: Record<Status, number> = { live: 0, upcoming: 1, closed: 2 };

function ExamTabs({ current }: { current: "mcq" | "written" }) {
  const base =
    "inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition";
  return (
    <div className="mt-5 inline-flex w-full max-w-md gap-1 rounded-2xl bg-slate-100 p-1">
      <Link
        href="/exams"
        className={`${base} ${
          current === "mcq" ? "bg-white text-brand-800 shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        {examTabsText.mcq}
      </Link>
      <Link
        href="/written"
        className={`${base} ${
          current === "written" ? "bg-white text-brand-800 shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        {examTabsText.written}
      </Link>
    </div>
  );
}

export default function ExamListView({ kind }: { kind: "mcq" | "written" }) {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState<number>(0);
  const [clockReady, setClockReady] = useState(false);

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      setClockReady(true);
    };
    const initial = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<{ exams: Exam[] }>("/api/exams")
      .then((data) => {
        if (!cancelled) setExams(data.exams);
      })
      .catch((err) => {
        if (!cancelled) setError(friendlyError(err, examListText.fallbackLoadError));
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setExams(null);
    setAttempt((n) => n + 1);
  }

  const filtered =
    exams && clockReady ? exams.filter((exam) => (exam.kind ?? "mcq") === kind) : null;
  const sorted = filtered
    ? [...filtered].sort((a, b) => {
        const sa = getStatus(a, now);
        const sb = getStatus(b, now);
        if (sa !== sb) return ORDER[sa] - ORDER[sb];
        const ta = new Date(a.startAt).getTime();
        const tb = new Date(b.startAt).getTime();
        return sa === "upcoming" ? ta - tb : tb - ta;
      })
    : null;

  const title = kind === "mcq" ? examTabsText.mcqTitle : examTabsText.writtenTitle;
  const subtitle = kind === "mcq" ? examListText.subtitle : examTabsText.writtenSubtitle;
  const emptyText = kind === "mcq" ? examTabsText.mcqEmpty : examTabsText.writtenEmpty;

  return (
    <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-ink">{title}</h1>
      <p className="mt-2 text-muted">{subtitle}</p>
      <ExamTabs current={kind} />

      <div className="mt-8 space-y-4">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">{examListText.loadErrorHeading}</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {commonText.tryAgain}
            </button>
          </div>
        ) : sorted === null ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-32 animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))
        ) : sorted.length === 0 ? (
          <div className="card text-center text-muted">{emptyText}</div>
        ) : (
          sorted.map((exam) => {
            const status = getStatus(exam, now);
            const badge = BADGE[status];
            const isWritten = (exam.kind ?? "mcq") === "written";

            return (
              <div key={exam._id} className="card animate-fade-up space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-ink">{exam.title}</h2>
                    <p className="mt-0.5 truncate text-sm text-muted">{examCourseLabel(exam)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {isWritten && (
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                        {writtenText.badge}
                      </span>
                    )}
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                    >
                      {status === "live" && <span className="h-2 w-2 animate-pulse rounded-full bg-success" />}
                      {badge.label}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-muted">{examListText.opens}</dt>
                    <dd className="font-medium text-ink">{formatDateTimeBn(exam.startAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{examListText.closes}</dt>
                    <dd className="font-medium text-ink">{formatDateTimeBn(exam.endAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{commonText.duration}</dt>
                    <dd className="font-medium text-ink">{commonText.minutes(exam.durationMin)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{commonText.totalMarks}</dt>
                    <dd className="font-medium text-ink">{exam.totalMarks}</dd>
                  </div>
                </dl>

                {status === "live" &&
                  (user ? (
                    <Link href={`/exams/${exam._id}`} className="btn btn-primary w-full sm:w-auto">
                      <Play size={18} /> {commonText.startExam}
                    </Link>
                  ) : (
                    <Link
                      href={`/sign-in?next=${encodeURIComponent(`/exams/${exam._id}`)}`}
                      className="btn btn-accent w-full sm:w-auto"
                    >
                      {examListText.signInToStart}
                    </Link>
                  ))}

                {status === "upcoming" && (
                  <p className="flex items-center gap-2 text-sm font-medium text-brand-800">
                    <Clock size={16} /> {examListText.opensIn(timeUntil(exam.startAt, now))}
                  </p>
                )}

                {status === "closed" && <p className="text-sm text-muted">{examListText.closedNotice}</p>}
              </div>
            );
          })
        )}
      </div>
    </main>
  );
}
