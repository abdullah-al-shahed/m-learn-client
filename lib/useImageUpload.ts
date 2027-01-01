"use client";

import { useState } from "react";
import { api, ApiError, friendlyError } from "@/lib/api";
import {
  compressImage,
  uploadToCloudinary,
  ImageUploadError,
  type CloudinarySign,
  type CompressOptions,
  type UploadedImage,
} from "@/lib/imageUpload";

export type ImageUploadStatus = "idle" | "compressing" | "uploading" | "error";

export type UseImageUploadResult = {
  status: ImageUploadStatus;
  progress: number;
  error: string;
  upload: (opts: {
    file: File;
    signPath: string;
    signBody?: unknown;
    compress?: Partial<CompressOptions>;
    filename?: string;
    fallbackError?: string;
    notConfiguredMessage?: string;
    notImageMessage?: string;
    tooBigMessage?: string;
  }) => Promise<UploadedImage | null>;
  reset: () => void;
};

export function useImageUpload(): UseImageUploadResult {
  const [status, setStatus] = useState<ImageUploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  async function upload(opts: {
    file: File;
    signPath: string;
    signBody?: unknown;
    compress?: Partial<CompressOptions>;
    filename?: string;
    fallbackError?: string;
    notConfiguredMessage?: string;
    notImageMessage?: string;
    tooBigMessage?: string;
  }): Promise<UploadedImage | null> {
    setStatus("compressing");
    setProgress(0);
    setError("");
    try {
      const blob = await compressImage(opts.file, opts.compress);
      setStatus("uploading");
      const sign = await api<CloudinarySign>(opts.signPath, {
        method: "POST",
        body: opts.signBody,
      });
      const uploaded = await uploadToCloudinary(
        sign,
        blob,
        (p) => setProgress(p),
        opts.filename || "upload.jpg",
      );
      setStatus("idle");
      setProgress(0);
      return uploaded;
    } catch (err) {
      let message = friendlyError(err, opts.fallbackError || "Upload failed.");
      if (err instanceof ImageUploadError) {
        message =
          err.code === "NOT_IMAGE"
            ? (opts.notImageMessage || "Only JPG, PNG, or WebP images are allowed.")
            : (opts.tooBigMessage || "Image is too large (max 15 MB).");
      } else if (err instanceof ApiError && err.message === "Photo upload is not configured") {
        message = opts.notConfiguredMessage || "Photo upload is not configured.";
      }
      setStatus("error");
      setError(message);
      return null;
    }
  }

  function reset() {
    setStatus("idle");
    setProgress(0);
    setError("");
  }

  return { status, progress, error, upload, reset };
}
