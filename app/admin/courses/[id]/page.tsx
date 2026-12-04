"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import LessonForm from "@/components/admin/LessonForm";
import { api, ApiError } from "@/lib/api";
import type { Course, Lesson } from "@/lib/types";

export default function AdminCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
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
          setError(
            err instanceof ApiError ? err.message : "Could not load course",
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
    <div>
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-brand-900"
      >
        <ArrowLeft size={16} /> Back to courses
      </Link>

      {error ? (
        <div className="card mt-6 text-center">
          <p className="font-medium text-ink">{error}</p>
          <button onClick={retry} className="btn btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : course === null || lessons === null ? (
        <div className="mt-6 space-y-3">
          <div className="h-8 w-1/2 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
          <div className="card h-48 animate-pulse bg-slate-100" />
        </div>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-bold text-ink">{course.title}</h1>
          <p className="mt-1 text-muted">
            {course.subject}
            {course.level ? ` · ${course.level}` : ""} · {lessons.length}{" "}
            {lessons.length === 1 ? "lesson" : "lessons"}
          </p>

          <div className="mt-6">
            <LessonForm
              courseId={course._id}
              onAdded={(lesson) =>
                setLessons((previous) => [...(previous ?? []), lesson])
              }
            />
          </div>

          <h2 className="mt-10 text-lg font-semibold text-ink">Lessons</h2>
          <div className="mt-3 space-y-3">
            {lessons.length === 0 ? (
              <div className="card text-center text-muted">
                No lessons yet. Add the first one above.
              </div>
            ) : (
              lessons.map((lesson) => (
                <div
                  key={lesson._id}
                  className="card flex items-center gap-4 p-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-900">
                    {lesson.order}
                  </span>
                  {lesson.youtubeId && (
                    <img
                      src={`https://i.ytimg.com/vi/${lesson.youtubeId}/mqdefault.jpg`}
                      alt=""
                      className="h-14 w-24 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <p className="min-w-0 flex-1 truncate font-medium text-ink">
                    {lesson.title}
                  </p>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
