"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import CourseEditForm from "@/components/admin/CourseEditForm";
import LessonForm from "@/components/admin/LessonForm";
import LessonRow from "@/components/admin/LessonRow";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { AdminCourse, Lesson } from "@/lib/types";

const byOrder = (a: Lesson, b: Lesson) => a.order - b.order;

export default function AdminCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [course, setCourse] = useState<AdminCourse | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // The admin list includes closed courses too
    Promise.all([
      api<{ courses: AdminCourse[] }>("/api/courses/admin/all"),
      api<{ lessons: Lesson[] }>(`/api/courses/${id}/lessons/watch`),
    ])
      .then(([courseData, lessonData]) => {
        if (cancelled) return;
        const found = courseData.courses.find((item) => item._id === id);
        if (!found) {
          setError("Course not found");
          return;
        }
        setCourse(found);
        setLessons([...lessonData.lessons].sort(byOrder));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load course");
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

  async function handleDeleteCourse() {
    if (!course) return;
    const ok = window.confirm(
      `Delete "${course.title}" with all its lessons and exams? This can't be undone.`
    );
    if (!ok) return;

    setDeleting(true);
    setDeleteError("");
    try {
      await api(`/api/courses/${course._id}`, { method: "DELETE" });
      toast.success("Course deleted");
      router.push("/admin/courses");
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "Something went wrong");
      setDeleting(false);
    }
  }

  async function handleCloseInstead() {
    if (!course) return;
    setClosing(true);
    try {
      const data = await api<{ course: AdminCourse }>(`/api/courses/${course._id}`, {
        method: "PATCH",
        body: { status: "closed" },
      });
      setCourse(data.course);
      setDeleteError("");
      toast.success("Course closed");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setClosing(false);
    }
  }

  const isClosed = course?.status === "closed";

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
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-ink">{course.title}</h1>
                {isClosed && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-muted">
                    Closed
                  </span>
                )}
              </div>
              <p className="mt-1 text-muted">
                {course.subject}
                {course.level ? ` · ${course.level}` : ""} · {lessons.length}{" "}
                {lessons.length === 1 ? "lesson" : "lessons"}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setEditing((value) => !value)}
                className="btn btn-outline"
              >
                <Pencil size={16} /> {editing ? "Close editor" : "Edit"}
              </button>
              <button
                onClick={handleDeleteCourse}
                disabled={deleting}
                className="btn btn-outline text-danger"
              >
                {deleting ? <Spinner /> : <Trash2 size={16} />} Delete
              </button>
            </div>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            >
              <p>{deleteError}</p>
              {!isClosed && (
                <button
                  onClick={handleCloseInstead}
                  disabled={closing}
                  className="btn btn-outline mt-3"
                >
                  {closing ? <Spinner /> : "Close course instead"}
                </button>
              )}
            </div>
          )}

          {editing && (
            <div className="mt-6">
              <CourseEditForm
                course={course}
                onSaved={(updated) => {
                  setCourse(updated);
                  setEditing(false);
                }}
                onCancel={() => setEditing(false)}
              />
            </div>
          )}

          <div className="mt-6">
            <LessonForm
              courseId={course._id}
              onAdded={(lesson) =>
                setLessons((previous) => [...(previous ?? []), lesson].sort(byOrder))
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
                <LessonRow
                  key={lesson._id}
                  lesson={lesson}
                  onUpdated={(updated) =>
                    setLessons((previous) =>
                      (previous ?? [])
                        .map((item) => (item._id === updated._id ? updated : item))
                        .sort(byOrder)
                    )
                  }
                  onDeleted={(lessonId) =>
                    setLessons((previous) =>
                      (previous ?? []).filter((item) => item._id !== lessonId)
                    )
                  }
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}