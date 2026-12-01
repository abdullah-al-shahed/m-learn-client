"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";
import CourseCard, { CourseCardSkeleton } from "@/components/CourseCard";

export default function CourseList() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    api<{ courses: Course[] }>("/api/courses", { auth: false })
      .then((data) => {
        if (!cancelled) setCourses(data.courses);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Could not load courses"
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

  if (error) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <p className="font-medium text-ink">We couldn&apos;t load the courses</p>
        <p className="mt-1 text-sm text-muted">{error}</p>
        <button onClick={retry} className="btn btn-primary mt-4">
          Try again
        </button>
      </div>
    );
  }

  if (courses === null) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <CourseCardSkeleton />
        <CourseCardSkeleton />
        <CourseCardSkeleton />
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <p className="font-medium text-ink">No courses yet</p>
        <p className="mt-1 text-sm text-muted">
          New courses are coming soon. Please check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course._id} course={course} />
      ))}
    </div>
  );
}