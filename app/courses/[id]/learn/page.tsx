"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import Spinner from "@/components/Spinner";
import { api, friendlyError } from "@/lib/api";
import { safeHref } from "@/lib/safeUrl";
import type { Course, Lesson } from "@/lib/types";
import { commonText, learnText, studentText } from "@/lib/text";

export default function LearnPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const signedIn = Boolean(user);

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // Only signed-in users can watch
  useEffect(() => {
    if (!authLoading && !signedIn) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/courses/${id}/learn`)}`);
    }
  }, [authLoading, signedIn, router, id]);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;

    Promise.all([
      api<{ course: Course }>(`/api/courses/${id}`, { auth: false }),
      api<{ lessons: Lesson[] }>(`/api/courses/${id}/lessons/watch`),
    ])
      .then(([courseData, lessonData]) => {
        if (cancelled) return;
        setCourse(courseData.course);
        setLessons(lessonData.lessons);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(friendlyError(err, learnText.fallbackLoadError));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, signedIn, attempt]);

  function retry() {
    setError("");
    setCourse(null);
    setLessons(null);
    setAttempt((n) => n + 1);
  }

  const lesson = lessons?.[current];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-5">
          <Link
            href={`/courses/${id}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-muted transition hover:bg-brand-50 hover:text-brand-900"
          >
            <ArrowLeft size={18} />
            <span>{studentText.back}</span>
          </Link>
          <p className="truncate font-display font-semibold text-ink">
            {course?.title ?? commonText.loading}
          </p>
        </div>
      </header>

      {authLoading || !signedIn ? (
        <div className="flex justify-center py-24 text-brand-900">
          <Spinner className="h-8 w-8" />
        </div>
      ) : error ? (
        <div className="mx-auto max-w-xl px-5 py-20">
          <div className="card text-center">
            <p className="font-medium text-ink">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              {commonText.tryAgain}
            </button>
          </div>
        </div>
      ) : !lessons ? (
        <div className="mx-auto max-w-6xl px-5 py-8">
          <div className="aspect-video animate-pulse rounded-2xl bg-slate-200" />
        </div>
      ) : lessons.length === 0 || !lesson ? (
        <div className="mx-auto max-w-xl px-5 py-20">
          <div className="card text-center text-muted">{learnText.empty}</div>
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-6 lg:grid-cols-[1fr_22rem]">
          {/* Player */}
          <div>
            <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
              <iframe
                key={lesson._id}
                src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}?rel=0&modestbranding=1&playsinline=1`}
                title={lesson.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <h1 className="mt-4 text-xl font-bold text-ink sm:text-2xl">
              {lesson.title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {learnText.lessonProgress(current + 1, lessons.length)}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => setCurrent((n) => n - 1)}
                disabled={current === 0}
                className="btn btn-outline"
              >
                <ChevronLeft size={18} /> {commonText.previous}
              </button>
              <button
                onClick={() => setCurrent((n) => n + 1)}
                disabled={current === lessons.length - 1}
                className="btn btn-primary"
              >
                {learnText.nextLesson} <ChevronRight size={18} />
              </button>
              {lesson.pdfLink && (
                <a
                  href={safeHref(lesson.pdfLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  {learnText.openNotes}
                </a>
              )}
            </div>
          </div>

          {/* Playlist */}
          <aside>
            <h2 className="mb-3 font-semibold text-ink">{learnText.playlistTitle}</h2>
            <div className="space-y-2 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto lg:pr-1">
              {lessons.map((item, index) => (
                <button
                  key={item._id}
                  onClick={() => setCurrent(index)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    index === current
                      ? "border-brand-900 bg-brand-50"
                      : "border-line bg-white hover:border-brand-600"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      index === current
                        ? "bg-brand-900 text-white"
                        : "bg-slate-100 text-muted"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}