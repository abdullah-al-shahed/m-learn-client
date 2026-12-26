"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { Course, Exam } from "@/lib/types";

export default function ExamForm({
  courses,
  onCreated,
}: {
  courses: Course[];
  onCreated: (exam: Exam) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);

    // datetime-local gives the device's local time; toISOString() converts it correctly
    const start = new Date(String(form.get("startAt")));
    const end = new Date(String(form.get("endAt")));

    if (end <= start) {
      setError("End time must be after the start time");
      return;
    }

    setError("");
    setSubmitting(true);

    const courseId = String(form.get("course"));

    try {
      const data = await api<{ exam: Exam }>("/api/exams", {
        method: "POST",
        body: {
          title: String(form.get("title") ?? "").trim(),
          course: courseId,
          startAt: start.toISOString(),
          endAt: end.toISOString(),
          durationMin: Number(form.get("durationMin")),
          passMarks: Number(form.get("passMarks") || 0),
          attemptLimit: Number(form.get("attemptLimit") || 1),
        },
      });

      const course = courses.find((c) => c._id === courseId);
      toast.success("Exam created. Now add questions.");
      formElement.reset();
      onCreated({
        ...data.exam,
        course: { _id: courseId, title: course?.title ?? "" },
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (courses.length === 0) {
    return (
      <div className="card text-center text-muted">
        Create a course first. Every exam belongs to a course.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <h2 className="text-lg font-semibold text-ink">New exam</h2>

      <Field label="Exam title" htmlFor="title">
        <input
          id="title"
          name="title"
          required
          maxLength={150}
          placeholder="e.g. Math Monthly Test"
          className="input"
        />
      </Field>

      <Field label="Course" htmlFor="course">
        <select
          id="course"
          name="course"
          required
          defaultValue=""
          className="input"
        >
          <option value="" disabled>
            Select a course
          </option>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.title}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Opens at" htmlFor="startAt">
          <input
            id="startAt"
            name="startAt"
            type="datetime-local"
            required
            className="input"
          />
        </Field>
        <Field label="Closes at" htmlFor="endAt">
          <input
            id="endAt"
            name="endAt"
            type="datetime-local"
            required
            className="input"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Duration (minutes)" htmlFor="durationMin" hint="Time each student gets">
          <input
            id="durationMin"
            name="durationMin"
            type="number"
            min={1}
            required
            inputMode="numeric"
            placeholder="30"
            className="input"
          />
        </Field>
        <Field label="Pass marks" htmlFor="passMarks">
          <input
            id="passMarks"
            name="passMarks"
            type="number"
            min={0}
            defaultValue={0}
            inputMode="numeric"
            className="input"
          />
        </Field>
        <Field label="Attempts allowed" htmlFor="attemptLimit">
          <input
            id="attemptLimit"
            name="attemptLimit"
            type="number"
            min={1}
            defaultValue={1}
            inputMode="numeric"
            className="input"
          />
        </Field>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn btn-primary w-full sm:w-auto">
        {submitting ? (
          <>
            <Spinner /> Creating...
          </>
        ) : (
          "Create exam"
        )}
      </button>
    </form>
  );
}