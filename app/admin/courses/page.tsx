"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import Link from "next/link";
import CourseForm from "@/components/admin/CourseForm";
import { api, ApiError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import type { Course } from "@/lib/types";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<{ courses: Course[] }>("/api/courses/admin/all")
      .then((data) => {
        if (!cancelled) setCourses(data.courses);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Could not load courses",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setCourses(null);
    setAttempt((n) => n + 1);
  }

  function handleCreated(course: Course) {
    setCourses((previous) => [course, ...(previous ?? [])]);
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Courses</h1>
          <p className="mt-1 text-muted">Create and manage courses.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="btn btn-primary"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close" : "New course"}
        </button>
      </div>

      {showForm && <CourseForm onCreated={handleCreated} />}

      {error && (
        <div
          role="alert"
          className="card flex flex-col items-start gap-3 border-red-200 bg-red-50"
        >
          <p className="text-sm text-red-700">{error}</p>
          <button type="button" onClick={retry} className="btn btn-outline">
            Try again
          </button>
        </div>
      )}

      {!error && courses === null && <CourseListSkeleton />}

      {!error && courses !== null && (
        <div className="space-y-3">
          {courses.length === 0 ? (
            <div className="card py-10 text-center text-muted">
              No courses yet. Create your first one.
            </div>
          ) : (
            courses.map((course) => (
              <Link
                key={course._id}
                href={`/admin/courses/${course._id}`}
                className="card flex min-w-0 items-center gap-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {safeImgSrc(course.coverUrl) ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin-configured Cloudinary URL
                    <img
                      src={cldThumb(safeImgSrc(course.coverUrl), 320)}
                      alt={course.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-900 to-brand-600 text-xs font-semibold text-white/80">
                      Course
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-ink">
                    {course.title}
                  </h3>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {course.subject}
                    {course.level ? ` · ${course.level}` : ""} ·{" "}
                    {course.fee > 0
                      ? `\u09F3${course.fee.toLocaleString("en-US")}`
                      : "Free"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    course.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-100 text-muted"
                  }`}
                >
                  {course.status}
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function CourseListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="card flex items-center gap-4">
          <div className="h-16 w-24 shrink-0 animate-pulse rounded-xl bg-slate-200" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
