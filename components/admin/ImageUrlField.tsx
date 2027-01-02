"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import Field from "@/components/Field";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import { compressImage, uploadToCloudinary, type CloudinarySign, ImageUploadError } from "@/lib/imageUpload";

type Props = {
  label: string;
  htmlFor: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  previewShape?: "square" | "video";
  compress: { maxSide: number; quality: number; keepPng?: boolean };
  filename: string;
};

export default function ImageUrlField({
  label,
  htmlFor,
  value,
  onChange,
  placeholder,
  hint,
  previewShape = "video",
  compress,
  filename,
}: Props) {
  const [busy, setBusy] = useState<"idle" | "compressing" | "uploading">("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [previewBroken, setPreviewBroken] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function errorMessage(err: unknown): string {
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

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    setError("");
    setPreviewBroken(false);
    setBusy("compressing");
    setProgress(0);
    try {
      const blob = await compressImage(file, compress);
      setBusy("uploading");
      const sign = await api<CloudinarySign>("/api/admin/uploads/sign", {
        method: "POST",
        body: { purpose: "site" },
      });
      const name = compress.keepPng && file.type === "image/png" ? filename.replace(/\.jpg$/i, ".png") : filename;
      const uploaded = await uploadToCloudinary(sign, blob, (p) => setProgress(p), name);
      onChange(uploaded.url);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("idle");
      setProgress(0);
    }
  }

  const hasImage = value.trim().length > 0;

  return (
    <div className="space-y-2">
      <Field label={label} htmlFor={htmlFor} hint={hint}>
        <input
          id={htmlFor}
          className="input"
          value={value}
          onChange={(e) => {
            setPreviewBroken(false);
            onChange(e.target.value);
          }}
          placeholder={placeholder}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onFileChange}
        />
        <button
          type="button"
          className="btn btn-outline min-h-10"
          disabled={busy !== "idle"}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={16} />
          {hasImage ? "Replace upload" : "Upload"}
        </button>
        {hasImage && (
          <button
            type="button"
            className="btn btn-outline min-h-10 border-red-200 text-danger hover:bg-red-50"
            disabled={busy !== "idle"}
            onClick={() => {
              onChange("");
              setError("");
              setPreviewBroken(false);
            }}
          >
            <Trash2 size={16} /> Clear
          </button>
        )}
        {busy !== "idle" && (
          <span className="inline-flex items-center gap-2 text-sm text-muted">
            <Spinner className="h-4 w-4" />
            {busy === "compressing" ? "Compressing..." : `Uploading... ${progress}%`}
          </span>
        )}
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {hasImage && !previewBroken && safeImgSrc(value) && (
        <div
          className={`overflow-hidden rounded-xl border border-line bg-slate-50 ${
            previewShape === "square" ? "h-24 w-24" : "aspect-video w-full max-w-sm"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- admin-configured image URL */}
          <img
            src={cldThumb(safeImgSrc(value), previewShape === "square" ? 256 : 960)}
            alt={`${label} preview`}
            loading="lazy"
            className="h-full w-full object-cover"
            onError={() => setPreviewBroken(true)}
          />
        </div>
      )}
    </div>
  );
}
