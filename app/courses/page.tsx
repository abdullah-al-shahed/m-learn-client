"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import CourseCard, { CourseCardSkeleton } from "@/components/CourseCard";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";
import { courseText, text } from "@/lib/text";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");

  useEffect(() => {
    let cancelled = false;

    api<{ courses: Course[] }>("/api/courses", { auth: false })
      .then((data) => {
        if (!cancelled) setCourses(data.courses);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : courseText.fallbackListLoadError,
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  function retry() {
    setError("");
    setCourses(null);
    setRetryKey((n) => n + 1);
  }

  const subjects = useMemo(() => {
    const unique = new Set((courses ?? []).map((c) => c.subject).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [courses]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (courses ?? []).filter((c) => {
      if (subject !== "All" && c.subject !== subject) return false;
      if (!q) return true;
      return [c.title, c.subject, c.description ?? ""].some((field) =>
        field.toLowerCase().includes(q)
      );
    });
  }, [courses, query, subject]);

  function clearFilters() {
    setQuery("");
    setSubject("All");
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-bold text-ink">{text.coursesPage.title}</h1>
        <p className="mt-2 text-muted">{text.coursesPage.subtitle}</p>

        {/* Search */}
        <div className="relative mt-6 max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={text.coursesPage.searchPlaceholder}
            aria-label={text.coursesPage.searchPlaceholder}
            className="input !pl-11"
          />
        </div>

        {/* Subject filter */}
        {subjects.length > 2 && (
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
            {subjects.map((name) => (
              <button
                key={name}
                onClick={() => setSubject(name)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  subject === name
                    ? "bg-brand-800 text-white"
                    : "bg-white text-muted ring-1 ring-line hover:text-ink"
                }`}
              >
                {name === "All" ? text.coursesPage.all : name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8">
          {error ? (
            <div className="card mx-auto max-w-md text-center">
              <p className="font-medium text-ink">{text.common.loadError}</p>
              <p className="mt-1 text-sm text-muted">{error}</p>
              <button onClick={retry} className="btn btn-primary mt-4">
                {text.common.tryAgain}
              </button>
            </div>
          ) : courses === null ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <CourseCardSkeleton />
              <CourseCardSkeleton />
              <CourseCardSkeleton />
            </div>
          ) : courses.length === 0 ? (
            <div className="card mx-auto max-w-md text-center text-muted">
              {text.coursesPage.noCourses}
            </div>
          ) : visible.length === 0 ? (
            <div className="card mx-auto max-w-md text-center">
              <p className="font-medium text-ink">{text.coursesPage.noMatch}</p>
              <button onClick={clearFilters} className="btn btn-outline mt-4">
                {text.coursesPage.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">
                {text.coursesPage.count(visible.length)}
              </p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
