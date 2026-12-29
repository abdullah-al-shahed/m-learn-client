"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Play } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { examCourseLabel, formatDateTime } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { commonText, examListText } from "@/lib/text";

type Status = "live" | "upcoming" | "closed";

function getStatus(exam: Exam, now: number): Status {
  if (now < new Date(exam.startAt).getTime()) return "upcoming";
  if (now >= new Date(exam.endAt).getTime()) return "closed";
  return "live";
}

// "2d 3h", "3h 20m", "12m"
function timeUntil(target: string, now: number): string {
  const minutes = Math.max(
    1,
    Math.ceil((new Date(target).getTime() - now) / 60000),
  );
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return examListText.timeDaysHours(d, h);
  if (h > 0) return examListText.timeHoursMins(h, m);
  return examListText.timeMins(m);
}

const BADGE: Record<Status, { label: string; className: string }> = {
  live: { label: examListText.liveNow, className: "bg-green-100 text-success" },
  upcoming: { label: examListText.upcoming, className: "bg-brand-50 text-brand-800" },
  closed: { label: examListText.closed, className: "bg-slate-100 text-muted" },
};

const ORDER: Record<Status, number> = { live: 0, upcoming: 1, closed: 2 };

export default function ExamsPage() {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  // keep statuses fresh while the page stays open
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    api<{ exams: Exam[] }>("/api/exams")
      .then((data) => {
        if (!cancelled) setExams(data.exams);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : examListText.fallbackLoadError,
          );
        }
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

  const sorted = exams
    ? [...exams].sort((a, b) => {
        const sa = getStatus(a, now);
        const sb = getStatus(b, now);
        if (sa !== sb) return ORDER[sa] - ORDER[sb];
        const ta = new Date(a.startAt).getTime();
        const tb = new Date(b.startAt).getTime();
        // upcoming: soonest first, everything else: newest first
        return sa === "upcoming" ? ta - tb : tb - ta;
      })
    : null;

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold text-ink">{examListText.title}</h1>
        <p className="mt-2 text-muted">{examListText.subtitle}</p>

        <div className="mt-8 space-y-4">
          {error ? (
            <div className="card text-center">
              <p className="font-medium text-ink">
                {examListText.loadErrorHeading}
              </p>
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
            <div className="card text-center text-muted">{examListText.empty}</div>
          ) : (
            sorted.map((exam) => {
              const status = getStatus(exam, now);
              const badge = BADGE[status];

              return (
                <div key={exam._id} className="card animate-fade-up space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-semibold text-ink">{exam.title}</h2>
                      <p className="mt-0.5 truncate text-sm text-muted">
                        {examCourseLabel(exam)}
                      </p>
                    </div>
                    <span
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                    >
                      {status === "live" && (
                        <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
                      )}
                      {badge.label}
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-muted">{examListText.opens}</dt>
                      <dd className="font-medium text-ink">
                        {formatDateTime(exam.startAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">{examListText.closes}</dt>
                      <dd className="font-medium text-ink">
                        {formatDateTime(exam.endAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">{commonText.duration}</dt>
                      <dd className="font-medium text-ink">
                        {commonText.minutes(exam.durationMin)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">{commonText.totalMarks}</dt>
                      <dd className="font-medium text-ink">
                        {exam.totalMarks}
                      </dd>
                    </div>
                  </dl>

                  {status === "live" &&
                    (user ? (
                      <Link
                        href={`/exams/${exam._id}`}
                        className="btn btn-primary w-full sm:w-auto"
                      >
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
                      <Clock size={16} />{" "}
                      {examListText.opensIn(timeUntil(exam.startAt, now))}
                    </p>
                  )}

                  {status === "closed" && (
                    <p className="text-sm text-muted">{examListText.closedNotice}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
