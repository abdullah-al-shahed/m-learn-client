"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { Course, Exam, ExamKind } from "@/lib/types";

const CUSTOM = "__custom__";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ExamForm({
  courses,
  onCreated,
}: {
  courses: Course[];
  onCreated: (exam: Exam) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [courseChoice, setCourseChoice] = useState(""); // "", a course id, or CUSTOM
  const [kind, setKind] = useState<ExamKind>("mcq");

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

    const isCustom = courseChoice === CUSTOM;
    const customName = String(form.get("courseName") ?? "").trim();
    if (isCustom && !customName) {
      setError("Type a name for this exam");
      return;
    }

    const questionPaperUrl = String(form.get("questionPaperUrl") ?? "").trim();
    const instructions = String(form.get("instructions") ?? "").trim();
    const totalMarks = Number(form.get("totalMarks"));
    const passMarks = Number(form.get("passMarks") || 0);
    const maxPhotos = Number(form.get("maxPhotos") || 10);

    if (kind === "written") {
      if (!questionPaperUrl) {
        setError("Question paper link is required");
        return;
      }
      if (!isHttpUrl(questionPaperUrl)) {
        setError("Question paper link must be a valid http(s) URL");
        return;
      }
      if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
        setError("Total marks must be greater than 0");
        return;
      }
      if (instructions.length > 1000) {
        setError("Instructions must be 1000 characters or less");
        return;
      }
      if (!Number.isInteger(maxPhotos) || maxPhotos < 1 || maxPhotos > 20) {
        setError("Max photos per student must be between 1 and 20");
        return;
      }
    }

    if (!Number.isFinite(passMarks) || passMarks < 0) {
      setError("Pass marks must be 0 or more");
      return;
    }
    if (kind === "written" && passMarks > totalMarks) {
      setError("Pass marks cannot be greater than total marks");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const data = await api<{ exam: Exam }>("/api/exams", {
        method: "POST",
        body: {
          title: String(form.get("title") ?? "").trim(),
          kind,
          ...(isCustom ? { courseName: customName } : { course: courseChoice }),
          startAt: start.toISOString(),
          endAt: end.toISOString(),
          durationMin: Number(form.get("durationMin")),
          passMarks,
          attemptLimit: Number(form.get("attemptLimit") || 1),
          ...(kind === "written"
            ? {
                totalMarks,
                questionPaperUrl,
                instructions: instructions || undefined,
                maxPhotos,
              }
            : {}),
        },
      });

      const course = courses.find((c) => c._id === courseChoice);
      toast.success(
        kind === "written"
          ? "Written exam created."
          : "Exam created. Now add questions.",
      );
      formElement.reset();
      setCourseChoice("");
      setKind("mcq");
      onCreated({
        ...data.exam,
        course: course ? { _id: course._id, title: course.title } : null,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <h2 className="text-lg font-semibold text-ink">New exam</h2>

      <div>
        <p className="mb-2 text-sm font-medium text-ink">Type</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setKind("mcq")}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              kind === "mcq"
                ? "border-brand-900 bg-brand-50 text-brand-900"
                : "border-line bg-white text-muted hover:bg-slate-50"
            }`}
            aria-pressed={kind === "mcq"}
          >
            <span className="block text-sm font-semibold">MCQ exam</span>
            <span className="mt-0.5 block text-xs opacity-80">
              Questions, auto-marking, and short answers.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setKind("written")}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              kind === "written"
                ? "border-brand-900 bg-brand-50 text-brand-900"
                : "border-line bg-white text-muted hover:bg-slate-50"
            }`}
            aria-pressed={kind === "written"}
          >
            <span className="block text-sm font-semibold">
              Written exam (photo answers)
            </span>
            <span className="mt-0.5 block text-xs opacity-80">
              Students upload photos of their answer sheets.
            </span>
          </button>
        </div>
      </div>

      <Field label="Exam title" htmlFor="title">
        <input
          id="title"
          name="title"
          required
          maxLength={150}
          placeholder="e.g. Monthly Test"
          className="input"
        />
      </Field>

      <Field label="Exam for" htmlFor="course">
        <select
          id="course"
          value={courseChoice}
          onChange={(e) => setCourseChoice(e.target.value)}
          required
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
          <option value={CUSTOM}>Other (type my own name)</option>
        </select>
      </Field>

      {courseChoice === CUSTOM && (
        <Field
          label="Name"
          htmlFor="courseName"
          hint="Shown under the exam title, e.g. Class 10 Model Test"
        >
          <input
            id="courseName"
            name="courseName"
            required
            maxLength={100}
            placeholder="e.g. Class 10 Model Test"
            className="input"
          />
        </Field>
      )}

      {kind === "written" && (
        <>
          <Field
            label="Question paper link"
            htmlFor="questionPaperUrl"
            hint="Paste a link to the question paper. For Google Drive: Share -> Anyone with the link -> Viewer, then copy the link."
          >
            <input
              id="questionPaperUrl"
              name="questionPaperUrl"
              type="url"
              required
              placeholder="https://..."
              className="input"
            />
          </Field>

          <Field
            label="Instructions"
            htmlFor="instructions"
            hint="Optional. Students see this before they start (max 1000 characters)."
          >
            <textarea
              id="instructions"
              name="instructions"
              maxLength={1000}
              rows={4}
              placeholder="e.g. Write clearly, take one photo per page."
              className="input min-h-28 py-3"
            />
          </Field>
        </>
      )}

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

      <div className={`grid gap-5 ${kind === "written" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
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
        {kind === "written" && (
          <Field label="Total marks" htmlFor="totalMarks">
            <input
              id="totalMarks"
              name="totalMarks"
              type="number"
              min={1}
              required
              inputMode="numeric"
              placeholder="100"
              className="input"
            />
          </Field>
        )}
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
        {kind === "written" && (
          <Field
            label="Max photos per student"
            htmlFor="maxPhotos"
            hint="1-20 (default 10)"
          >
            <input
              id="maxPhotos"
              name="maxPhotos"
              type="number"
              min={1}
              max={20}
              defaultValue={10}
              inputMode="numeric"
              className="input"
            />
          </Field>
        )}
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
