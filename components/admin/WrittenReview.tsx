"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, RotateCw, X } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { formatDateTime } from "@/lib/format";
import { safeHref, safeImgSrc } from "@/lib/safeUrl";
import type { WrittenReview as WrittenReviewData } from "@/lib/types";

type Props = {
  data: WrittenReviewData;
  onSaved: (patch: {
    score: number;
    totalMarks: number;
    needsReview: boolean;
    teacherComment: string | null;
    markedAt: string | null;
  }) => void;
};

function normalizeIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export default function WrittenReview({ data, onSaved }: Props) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const [score, setScore] = useState(
    data.score === null || data.score === undefined ? "" : String(data.score),
  );
  const [comment, setComment] = useState(data.teacherComment ?? "");
  const [saving, setSaving] = useState(false);

  const photos = useMemo(() => data.photos ?? [], [data.photos]);
  const currentIndex = viewerIndex === null ? 0 : normalizeIndex(viewerIndex, photos.length);
  const viewerOpen = viewerIndex !== null && photos.length > 0;
  const currentPhoto = viewerOpen ? photos[currentIndex] : null;

  useEffect(() => {
    if (!viewerOpen || photos.length < 2) return;
    const next = photos[normalizeIndex(currentIndex + 1, photos.length)]?.url;
    const prev = photos[normalizeIndex(currentIndex - 1, photos.length)]?.url;
    [next, prev].forEach((url) => {
      if (!url) return;
      const img = new window.Image();
      img.src = url;
    });
  }, [viewerOpen, photos, currentIndex]);

  useEffect(() => {
    if (!viewerOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setViewerIndex(null);
      if (event.key === "ArrowRight") setViewerIndex((i) => (i === null ? 0 : i + 1));
      if (event.key === "ArrowLeft") setViewerIndex((i) => (i === null ? 0 : i - 1));
      if (event.key.toLowerCase() === "r") setRotation((r) => r + 90);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewerOpen]);

  function openViewer(index: number) {
    setRotation(0);
    setViewerIndex(index);
  }
  function closeViewer() {
    setViewerIndex(null);
  }
  function showPrev() {
    setRotation(0);
    setViewerIndex((i) => (i === null ? 0 : i - 1));
  }
  function showNext() {
    setRotation(0);
    setViewerIndex((i) => (i === null ? 0 : i + 1));
  }

  async function handleSave() {
    const raw = score.trim();
    if (raw === "") {
      toast.error("Score is required");
      return;
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > data.totalMarks) {
      toast.error(`Score must be between 0 and ${data.totalMarks}`);
      return;
    }
    if (Math.round(value * 100) !== value * 100) {
      toast.error("Score can have at most 2 decimal places");
      return;
    }
    if (comment.length > 1000) {
      toast.error("Comment must be 1000 characters or less");
      return;
    }

    setSaving(true);
    try {
      const result = await api<{
        message: string;
        score: number;
        totalMarks: number;
        needsReview: boolean;
        teacherComment: string | null;
        markedAt: string | null;
      }>(`/api/attempts/${data.attemptId}/written-marks`, {
        method: "PATCH",
        body: { score: value, comment: comment.trim() || undefined },
      });
      onSaved({
        score: result.score,
        totalMarks: result.totalMarks,
        needsReview: result.needsReview,
        teacherComment: result.teacherComment ?? (comment.trim() || null),
        markedAt: result.markedAt ?? null,
      });
      toast.success("Marks saved");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="space-y-6">
        <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white">
          <p className="text-sm text-brand-100">{data.exam.title}</p>
          <h1 className="mt-1 text-xl font-bold">{data.student?.name ?? "Deleted student"}</h1>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-brand-100">
            {data.student?.studentId && <span>ID {data.student.studentId}</span>}
            {data.student?.phone && <span>{data.student.phone}</span>}
            {data.student?.email && <span>{data.student.email}</span>}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-4xl font-bold">
              {data.score ?? "—"}
              <span className="text-lg font-medium text-brand-100"> / {data.totalMarks}</span>
            </p>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                data.needsReview ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-800"
              }`}
            >
              {data.needsReview ? "Needs marking" : "Marked"}
            </span>
          </div>
          <p className="mt-3 text-xs text-brand-100">Submitted {formatDateTime(data.submittedAt)}</p>
          {data.markedAt && (
            <p className="mt-1 text-xs text-brand-100">Marked on {formatDateTime(data.markedAt)}</p>
          )}
          {data.exam.questionPaperUrl && (
            <a
              href={safeHref(data.exam.questionPaperUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
            >
              Open question paper <ExternalLink size={15} />
            </a>
          )}
        </div>

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Answer photos</h2>
            <span className="text-sm text-muted">
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
          </div>

          {photos.length === 0 ? (
            <div className="card border-amber-200 bg-amber-50 text-amber-900">
              <p className="font-medium">No photos were submitted</p>
              <p className="mt-1 text-sm text-amber-800">
                This student did not upload any answer photos. You can still save a score (0 is valid).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo, index) => (
                <button
                  key={photo.publicId || `${photo.url}-${index}`}
                  type="button"
                  onClick={() => openViewer(index)}
                  className="group card overflow-hidden p-0 text-left transition hover:shadow-md"
                >
                  <div className="aspect-[4/5] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail URL is transformed at runtime */}
                    <img
                      src={cldThumb(safeImgSrc(photo.url), 400)}
                      alt={`Page ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-[1.01]"
                    />
                  </div>
                  <div className="px-3 py-2 text-sm font-medium text-ink">Page {index + 1}</div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <aside className="card space-y-4 lg:sticky lg:top-6">
        <div>
          <h2 className="text-lg font-semibold text-ink">Marking</h2>
          <p className="mt-1 text-sm text-muted">Give a score and an optional comment for the student.</p>
        </div>

        <div>
          <label htmlFor="written-score" className="mb-1.5 block text-sm font-medium text-ink">
            Score
          </label>
          <div className="flex items-center gap-2">
            <input
              id="written-score"
              type="number"
              min={0}
              max={data.totalMarks}
              step={0.25}
              inputMode="decimal"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="0"
              className="input"
            />
            <span className="shrink-0 text-sm font-medium text-muted">/ {data.totalMarks}</span>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="written-comment" className="text-sm font-medium text-ink">
              Comment <span className="font-normal text-muted">(optional)</span>
            </label>
            <span className="text-xs text-muted">{comment.length}/1000</span>
          </div>
          <textarea
            id="written-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={5}
            placeholder="Feedback for the student"
            className="input min-h-28 py-3"
          />
        </div>

        <button type="button" onClick={handleSave} disabled={saving} className="btn btn-primary w-full">
          {saving ? (
            <>
              <Spinner /> Saving...
            </>
          ) : (
            "Save marks"
          )}
        </button>
      </aside>

      {viewerOpen && currentPhoto && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${currentIndex + 1} of ${photos.length}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <p className="text-sm font-medium">
              Page {currentIndex + 1} of {photos.length}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRotation((r) => r - 90)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
              >
                <RotateCw size={16} className="-scale-x-100" /> Rotate
              </button>
              <a
                href={safeHref(currentPhoto.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
              >
                <ExternalLink size={16} /> Open original
              </a>
              <button
                type="button"
                onClick={closeViewer}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
                aria-label="Close photo viewer"
              >
                <X size={16} /> Close
              </button>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4">
            <button
              type="button"
              onClick={showPrev}
              className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} />
            </button>

            <div className="flex h-full w-full items-center justify-center overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element -- original Cloudinary photo shown in viewer */}
              <img
                src={safeImgSrc(currentPhoto.url)}
                alt={`Answer page ${currentIndex + 1}`}
                className="max-h-[80vh] max-w-full object-contain transition-transform duration-150"
                style={{ transform: `rotate(${rotation}deg)` }}
              />
            </div>

            <button
              type="button"
              onClick={showNext}
              className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
              aria-label="Next photo"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <button
            type="button"
            className="sr-only"
            onClick={closeViewer}
            aria-label="Close backdrop"
            tabIndex={-1}
          />
          <div className="pointer-events-none absolute inset-0 -z-10" onClick={closeViewer} />
        </div>
      )}
    </div>
  );
}
