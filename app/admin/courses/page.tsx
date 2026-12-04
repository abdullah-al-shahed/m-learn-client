"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import CourseForm from "@/components/admin/CourseForm";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";
import Link from "next/link";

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
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Courses</h1>
          <p className="mt-1 text-muted">Create and manage your courses.</p>
        </div>
        <button
          onClick={() => setShowForm((value) => !value)}
          className={`btn shrink-0 ${showForm ? "btn-outline" : "btn-primary"}`}
        >
          {showForm ? (
            <>
              <X size={18} /> Close
            </>
          ) : (
            <>
              <Plus size={18} /> New course
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div className="mt-6">
          <CourseForm onCreated={handleCreated} />
        </div>
      )}

      <div className="mt-6 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">
              We couldn&apos;t load the courses
            </p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        ) : courses === null ? (
          <>
            {[0, 1, 2].map((i) => (
              <div key={i} className="card space-y-2">
                <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              </div>
            ))}
          </>
        ) : courses.length === 0 ? (
          <div className="card text-center text-muted">
            No courses yet. Press <strong>New course</strong> to create your
            first one.
          </div>
        ) : (
          courses.map((course) => (
            <Link
              key={course._id}
              href={`/admin/courses/${course._id}`}
              className="card flex items-center justify-between gap-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-ink">
                  {course.title}
                </h3>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {course.subject}
                  {course.level ? ` · ${course.level}` : ""} ·{" "}
                  {course.fee > 0
                    ? `৳${course.fee.toLocaleString("en-US")}`
                    : "Free"}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  course.status === "active"
                    ? "bg-green-100 text-success"
                    : "bg-slate-100 text-muted"
                }`}
              >
                {course.status}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
