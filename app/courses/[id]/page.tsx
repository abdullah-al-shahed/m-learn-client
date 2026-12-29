"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Lock, Play } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiError } from "@/lib/api";
import { formatFee } from "@/lib/format";
import type { Course, Lesson } from "@/lib/types";
import { commonText, courseText, studentText } from "@/lib/text";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api<{ course: Course }>(`/api/courses/${id}`, { auth: false }),
      api<{ lessons: Lesson[] }>(`/api/courses/${id}/lessons`, { auth: false }),
    ])
      .then(([courseData, lessonData]) => {
        if (cancelled) return;
        setCourse(courseData.course);
        setLessons(lessonData.lessons);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : courseText.fallbackLoadError,
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  function retry() {
    setError("");
    setCourse(null);
    setLessons(null);
    setAttempt((n) => n + 1);
  }

  return (
    <>
      <Navbar />

      <main>
        {error ? (
          <section className="mx-auto max-w-xl px-5 py-20">
            <div className="card text-center">
              <p className="font-medium text-ink">{error}</p>
              <div className="mt-4 flex justify-center gap-3">
                <button onClick={retry} className="btn btn-primary">
                  {commonText.tryAgain}
                </button>
                <Link href="/" className="btn btn-outline">
                  {courseText.home}
                </Link>
              </div>
            </div>
          </section>
        ) : !course || !lessons ? (
          <section className="mx-auto max-w-6xl space-y-4 px-5 py-16">
            <div className="h-10 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="card h-56 animate-pulse bg-slate-100" />
          </section>
        ) : (
          <>
            {/* Banner */}
            <section className="bg-linear-to-br from-brand-900 via-brand-800 to-brand-600">
              <div className="mx-auto max-w-6xl animate-fade-up px-5 py-12 sm:py-16">
                <Link
                  href="/courses"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-blue-100 transition hover:text-white"
                >
                  <ArrowLeft size={16} /> {studentText.back}
                </Link>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                    {course.subject}
                  </span>
                  {course.level && (
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      {course.level}
                    </span>
                  )}
                </div>
                <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
                  {course.title}
                </h1>
              </div>
            </section>

            <section className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[1fr_22rem]">
              {/* Buy/start card: first on phones, right side on large screens */}
              <aside className="lg:col-start-2 lg:row-start-1">
                <div className="card lg:sticky lg:top-24">
                  <p className="text-3xl font-bold text-brand-900">
                    {formatFee(course.fee)}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {courseText.lessonsCount(lessons.length)}
                  </p>

                  <div className="mt-5 space-y-3">
                    {course.status === "closed" ? (
                      <p className="rounded-xl bg-slate-100 px-4 py-3 text-center text-sm font-medium text-muted">
                        {courseText.admissionClosed}
                      </p>
                    ) : authLoading ? (
                      <div className="h-11 animate-pulse rounded-xl bg-slate-200" />
                    ) : user ? (
                      <Link
                        href={`/courses/${course._id}/learn`}
                        className="btn btn-primary w-full"
                      >
                        {courseText.startLearning}
                      </Link>
                    ) : (
                      <>
                        <Link href="/sign-up" className="btn btn-accent w-full">
                          {courseText.createAccountToStart}
                        </Link>
                        <p className="text-center text-sm text-muted">
                          {courseText.alreadyStudent}{" "}
                          <Link
                            href="/sign-in"
                            className="font-semibold text-brand-900 hover:underline"
                          >
                            {commonText.signIn}
                          </Link>
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </aside>

              <div className="space-y-10 lg:col-start-1 lg:row-start-1">
                <div>
                  <h2 className="text-xl font-bold text-ink">
                    {courseText.aboutThisCourse}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-muted">
                    {course.description || courseText.descriptionFallback}
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-ink">
                    {courseText.lessonsHeading(lessons.length)}
                  </h2>
                  <div className="mt-3 space-y-2">
                    {lessons.length === 0 ? (
                      <div className="card text-center text-muted">
                        {courseText.lessonsSoon}
                      </div>
                    ) : (
                      lessons.map((lesson) => (
                        <div
                          key={lesson._id}
                          className="card flex items-center gap-4 p-4"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-900">
                            {lesson.order}
                          </span>
                          <p className="min-w-0 flex-1 truncate font-medium text-ink">
                            {lesson.title}
                          </p>
                          {user ? (
                            <Play size={16} className="shrink-0 text-brand-600" />
                          ) : (
                            <Lock size={16} className="shrink-0 text-muted" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}