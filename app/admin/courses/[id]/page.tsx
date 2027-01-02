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
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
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

    Promise.all([
      api<{ course: AdminCourse }>(`/api/courses/${id}`),
      api<{ lessons: Lesson[] }>(`/api/courses/${id}/lessons/watch`),
    ])
      .then(([courseData, lessonData]) => {
        if (cancelled) return;
        setCourse(courseData.course);
        setLessons([...lessonData.lessons].sort(byOrder));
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

  async function handleDelete() {
    if (!course) return;
    const confirmed = window.confirm(
      `Delete "${course.title}"?\n\nThis removes the course, every lesson, and every student enrollment for it. This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleteError("");
    setDeleting(true);
    try {
      await api(`/api/courses/${course._id}`, { method: "DELETE" });
      toast.success("Course deleted");
      router.replace("/admin/courses");
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "Could not delete course");
      setDeleting(false);
    }
  }

  async function toggleClosed() {
    if (!course) return;
    const closingNow = course.status !== "closed";
    const confirmed = window.confirm(
      closingNow
        ? `Close "${course.title}"?\n\nStudents will not see it on the site and cannot watch its lessons. Nothing is deleted and you can open it again later.`
        : `Open "${course.title}" again?\n\nIt will appear on the site for students.`,
    );
    if (!confirmed) return;

    setClosing(true);
    try {
      const data = await api<{ course: AdminCourse }>(`/api/courses/${course._id}`, {
        method: "PATCH",
        body: { status: closingNow ? "closed" : "active" },
      });
      setCourse(data.course);
      toast.success(closingNow ? "Course closed" : "Course opened");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update course");
    } finally {
      setClosing(false);
    }
  }

  function handleLessonCreated(lesson: Lesson) {
    setLessons((previous) => [...(previous ?? []), lesson].sort(byOrder));
  }

  function handleLessonSaved(saved: Lesson) {
    setLessons((previous) =>
      (previous ?? []).map((lesson) => (lesson._id === saved._id ? saved : lesson)).sort(byOrder),
    );
  }

  function handleLessonDeleted(lessonId: string) {
    setLessons((previous) => (previous ?? []).filter((lesson) => lesson._id !== lessonId));
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/admin/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft size={16} /> Back to courses
        </Link>
        <div role="alert" className="card flex flex-col items-start gap-3 border-red-200 bg-red-50">
          <p className="text-sm text-red-700">{error}</p>
          <button type="button" onClick={retry} className="btn btn-outline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!course || !lessons) return <DetailSkeleton />;

  return (
    <div className="space-y-8">
      <Link href="/admin/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} /> Back to courses
      </Link>

      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-ink">{course.title}</h1>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  course.status === "closed" ? "bg-slate-100 text-muted" : "bg-green-100 text-green-800"
                }`}
              >
                {course.status === "closed" ? "Closed" : "Active"}
              </span>
            </div>
            <p className="mt-1 text-muted">
              {course.subject}
              {course.level ? ` · ${course.level}` : ""} ·{" "}
              {course.fee > 0 ? `\u09F3${course.fee.toLocaleString("en-US")}` : "Free"} · {lessons.length}{" "}
              {lessons.length === 1 ? "lesson" : "lessons"}
            </p>
            {course.status === "closed" && (
              <p className="mt-2 text-sm text-muted">This course is hidden from students. You can open it again any time.</p>
            )}
            {course.description && <p className="mt-3 max-w-2xl text-sm text-muted">{course.description}</p>}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => setEditing((v) => !v)} className="btn btn-outline">
              <Pencil size={16} /> {editing ? "Close editor" : "Edit course"}
            </button>
            <button type="button" onClick={toggleClosed} disabled={closing} className="btn btn-outline">
              {closing ? <><Spinner /> Saving...</> : course.status === "closed" ? "Open course" : "Close course"}
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="btn btn-outline border-red-200 text-danger hover:border-danger hover:bg-red-50"
            >
              {deleting ? <><Spinner /> Deleting...</> : <><Trash2 size={16} /> Delete</>}
            </button>
          </div>
        </div>

        {safeImgSrc(course.coverUrl) && (
          <div className="overflow-hidden rounded-2xl border border-line bg-slate-100">
            <div className="aspect-video w-full max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-configured Cloudinary URL */}
              <img src={cldThumb(safeImgSrc(course.coverUrl), 1280)} alt={course.title} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        )}

        {deleteError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {deleteError}
          </div>
        )}

        {editing && (
          <CourseEditForm
            course={course}
            onSaved={(updated) => {
              setCourse(updated);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        )}
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Lessons</h2>
          <p className="mt-1 text-sm text-muted">Add YouTube videos in order. Students watch them on the course page.</p>
        </div>

        {lessons.length === 0 ? (
          <div className="card py-8 text-center text-sm text-muted">No lessons yet. Add the first one below.</div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson) => (
              <LessonRow
                key={lesson._id}
                lesson={lesson}
                onUpdated={handleLessonSaved}
                onDeleted={handleLessonDeleted}
              />
            ))}
          </div>
        )}

        <LessonForm courseId={course._id} onAdded={handleLessonCreated} />
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
      <div className="space-y-2">
        <div className="h-9 w-72 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="aspect-video w-full max-w-3xl animate-pulse rounded-2xl bg-slate-200" />
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}
