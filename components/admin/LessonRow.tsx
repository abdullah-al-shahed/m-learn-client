"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { extractYoutubeId } from "@/lib/youtube";
import type { Lesson } from "@/lib/types";

export default function LessonRow({
  lesson,
  onUpdated,
  onDeleted,
}: {
  lesson: Lesson;
  onUpdated: (lesson: Lesson) => void;
  onDeleted: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(lesson.title);
  const [link, setLink] = useState("");
  const [order, setOrder] = useState(String(lesson.order));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const videoId = extractYoutubeId(link);

  function startEdit() {
    setTitle(lesson.title);
    setLink(`https://www.youtube.com/watch?v=${lesson.youtubeId}`);
    setOrder(String(lesson.order));
    setError("");
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!videoId) {
      setError("Paste a valid YouTube link");
      return;
    }
    const orderNumber = Number(order);
    if (!Number.isInteger(orderNumber) || orderNumber < 1) {
      setError("Order must be a whole number, 1 or higher");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const data = await api<{ lesson: Lesson }>(`/api/lessons/${lesson._id}`, {
        method: "PATCH",
        body: { title: title.trim(), youtube: link.trim(), order: orderNumber },
      });
      toast.success("Lesson updated");
      onUpdated({ ...lesson, ...data.lesson });
      setEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${lesson.title}"?`)) return;
    setDeleting(true);
    try {
      await api(`/api/lessons/${lesson._id}`, { method: "DELETE" });
      toast.success("Lesson deleted");
      onDeleted(lesson._id);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <form onSubmit={handleSave} className="card animate-fade-up space-y-4">
        <Field label="Lesson title" htmlFor={`title-${lesson._id}`}>
          <input
            id={`title-${lesson._id}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={150}
            className="input"
          />
        </Field>

        <Field label="YouTube link" htmlFor={`link-${lesson._id}`}>
          <input
            id={`link-${lesson._id}`}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            required
            inputMode="url"
            className="input"
          />
        </Field>

        {videoId ? (
          <img
            src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`}
            alt=""
            className="h-24 rounded-lg object-cover"
          />
        ) : (
          <p className="text-sm text-danger">This doesn&apos;t look like a YouTube link.</p>
        )}

        <div className="max-w-[140px]">
          <Field label="Order" htmlFor={`order-${lesson._id}`} hint="1 shows first">
            <input
              id={`order-${lesson._id}`}
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              inputMode="numeric"
              className="input"
            />
          </Field>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? <Spinner /> : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            disabled={saving}
            className="btn btn-outline"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="card flex items-center gap-3 p-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-900">
        {lesson.order}
      </span>
      {lesson.youtubeId && (
        <img
          src={`https://i.ytimg.com/vi/${lesson.youtubeId}/mqdefault.jpg`}
          alt=""
          className="hidden h-14 w-24 shrink-0 rounded-lg object-cover sm:block"
        />
      )}
      <p className="min-w-0 flex-1 truncate font-medium text-ink">{lesson.title}</p>

      <button
        onClick={startEdit}
        aria-label={`Edit ${lesson.title}`}
        className="shrink-0 rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-brand-600"
      >
        <Pencil size={18} />
      </button>
      <button
        onClick={handleDelete}
        disabled={deleting}
        aria-label={`Delete ${lesson.title}`}
        className="shrink-0 rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger disabled:opacity-50"
      >
        {deleting ? <Spinner /> : <Trash2 size={18} />}
      </button>
    </div>
  );
}