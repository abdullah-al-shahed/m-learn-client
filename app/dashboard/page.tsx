"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  HelpCircle,
  Play,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { api, friendlyError } from "@/lib/api";
import { examCourseLabel, formatDateTimeBn } from "@/lib/format";
import type { Exam, ResultSummary, StudentSummary } from "@/lib/types";
import { dashboardText, examListText, resultText, studentText, writtenText } from "@/lib/text";

type Tile = {
  href: string;
  title: string;
  hint: string;
  icon: typeof BookOpen;
  tint: string;
  iconColor: string;
  badge?: string | null;
  disabled?: boolean;
};

type FeaturedExam = { exam: Exam; status: "live" | "upcoming" };
type LoadState<T> =
  | { status: "loading" }
  | { status: "hidden" }
  | { status: "ready"; data: T | null };

// Clock access lives outside components/hooks for the React Compiler
function currentTime(): number {
  return Date.now();
}

function examStatus(exam: Exam, now: number): "live" | "upcoming" | "closed" {
  if (now >= new Date(exam.endAt).getTime()) return "closed";
  if (now < new Date(exam.startAt).getTime()) return "upcoming";
  return "live";
}

function pickFeaturedExam(exams: Exam[], now: number): FeaturedExam | null {
  const live = exams
    .filter((exam) => examStatus(exam, now) === "live")
    .sort((a, b) => new Date(a.endAt).getTime() - new Date(b.endAt).getTime());
  if (live.length > 0) return { exam: live[0], status: "live" };

  const upcoming = exams
    .filter((exam) => examStatus(exam, now) === "upcoming")
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  if (upcoming.length > 0) return { exam: upcoming[0], status: "upcoming" };

  return null;
}

function latestResult(results: ResultSummary[]): ResultSummary | null {
  return (
    [...results].sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    )[0] ?? null
  );
}

function SummarySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-3xl bg-slate-200" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="card space-y-3 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-slate-200" />
        <div className="h-4 w-24 rounded bg-slate-200" />
      </div>
      <div className="h-5 w-3/4 rounded bg-slate-200" />
      <div className="h-4 w-1/2 rounded bg-slate-200" />
      <div className="h-11 w-full rounded-xl bg-slate-200" />
    </div>
  );
}

