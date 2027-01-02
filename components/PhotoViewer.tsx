"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { cldThumb } from "@/lib/cloudinary";
import { safeHref, safeImgSrc } from "@/lib/safeUrl";

type Photo = { url: string };

type Props = {
  photos: Photo[];
  index: number;
  title?: string;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  labels: {
    close: string;
    prev: string;
    next: string;
    openOriginal: string;
    page: (n: number, total: number) => string;
  };
};

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function saveDataEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

export default function PhotoViewer({
  photos,
  index,
  title,
  onClose,
  onIndexChange,
  labels,
}: Props) {
  const total = photos.length;
  const safeIndex = clampIndex(index, total);
  const photo = photos[safeIndex];
  const photoSrc = photo ? safeImgSrc(photo.url) : "";
  const originalHref = photo ? safeHref(photo.url, "") : "";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onIndexChange(clampIndex(safeIndex - 1, total));
      if (event.key === "ArrowRight") onIndexChange(clampIndex(safeIndex + 1, total));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onIndexChange, safeIndex, total]);

  useEffect(() => {
    if (total < 2 || saveDataEnabled()) return;
    const next = photos[clampIndex(safeIndex + 1, total)]?.url;
    const prev = photos[clampIndex(safeIndex - 1, total)]?.url;
    [next, prev].forEach((url) => {
      const safeUrl = url ? safeImgSrc(url) : "";
      if (!safeUrl) return;
      const img = new window.Image();
      img.src = cldThumb(safeUrl, 1600);
    });
  }, [photos, safeIndex, total]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? labels.page(safeIndex + 1, total)}
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="min-w-0 flex-1 truncate text-sm font-medium">
          {title ? `${title} · ` : ""}
          {labels.page(safeIndex + 1, total)}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {originalHref && (
            <a
              href={originalHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels.openOriginal}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
            >
              <ExternalLink size={16} />
              <span className="hidden sm:inline">{labels.openOriginal}</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
            aria-label={labels.close}
          >
            <X size={16} /> {labels.close}
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4">
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange(clampIndex(safeIndex - 1, total));
            }}
            className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
            aria-label={labels.prev}
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div
          className="flex h-full w-full items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- user-uploaded photo URL
            <img
              src={cldThumb(photoSrc, 1600)}
              alt={labels.page(safeIndex + 1, total)}
              className="max-h-[82vh] max-w-full object-contain"
            />
          )}
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange(clampIndex(safeIndex + 1, total));
            }}
            className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
            aria-label={labels.next}
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
