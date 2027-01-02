"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import { compressImage, uploadToCloudinary, type CloudinarySign, ImageUploadError } from "@/lib/imageUpload";
import type { Course } from "@/lib/types";

export default function CourseForm({
  onCreated,
}: {
  onCreated: (course: Course) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverBusy, setCoverBusy] = useState<"idle" | "compressing" | "uploading">("idle");
  const [coverProgress, setCoverProgress] = useState(0);
  const [coverError, setCoverError] = useState("");
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  function coverErrorMessage(err: unknown): string {
    if (err instanceof ImageUploadError) {
      return err.code === "NOT_IMAGE"
        ? "Only JPG, PNG, or WebP images are allowed."
        : "Image is too large (max 15 MB).";
    }
    if (err instanceof ApiError && err.message === "Photo upload is not configured") {
      return "Photo upload is not configured.";
    }
    return err instanceof ApiError ? err.message : "Could not upload image.";
  }

  async function onCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    setCoverError("");
    setCoverBusy("compressing");
    setCoverProgress(0);
    try {
      const blob = await compressImage(file, { maxSide: 1280, quality: 0.8 });
      setCoverBusy("uploading");
      const sign = await api<CloudinarySign>("/api/admin/uploads/sign", {
        method: "POST",
        body: { purpose: "course" },
      });
      const uploaded = await uploadToCloudinary(sign, blob, (p) => setCoverProgress(p), "course-cover.jpg");
      setCoverUrl(uploaded.url);
    } catch (err) {
      setCoverError(coverErrorMessage(err));
    } finally {
      setCoverBusy("idle");
      setCoverProgress(0);
    }
  }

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
          coverUrl,
        },
      });

      toast.success("Course created");
      formElement.reset();
      setCoverUrl("");
      setCoverError("");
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

      <Field label="Fee (\u09F3)" htmlFor="fee" hint="Leave 0 for a free course">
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

      <div className="space-y-2">
        <p className="text-sm font-medium text-ink">
          Cover image <span className="font-normal text-muted">(optional)</span>
        </p>
        <div className="overflow-hidden rounded-xl border border-line bg-slate-50">
          <div className="aspect-video w-full bg-slate-100">
            {safeImgSrc(coverUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-configured Cloudinary URL
              <img
                src={cldThumb(safeImgSrc(coverUrl), 640)}
                alt="Course cover preview"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-muted">
                No cover image
              </div>
            )}
          </div>
        </div>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onCoverChange}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-outline min-h-10"
            disabled={coverBusy !== "idle"}
            onClick={() => coverInputRef.current?.click()}
          >
            <ImagePlus size={16} />
            {coverUrl ? "Replace cover" : "Upload cover"}
          </button>
          {coverUrl && (
            <button
              type="button"
              className="btn btn-outline min-h-10 border-red-200 text-danger hover:bg-red-50"
              disabled={coverBusy !== "idle"}
              onClick={() => {
                setCoverUrl("");
                setCoverError("");
              }}
            >
              <Trash2 size={16} /> Remove
            </button>
          )}
          {coverBusy !== "idle" && (
            <span className="inline-flex items-center gap-2 text-sm text-muted">
              <Spinner className="h-4 w-4" />
              {coverBusy === "compressing" ? "Compressing..." : `Uploading... ${coverProgress}%`}
            </span>
          )}
        </div>
        {coverError && <p className="text-sm text-danger">{coverError}</p>}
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
            <Spinner /> Creating...
          </>
        ) : (
          "Create course"
        )}
      </button>
    </form>
  );
}
