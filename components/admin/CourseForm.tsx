"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";

export default function CourseForm({
  onCreated,
}: {
  onCreated: (course: Course) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setError("");
    setSubmitting(true);

    const form = new FormData(formElement);

    try {
      const data = await api<{ course: Course }>("/api/courses", {
        method: "POST",
        body: {
          title: String(form.get("title") ?? "").trim(),
          subject: String(form.get("subject") ?? "").trim(),
          level: String(form.get("level") ?? "").trim(),
          fee: Number(form.get("fee") || 0),
          description: String(form.get("description") ?? "").trim(),
        },
      });

      toast.success("Course created");
      formElement.reset();
      onCreated(data.course);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <h2 className="text-lg font-semibold text-ink">New course</h2>

      <Field label="Title" htmlFor="title">
        <input
          id="title"
          name="title"
          required
          maxLength={150}
          placeholder="e.g. Class 9 Math"
          className="input"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Subject" htmlFor="subject">
          <input
            id="subject"
            name="subject"
            required
            placeholder="e.g. Math"
            className="input"
          />
        </Field>
        <Field label="Level" htmlFor="level" hint="Optional">
          <input
            id="level"
            name="level"
            placeholder="e.g. Class 9"
            className="input"
          />
        </Field>
      </div>

      <Field label="Fee (৳)" htmlFor="fee" hint="Leave 0 for a free course">
        <input
          id="fee"
          name="fee"
          type="number"
          min={0}
          defaultValue={0}
          inputMode="numeric"
          className="input"
        />
      </Field>

      <Field label="Description" htmlFor="description" hint="Optional">
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="What will students learn?"
          className="input min-h-28 resize-y"
        />
      </Field>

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
          "Create course"
        )}
      </button>
    </form>
  );
}