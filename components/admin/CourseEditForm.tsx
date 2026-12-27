"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { AdminCourse } from "@/lib/types";

export default function CourseEditForm({
  course,
  onSaved,
  onCancel,
}: {
  course: AdminCourse;
  onSaved: (course: AdminCourse) => void;
  onCancel: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);

    try {
      const data = await api<{ course: AdminCourse }>(`/api/courses/${course._id}`, {
        method: "PATCH",
        body: {
          title: String(form.get("title") ?? "").trim(),
          subject: String(form.get("subject") ?? "").trim(),
          level: String(form.get("level") ?? "").trim(),
          fee: Number(form.get("fee") || 0),
          description: String(form.get("description") ?? "").trim(),
          status: String(form.get("status") ?? "active"),
        },
      });

      toast.success("Course updated");
      onSaved(data.course);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up space-y-5">
      <h2 className="text-lg font-semibold text-ink">Edit course</h2>

      <Field label="Title" htmlFor="edit-title">
        <input
          id="edit-title"
          name="title"
          required
          maxLength={150}
          defaultValue={course.title}
          className="input"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Subject" htmlFor="edit-subject">
          <input
            id="edit-subject"
            name="subject"
            required
            defaultValue={course.subject}
            className="input"
          />
        </Field>
        <Field label="Level" htmlFor="edit-level" hint="Optional">
          <input
            id="edit-level"
            name="level"
            defaultValue={course.level ?? ""}
            className="input"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Fee (৳)" htmlFor="edit-fee" hint="0 means free">
          <input
            id="edit-fee"
            name="fee"
            type="number"
            min={0}
            defaultValue={course.fee}
            inputMode="numeric"
            className="input"
          />
        </Field>
        <Field
          label="Status"
          htmlFor="edit-status"
          hint="Closed courses are hidden from students. Nothing is deleted."
        >
          <select
            id="edit-status"
            name="status"
            defaultValue={course.status ?? "active"}
            className="input"
          >
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </Field>
      </div>

      <Field label="Description" htmlFor="edit-description" hint="Optional">
        <textarea
          id="edit-description"
          name="description"
          rows={3}
          defaultValue={course.description ?? ""}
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

      <div className="flex gap-3">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? (
            <>
              <Spinner /> Saving...
            </>
          ) : (
            "Save changes"
          )}
        </button>
        <button type="button" onClick={onCancel} disabled={submitting} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}