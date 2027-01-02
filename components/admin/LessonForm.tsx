"use client";

import { useState } from "react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { extractYoutubeId } from "@/lib/youtube";
import type { Lesson } from "@/lib/types";

export default function LessonForm({
  courseId,
  onAdded,
}: {
  courseId: string;
  onAdded: (lesson: Lesson) => void;
}) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const videoId = extractYoutubeId(link);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!videoId) {
      setError("Paste a valid YouTube link first");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const data = await api<{ lesson: Lesson }>(
        `/api/courses/${courseId}/lessons`,
        {
          method: "POST",
          body: { title: title.trim(), youtube: link.trim() },
        }
      );
      toast.success("Lesson added");
      setTitle("");
      setLink("");
      onAdded(data.lesson);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <h2 className="text-lg font-semibold text-ink">Add a lesson</h2>

      <Field label="Lesson title" htmlFor="lesson-title">
        <input
          id="lesson-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={150}
          placeholder="e.g. Lesson 1: Introduction"
          className="input"
        />
      </Field>

      <Field
        label="YouTube link"
        htmlFor="lesson-link"
        hint="Paste the video link. A preview appears below."
      >
        <input
          id="lesson-link"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          required
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=..."
          className="input"
        />
      </Field>

      {link.trim() !== "" &&
        (videoId ? (
          <div className="aspect-video overflow-hidden rounded-xl border border-line bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title="Video preview"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : (
          <p className="text-sm text-danger">
            This doesn&apos;t look like a YouTube link.
          </p>
        ))}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary w-full sm:w-auto"
      >
        {submitting ? (
          <>
            <Spinner /> Adding...
          </>
        ) : (
          "Add lesson"
        )}
      </button>
    </form>
  );
}