"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { Course, Exam, ExamKind, ExamUsage } from "@/lib/types";

const CUSTOM = "__custom__";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function toLocalDateTimeInput(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ExamForm({
  courses,
  exam,
  onCreated,
  onSaved,
  onCancelEdit,
}: {
  courses: Course[];
  exam?: Exam | null;
  onCreated?: (exam: Exam) => void;
  onSaved?: (exam: Exam) => void;
  onCancelEdit?: () => void;
}) {
  const isEdit = Boolean(exam);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<ExamUsage | null>(null);
  const [courseChoice, setCourseChoice] = useState(() => {
    if (!exam) return "";
    if (exam.course?._id) return exam.course._id;
    if (exam.courseName) return CUSTOM;
    return "";
  }); // "", a course id, or CUSTOM
  const [kind, setKind] = useState<ExamKind>(exam?.kind ?? "mcq");

  useEffect(() => {
    if (!exam?._id) return;
    let cancelled = false;
    api<ExamUsage>(`/api/exams/${exam._id}/usage`)
      .then((data) => {
        if (!cancelled) setUsage(data);
      })
      .catch(() => {
        // Usage is only used to lock risky fields. If it fails, the server still enforces locks.
      });
    return () => {
      cancelled = true;
    };
  }, [exam?._id]);

  const attemptsExist = (usage?.attempts ?? 0) > 0;
  const kindLocked = isEdit; // changing kind would break existing question/answer data
  const totalMarksLocked = isEdit && (exam?.kind ?? "mcq") === "written" && attemptsExist;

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
    if (!isEdit && isCustom && !customName) {
      setError("Type a name for this exam");
      return;
    }

    const questionPaperUrl = String(form.get("questionPaperUrl") ?? "").trim();
    const instructions = String(form.get("instructions") ?? "").trim();
    // Disabled inputs are omitted from FormData; use the stored value when locked.
    const totalMarks = totalMarksLocked
      ? Number(exam?.totalMarks ?? 0)
      : Number(form.get("totalMarks"));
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

    const title = String(form.get("title") ?? "").trim();
    const durationMin = Number(form.get("durationMin"));
    const attemptLimit = Number(form.get("attemptLimit") || 1);

    try {
      if (isEdit && exam) {
        const body: Record<string, unknown> = {};
        if (title !== exam.title) body.title = title;
        // Course association: server updateExam currently doesn't accept course/courseName;
        // only send when unchanged is not possible - we omit to avoid server validation issues.
        // (Server only updates course fields on create; updateExam has no course handler.)
        if (toLocalDateTimeInput(exam.startAt) !== String(form.get("startAt") ?? "")) body.startAt = start.toISOString();
        if (toLocalDateTimeInput(exam.endAt) !== String(form.get("endAt") ?? "")) body.endAt = end.toISOString();
        if (durationMin !== exam.durationMin) body.durationMin = durationMin;
        if (passMarks !== (exam.passMarks ?? 0)) body.passMarks = passMarks;
        if (attemptLimit !== (exam.attemptLimit ?? 1)) body.attemptLimit = attemptLimit;
        if (kind === "written") {
          if (questionPaperUrl !== (exam.questionPaperUrl ?? "")) body.questionPaperUrl = questionPaperUrl;
          if (instructions !== (exam.instructions ?? "")) body.instructions = instructions;
          if (maxPhotos !== (exam.maxPhotos ?? 10)) body.maxPhotos = maxPhotos;
          if (!totalMarksLocked && totalMarks !== exam.totalMarks) body.totalMarks = totalMarks;
        }

        if (Object.keys(body).length === 0) {
          toast.success("No changes to save");
          onSaved?.(exam);
          return;
        }

        const data = await api<{ exam: Exam }>(`/api/exams/${exam._id}`, {
          method: "PATCH",
          body,
        });
        toast.success("Exam updated");
        onSaved?.({
          ...data.exam,
          course:
            data.exam.course && typeof data.exam.course === "object" && "title" in data.exam.course
              ? data.exam.course
              : exam.course ?? null,
        });
      } else {
        const data = await api<{ exam: Exam }>("/api/exams", {
          method: "POST",
          body: {
            title,
            kind,
            ...(isCustom ? { courseName: customName } : { course: courseChoice }),
            startAt: start.toISOString(),
            endAt: end.toISOString(),
            durationMin,
            passMarks,
            attemptLimit,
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
        onCreated?.({
          ...data.exam,
          course: course ? { _id: course._id, title: course.title } : data.exam.course ?? null,
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.code === "EXAM_LOCKED") {
        setError(err.message || "This exam already has student attempts and that field is locked.");
        // refresh usage so the UI locks the field
        if (exam?._id) {
          api<ExamUsage>(`/api/exams/${exam._id}/usage`).then(setUsage).catch(() => {});
        }
      } else {
        setError(err instanceof ApiError ? err.message : "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">{isEdit ? "Edit exam" : "New exam"}</h2>
        {isEdit && onCancelEdit && (
          <button type="button" onClick={onCancelEdit} className="btn btn-outline">
            Cancel
          </button>
        )}
      </div>

      {isEdit && attemptsExist && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Students have already taken this exam. Total marks (written exams) and the exam type are locked.
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium text-ink">Type</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => { if (!kindLocked) setKind("mcq"); }}
            disabled={kindLocked}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              kind === "mcq"
                ? "border-brand-900 bg-brand-50 text-brand-900"
                : "border-line bg-white text-muted hover:bg-slate-50"
            } ${kindLocked ? "cursor-not-allowed opacity-70" : ""}`}
            aria-pressed={kind === "mcq"}
          >
            <span className="block text-sm font-semibold">MCQ exam</span>
            <span className="mt-0.5 block text-xs opacity-80">
              Questions, auto-marking, and short answers.
            </span>
          </button>
          <button
            type="button"
            onClick={() => { if (!kindLocked) setKind("written"); }}
            disabled={kindLocked}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              kind === "written"
                ? "border-brand-900 bg-brand-50 text-brand-900"
                : "border-line bg-white text-muted hover:bg-slate-50"
            } ${kindLocked ? "cursor-not-allowed opacity-70" : ""}`}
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
        {kindLocked && (
          <p className="mt-2 text-xs text-muted">Exam type cannot be changed after creation.</p>
        )}
      </div>

      <Field label="Exam title" htmlFor="title">
        <input
          id="title"
          name="title"
          required
          maxLength={150}
          defaultValue={exam?.title ?? ""}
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
          disabled={isEdit}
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
        {isEdit && (
          <p className="mt-2 text-xs text-muted">Course cannot be changed from this form.</p>
        )}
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
            defaultValue={exam?.courseName ?? ""}
            placeholder="e.g. Class 10 Model Test"
            className="input"
            disabled={isEdit}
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
              defaultValue={exam?.questionPaperUrl ?? ""}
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
              defaultValue={exam?.instructions ?? ""}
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
            defaultValue={toLocalDateTimeInput(exam?.startAt)}
            className="input"
          />
        </Field>
        <Field label="Closes at" htmlFor="endAt">
          <input
            id="endAt"
            name="endAt"
            type="datetime-local"
            required
            defaultValue={toLocalDateTimeInput(exam?.endAt)}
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
            defaultValue={exam?.durationMin ?? ""}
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
              defaultValue={exam?.totalMarks ?? ""}
              placeholder="100"
              className="input"
              disabled={totalMarksLocked}
            />
            {totalMarksLocked && (
              <p className="mt-2 text-xs text-muted">Locked because students have already taken this exam.</p>
            )}
          </Field>
        )}
        <Field label="Pass marks" htmlFor="passMarks">
          <input
            id="passMarks"
            name="passMarks"
            type="number"
            min={0}
            defaultValue={exam?.passMarks ?? 0}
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
            defaultValue={exam?.attemptLimit ?? 1}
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
              defaultValue={exam?.maxPhotos ?? 10}
              inputMode="numeric"
              className="input"
            />
          </Field>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn btn-primary w-full sm:w-auto">
        {submitting ? (
          <>
            <Spinner /> {isEdit ? "Saving..." : "Creating..."}
          </>
        ) : isEdit ? (
          "Save changes"
        ) : (
          "Create exam"
        )}
      </button>
    </form>
  );
}