function FeaturedExamCard({ featured }: { featured: FeaturedExam | null }) {
  const isLive = featured?.status === "live";
  const timeLabel = isLive ? examListText.closes : examListText.opens;
  const timeValue = featured
    ? isLive
      ? featured.exam.endAt
      : featured.exam.startAt
    : "";

  return (
    <section className="card flex min-w-0 w-full flex-col justify-between gap-4">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ClipboardCheck size={22} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">
              {dashboardText.examCardTitle}
            </h2>
            {featured && (
              <p className="truncate text-xs text-muted">
                {examCourseLabel(featured.exam)}
              </p>
            )}
          </div>
        </div>
        {featured && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {(featured.exam.kind ?? "mcq") === "written" && (
              <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-violet-700">
                {writtenText.badge}
              </span>
            )}
            <span
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isLive ? "bg-green-100 text-green-800" : "bg-brand-50 text-brand-800"
              }`}
            >
              {isLive && (
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
              )}
              {isLive ? examListText.liveNow : examListText.upcoming}
            </span>
          </div>
        )}
      </div>

      {featured ? (
        <>
          <div className="min-w-0">
            <p className="line-clamp-2 break-words text-base font-bold text-ink">
              {featured.exam.title}
            </p>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted">
              <Clock size={14} className="shrink-0" />
              <span className="min-w-0 break-words">
                {timeLabel}: {formatDateTimeBn(timeValue)}
              </span>
            </p>
          </div>
          <Link
            href={isLive ? `/exams/${featured.exam._id}` : "/exams"}
            className={`btn min-h-11 w-full ${isLive ? "btn-primary" : "btn-outline"}`}
          >
            {isLive ? <Play size={18} /> : <ArrowRight size={18} />}
            {isLive ? dashboardText.startNow : dashboardText.seeExams}
          </Link>
        </>
      ) : (
        <p className="text-sm text-muted">{dashboardText.noExam}</p>
      )}
    </section>
  );
}

function LastResultCard({ result }: { result: ResultSummary | null }) {
  const chip = result?.needsReview
    ? { label: resultText.awaitingMarking, className: "bg-amber-100 text-amber-700" }
    : result?.passed
      ? { label: resultText.passed, className: "bg-green-100 text-green-800" }
      : { label: resultText.notPassed, className: "bg-red-100 text-red-700" };

  return (
    <section className="card flex min-w-0 w-full flex-col justify-between gap-4">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Trophy size={22} />
          </span>
          <h2 className="min-w-0 text-sm font-semibold text-ink">
            {dashboardText.resultCardTitle}
          </h2>
        </div>
        <Link
          href="/dashboard/results"
          className="inline-flex min-h-9 shrink-0 items-center gap-0.5 text-xs font-semibold text-brand-800 transition hover:underline"
        >
          {dashboardText.seeAllResults}
          <ChevronRight size={14} />
        </Link>
      </div>

      {result ? (
        <>
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <p className="min-w-0 line-clamp-2 break-words text-base font-bold text-ink">
                {result.exam?.title ?? "\u2014"}
              </p>
              {(result.kind ?? result.exam?.kind ?? "mcq") === "written" && (
                <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                  {writtenText.badge}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold text-brand-800">
                {result.score ?? "\u2014"}
                <span className="text-sm font-medium text-muted">
                  {resultText.scoreSuffix(result.totalMarks)}
                </span>
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${chip.className}`}
              >
                {chip.label}
              </span>
            </div>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted">
              <Clock size={14} className="shrink-0" />
              <span className="min-w-0 break-words">{formatDateTimeBn(result.submittedAt)}</span>
            </p>
          </div>
          <Link
            href={`/results/${result.attemptId}`}
            className="btn btn-outline min-h-11 w-full"
          >
            {dashboardText.seeResult}
          </Link>
        </>
      ) : (
        <p className="text-sm text-muted">{dashboardText.noResult}</p>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [summary, setSummary] = useState<StudentSummary | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [examState, setExamState] = useState<LoadState<FeaturedExam>>({
    status: "loading",
  });
  const [resultState, setResultState] = useState<LoadState<ResultSummary>>({
    status: "loading",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fdashboard");
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    api<StudentSummary>("/api/student/summary")
      .then((data) => {
        if (!cancelled) setSummary(data);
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

  // Optional overview cards: a failure hides only that card and never breaks the dashboard.
  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    api<{ exams: Exam[] }>("/api/exams")
      .then((data) => {
        if (!cancelled) {
          setExamState({
            status: "ready",
            data: pickFeaturedExam(data.exams, currentTime()),
          });
        }
      })
      .catch(() => {
        if (!cancelled) setExamState({ status: "hidden" });
      });
    return () => {
      cancelled = true;
    };
  }, [loading, user]);

  useEffect(() => {
    if (loading || !user) return;
    let cancelled = false;
    api<{ results: ResultSummary[] }>("/api/attempts/my")
      .then((data) => {
        if (!cancelled) {
          setResultState({ status: "ready", data: latestResult(data.results) });
        }
      })
      .catch(() => {
        if (!cancelled) setResultState({ status: "hidden" });
      });
    return () => {
      cancelled = true;
    };
  }, [loading, user]);

  function retry() {
    setError("");
    setSummary(null);
    setRetryKey((n) => n + 1);
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const liveMcq = summary?.liveMcq ?? 0;
  const liveWritten = summary?.liveWritten ?? 0;
  const tiles: Tile[] = [
    {
      href: "/courses",
      title: studentText.tiles.courses.title,
      hint: studentText.tiles.courses.hint,
      icon: BookOpen,
      tint: "bg-sky-50",
      iconColor: "text-sky-700",
      badge: summary ? String(summary.courses) : null,
    },
    {
      href: "/exams",
      title: studentText.tiles.exams.title,
      hint: studentText.tiles.exams.hint,
      icon: ClipboardCheck,
      tint: "bg-emerald-50",
      iconColor: "text-emerald-700",
      badge: liveMcq > 0 ? studentText.liveCount(liveMcq) : null,
    },
    {
      href: "/dashboard/results",
      title: studentText.tiles.results.title,
      hint: studentText.tiles.results.hint,
      icon: Trophy,
      tint: "bg-amber-50",
      iconColor: "text-amber-700",
      badge: summary ? String(summary.completedExams) : null,
    },
    {
      href: "/notices",
      title: studentText.tiles.notices.title,
      hint: studentText.tiles.notices.hint,
      icon: Bell,
      tint: "bg-rose-50",
      iconColor: "text-rose-700",
      badge: summary && summary.newNotices > 0 ? String(summary.newNotices) : null,
    },
    {
      href: "/guide",
      title: studentText.tiles.guide.title,
      hint: studentText.tiles.guide.hint,
      icon: HelpCircle,
      tint: "bg-violet-50",
      iconColor: "text-violet-700",
    },
    {
      href: "/profile",
      title: studentText.tiles.profile.title,
      hint: studentText.tiles.profile.hint,
      icon: UserRound,
      tint: "bg-brand-50",
      iconColor: "text-brand-700",
    },
    {
      href: "/resources",
      title: studentText.tiles.resources.title,
      hint: studentText.tiles.resources.hint,
      icon: FileText,
      tint: "bg-sky-50",
      iconColor: "text-sky-700",
      badge: summary && summary.resources > 0 ? String(summary.resources) : null,
    },
    {
      href: "/written",
      title: studentText.tiles.written.title,
      hint: studentText.tiles.written.hint,
      icon: Sparkles,
      tint: "bg-violet-50",
      iconColor: "text-violet-700",
      badge: liveWritten > 0 ? studentText.liveCount(liveWritten) : null,
    },
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-8">
        <section className="min-w-0 w-full rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-5 text-white shadow-sm sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="lg" className="shrink-0 ring-4 ring-white/20" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-blue-100">{studentText.greeting(firstName)}</p>
              <h1 className="mt-1 break-words text-2xl font-bold sm:text-3xl">{user.name}</h1>
              <div className="mt-2 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50">
                <span className="shrink-0 text-blue-100">{studentText.studentId}:</span>
                <span className="min-w-0 break-all font-semibold tracking-wide text-white">
                  {user.studentId || "\u2014"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {(examState.status !== "hidden" || resultState.status !== "hidden") && (
          <div className="mt-5 grid min-w-0 gap-3 md:grid-cols-2">
            {examState.status === "loading" ? (
              <OverviewSkeleton />
            ) : examState.status === "ready" ? (
              <FeaturedExamCard featured={examState.data} />
            ) : null}
            {resultState.status === "loading" ? (
              <OverviewSkeleton />
            ) : resultState.status === "ready" ? (
              <LastResultCard result={resultState.data} />
            ) : null}
          </div>
        )}

        {error ? (
          <div className="card mt-6 text-center">
            <p className="font-medium text-ink">{studentText.loadError}</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {studentText.retry}
            </button>
          </div>
        ) : !summary ? (
          <div className="mt-6">
            <SummarySkeleton />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {summary.latestNotice && (
              <Link
                href="/notices"
                className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-left transition hover:bg-amber-100/70"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Bell size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{summary.latestNotice.title}</p>
                    {summary.latestNotice.important && (
                      <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        {studentText.important}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{studentText.tiles.notices.hint}</p>
                </div>
                <ChevronRight size={18} className="shrink-0 text-muted" />
              </Link>
            )}

            <section>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {tiles.map((tile) => {
                  const Icon = tile.icon;
                  const content = (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tile.tint} ${tile.iconColor}`}>
                          <Icon size={22} />
                        </span>
                        {tile.disabled ? (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            {studentText.soon}
                          </span>
                        ) : tile.badge ? (
                          <span className="rounded-full bg-brand-900 px-2 py-0.5 text-[10px] font-bold text-white">
                            {tile.badge}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-4">
                        <h2 className="text-base font-bold text-ink">{tile.title}</h2>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{tile.hint}</p>
                      </div>
                    </>
                  );

                  if (tile.disabled) {
                    return (
                      <div
                        key={tile.title}
                        className="card flex min-h-[136px] flex-col justify-between border-slate-200/80 bg-slate-50/70 p-4 opacity-80"
                        aria-disabled="true"
                      >
                        {content}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={tile.href + tile.title}
                      href={tile.href}
                      className="card flex min-h-[136px] flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
                    >
                      {content}
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
