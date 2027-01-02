"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImagePlus,
  Loader2,
  Play,
  Trash2,
  UploadCloud,
  WifiOff,
} from "lucide-react";
import PhotoViewer from "@/components/PhotoViewer";
import Spinner from "@/components/Spinner";
import { api, ApiError, friendlyError } from "@/lib/api";
import { cldThumb } from "@/lib/cloudinary";
import { compressImage } from "@/lib/compressImage";
import { safeHref, safeImgSrc } from "@/lib/safeUrl";
import { examCourseLabel, formatDateTimeBn } from "@/lib/format";
import type { Exam, WrittenPhoto, WrittenStartInfo } from "@/lib/types";
import { commonText, examRunText, studentText, writtenText } from "@/lib/text";

type Phase = "intro" | "running" | "submitted";

type SavedPhoto = { url: string; publicId?: string; width?: number; height?: number };

type UploadItem = {
  localId: string;
  name: string;
  previewUrl: string;
  status: "compressing" | "uploading" | "saving" | "failed";
  progress: number;
  error?: string;
  file: File;
};

const MAX_RETRIES = 2;
const CONCURRENT_UPLOADS = 2;

function uploadErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message;
    if (msg === "Network error") return writtenText.errNetwork;
    if (msg.startsWith("Upload failed")) return writtenText.errUpload;
    if (msg === "Upload response parse failed") return writtenText.errUpload;
    if (msg.toLowerCase().includes("compress") || msg.toLowerCase().includes("image")) return writtenText.errRead;
  }
  if (err && typeof err === "object" && "status" in err) {
    const status = (err as { status?: number }).status;
    if (status && status >= 400) return writtenText.errUpload;
  }
  return writtenText.errUpload;
}

function isAlreadySubmittedError(err: unknown): boolean {
  return err instanceof ApiError && err.message === "This attempt is already submitted";
}

function isNonRetryableSubmitError(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false; // network / unknown -> retryable
  if (err.status === 408 || err.status === 429) return false;
  return err.status >= 400 && err.status < 500;
}


function currentTime(): number {
  return Date.now();
}

function rawStartErrorDetail(err: unknown): string {
  if (process.env.NODE_ENV === "production") return "";
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  return String(err);
}

function logStartDevError(context: string, err: unknown): void {
  if (process.env.NODE_ENV === "production") return;
  const stack = err instanceof Error && err.stack ? err.stack : err;
  console.error(context, stack, err);
}

function formatClock(total: number): string {
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
}

type CloudinaryUpload = { public_id: string; secure_url: string; width?: number; height?: number; bytes?: number };

function uploadToCloudinary(
  uploadUrl: string,
  fields: Record<string, string>,
  file: Blob,
  fileName: string,
  onProgress: (percent: number) => void,
): Promise<CloudinaryUpload> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    form.append("file", file, fileName);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.timeout = 60_000;
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText) as CloudinaryUpload);
        } catch {
          reject(new Error("Upload response parse failed"));
        }
        return;
      }
      const err = new Error(`Upload failed (${xhr.status})`) as Error & { status?: number };
      err.status = xhr.status;
      reject(err);
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.ontimeout = () => reject(new Error("Network error"));
    xhr.open("POST", uploadUrl);
    xhr.send(form);
  });
}

export default function WrittenExam({ exam, onDone }: { exam: Exam; onDone?: () => void }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [startRetryInfo, setStartRetryInfo] = useState<{ message: string; detail: string } | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<SavedPhoto | null>(null);
  const [timeUpSubmitFailed, setTimeUpSubmitFailed] = useState(false);
  const [startErrorAlreadySubmitted, setStartErrorAlreadySubmitted] = useState(false);

  const [attemptId, setAttemptId] = useState("");
  const [questionPaperUrl, setQuestionPaperUrl] = useState("");
  const [instructions, setInstructions] = useState("");
  const [maxPhotos, setMaxPhotos] = useState(exam.maxPhotos ?? 10);
  const [savedPhotos, setSavedPhotos] = useState<SavedPhoto[]>([]);
  const [uploads, setUploads] = useState<UploadItem[]>([]);

  const [remaining, setRemaining] = useState<number | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const offsetRef = useRef(0);
  const endsAtRef = useRef(0);
  const submittingRef = useRef(false);
  const submittedRef = useRef(false);
  const activeUploadsRef = useRef(0);
  const uploadsRef = useRef<UploadItem[]>([]);
  const savedPhotosRef = useRef<SavedPhoto[]>([]);
  const attemptIdRef = useRef("");
  const maxPhotosRef = useRef(exam.maxPhotos ?? 10);
  const runQueueRef = useRef<() => void>(() => {});
  const previewUrlsRef = useRef<Set<string>>(new Set());
  const timeUpAtRef = useRef<number | null>(null);
  const timeUpSubmitFailedRef = useRef(false);

  useEffect(() => {
    uploadsRef.current = uploads;
  }, [uploads]);
  useEffect(() => {
    savedPhotosRef.current = savedPhotos;
  }, [savedPhotos]);
  useEffect(() => {
    attemptIdRef.current = attemptId;
  }, [attemptId]);
  useEffect(() => {
    maxPhotosRef.current = maxPhotos;
  }, [maxPhotos]);

  const secondsLeft = useCallback(() => {
    const serverNow = currentTime() + offsetRef.current;
    return Math.max(0, Math.ceil((endsAtRef.current - serverNow) / 1000));
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    const t = window.setTimeout(() => {
      if (!navigator.onLine) setIsOffline(true);
    }, 0);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.clearTimeout(t);
    };
  }, []);

  const anyUploadActive = uploads.some(
    (u) => u.status === "compressing" || u.status === "uploading" || u.status === "saving",
  );
  const hasFailedUploads = uploads.some((u) => u.status === "failed");

  useEffect(() => {
    if (!anyUploadActive && !hasFailedUploads) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [anyUploadActive, hasFailedUploads]);

  const startWithInfo = useCallback((data: WrittenStartInfo) => {
    if (!data || typeof data.attemptId !== "string" || !data.attemptId) {
      throw new Error("Start response is missing attemptId");
    }
    const endsAtMs = new Date(data.endsAt).getTime();
    if (!Number.isFinite(endsAtMs)) {
      throw new Error(`Invalid endsAt in start response: ${String(data.endsAt)}`);
    }
    const serverMs = data.serverTime ? new Date(data.serverTime).getTime() : NaN;
    offsetRef.current = Number.isFinite(serverMs) ? serverMs - currentTime() : 0;
    endsAtRef.current = endsAtMs;
    submittedRef.current = false;
    setAttemptId(data.attemptId);
    attemptIdRef.current = data.attemptId;
    setQuestionPaperUrl(data.questionPaperUrl || "");
    setInstructions(data.instructions || "");
    const max = data.maxPhotos || exam.maxPhotos || 10;
    setMaxPhotos(max);
    maxPhotosRef.current = max;
    const photoList = Array.isArray(data.photos) ? data.photos : [];
    const photos = photoList.map((p: WrittenPhoto) => ({
      url: p.url,
      publicId: p.publicId,
      width: p.width,
      height: p.height,
    }));
    setSavedPhotos(photos);
    savedPhotosRef.current = photos;
    setRemaining(secondsLeft());
    setPhase("running");
  }, [exam.maxPhotos, secondsLeft]);

  async function handleStart() {
    setStarting(true);
    setStartError("");
    setStartRetryInfo(null);
    setStartErrorAlreadySubmitted(false);
    try {
      // 1) API call only
      let data: WrittenStartInfo;
      try {
        data = await api<WrittenStartInfo>(`/api/exams/${exam._id}/start`, { method: "POST" });
      } catch (err) {
        logStartDevError("Written exam start request failed:", err);
        if (err instanceof ApiError && (err.status === 401 || (err.status === 403 && err.code === "MUST_CHANGE_PASSWORD"))) {
          // AuthProvider / StudentShell handle sign-in and password-change redirects.
          return;
        }
        const msg = err instanceof Error ? err.message : "";
        if (msg === "Photo upload is not configured") {
          setStartError(writtenText.uploadNotConfigured);
        } else if (err instanceof ApiError && (err.message === "This attempt is already submitted" || err.message === "You have no attempts left for this exam")) {
          setStartErrorAlreadySubmitted(true);
          setStartError(err.message);
        } else {
          setStartError(friendlyError(err, examRunText.fallbackStartError));
        }
        return;
      }

      // 2) Post-processing AFTER a successful start/resume: never report a
      // display/setup failure as "could not start" when the attempt exists.
      try {
        startWithInfo(data);
      } catch (err) {
        logStartDevError("Written exam start post-processing failed:", err);
        // Stay on intro; the retry button calls /start again, which resumes.
        setStartRetryInfo({
          message: examRunText.startUiRetry,
          detail: rawStartErrorDetail(err),
        });
      }
    } finally {
      setStarting(false);
    }
  }

  // Countdown (remaining is initialized on start/resume)
  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setRemaining(secondsLeft());
    }, 1000);
    const onVisible = () => setRemaining(secondsLeft());
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [phase, secondsLeft]);

  const doSubmit = useCallback(async (auto: boolean) => {
    if (submittedRef.current || submittingRef.current) return;
    if (!attemptIdRef.current) return;
    if (timeUpSubmitFailedRef.current && auto) return;

    const hasActive = uploadsRef.current.some(
      (u) => u.status === "compressing" || u.status === "uploading" || u.status === "saving",
    );
    if (hasActive) {
      if (auto) {
        const waited = timeUpAtRef.current ? currentTime() - timeUpAtRef.current : 0;
        if (waited < 20_000) return; // wait up to 20s for active uploads
        // fall through and submit anyway after 20s
      } else {
        return;
      }
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      await api(`/api/attempts/${attemptIdRef.current}/submit`, { method: "POST" });
      submittedRef.current = true;
      setConfirmOpen(false);
      setPhase("submitted");
      onDone?.();
    } catch (err) {
      if (isAlreadySubmittedError(err)) {
        submittedRef.current = true;
        setConfirmOpen(false);
        setPhase("submitted");
        onDone?.();
        return;
      }
      if (auto && isNonRetryableSubmitError(err)) {
        timeUpSubmitFailedRef.current = true;
        setTimeUpSubmitFailed(true);
        const noPhotos = savedPhotosRef.current.length === 0;
        setSubmitError(noPhotos ? writtenText.timeUpNoPhoto : writtenText.timeUpFailed);
        return;
      }
      setSubmitError(friendlyError(err, examRunText.fallbackSubmitError));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [onDone]);

  // Time up: block new uploads + auto-submit (retry on failure)
  useEffect(() => {
    if (phase !== "running" || remaining !== 0) return;
    if (timeUpAtRef.current === null) timeUpAtRef.current = currentTime();
    const tick = () => {
      if (submittedRef.current || timeUpSubmitFailedRef.current) return;
      void doSubmit(true);
    };
    const first = setTimeout(tick, 0);
    const retry = setInterval(tick, 5000);
    return () => {
      clearTimeout(first);
      clearInterval(retry);
    };
  }, [phase, remaining, doSubmit]);

  function updateUpload(localId: string, patch: Partial<UploadItem>) {
    setUploads((prev) => prev.map((u) => (u.localId === localId ? { ...u, ...patch } : u)));
  }

  function removeUpload(localId: string) {
    setUploads((prev) => {
      const item = prev.find((u) => u.localId === localId);
      if (item) {
        URL.revokeObjectURL(item.previewUrl);
        previewUrlsRef.current.delete(item.previewUrl);
      }
      return prev.filter((u) => u.localId !== localId);
    });
  }

  async function processUpload(item: UploadItem) {
    activeUploadsRef.current += 1;
    try {
      updateUpload(item.localId, { status: "compressing", progress: 0, error: undefined });
      let compressed: Blob;
      try {
        compressed = await compressImage(item.file);
      } catch (err) {
        updateUpload(item.localId, { status: "failed", error: uploadErrorMessage(err) });
        return;
      }

      // Step 1: upload to Cloudinary (retry only this step on failure)
      let uploaded: CloudinaryUpload | null = null;
      let lastUploadError: unknown = null;
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
          updateUpload(item.localId, { status: "uploading", progress: 0, error: undefined });
          const sign = await api<{
            uploadUrl: string;
            apiKey: string;
            params: Record<string, string | number>;
          }>(`/api/attempts/${attemptIdRef.current}/photos/sign`, { method: "POST" });

          const fields: Record<string, string> = {};
          for (const [k, v] of Object.entries(sign.params || {})) fields[k] = String(v);
          fields.api_key = sign.apiKey;

          uploaded = await uploadToCloudinary(
            sign.uploadUrl,
            fields,
            compressed,
            "photo.jpg",
            (percent) => updateUpload(item.localId, { status: "uploading", progress: percent }),
          );
          lastUploadError = null;
          break;
        } catch (err) {
          lastUploadError = err;
          const status = (err as { status?: number }).status;
          const isRetryable =
            !status || status >= 500 || (err instanceof Error && err.message === "Network error");
          if (attempt >= MAX_RETRIES || !isRetryable) break;
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        }
      }

      if (!uploaded) {
        updateUpload(item.localId, { status: "failed", error: uploadErrorMessage(lastUploadError) });
        return;
      }

      // Step 2: register the already-uploaded photo (retry only this step on failure)
      let lastRegisterError: unknown = null;
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
          updateUpload(item.localId, { status: "saving", progress: 100, error: undefined });
          const res = await api<{ photos: WrittenPhoto[] }>(
            `/api/attempts/${attemptIdRef.current}/photos`,
            {
              method: "POST",
              body: {
                publicId: uploaded.public_id,
                url: uploaded.secure_url,
                width: uploaded.width,
                height: uploaded.height,
                bytes: uploaded.bytes,
              },
            },
          );
          const next = (res.photos || []).map((p) => ({
            url: p.url,
            publicId: p.publicId,
            width: p.width,
            height: p.height,
          }));
          setSavedPhotos(next);
          savedPhotosRef.current = next;
          removeUpload(item.localId);
          return;
        } catch (err) {
          lastRegisterError = err;
          const status = (err as { status?: number }).status;
          const isRetryable =
            !status || status >= 500 || (err instanceof Error && err.message === "Network error");
          if (attempt >= MAX_RETRIES || !isRetryable) break;
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        }
      }
      updateUpload(item.localId, { status: "failed", error: uploadErrorMessage(lastRegisterError) });
    } finally {
      activeUploadsRef.current -= 1;
      runQueueRef.current();
    }
  }



  // Queue management using refs
  const pendingQueueRef = useRef<UploadItem[]>([]);
  const pumpQueue = useCallback(() => {
    while (activeUploadsRef.current < CONCURRENT_UPLOADS && pendingQueueRef.current.length > 0) {
      const item = pendingQueueRef.current.shift();
      if (!item) break;
      void processUpload(item);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- processUpload uses refs/setters
  }, []);

  useEffect(() => {
    runQueueRef.current = pumpQueue;
  }, [pumpQueue]);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || phase !== "running" || remaining === 0) return;
    const all = Array.from(fileList);
    const accepted: File[] = [];
    let nonImage = false;
    for (const file of all) {
      if (isImageFile(file)) accepted.push(file);
      else nonImage = true;
    }
    if (nonImage) setSubmitError(writtenText.notImage);

    const freeSlots =
      maxPhotosRef.current - savedPhotosRef.current.length - uploadsRef.current.filter((u) => u.status !== "failed").length - pendingQueueRef.current.length;
    const take = Math.max(0, freeSlots);
    const chosen = accepted.slice(0, take);
    if (accepted.length > take) {
      setSubmitError(writtenText.tooManySelected(take));
    }
    if (chosen.length === 0) return;

    const items: UploadItem[] = chosen.map((file, i) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      return {
        localId: `${currentTime()}-${i}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        previewUrl,
        status: "compressing" as const,
        progress: 0,
        file,
      };
    });
    // Add to UI as compressing-but-waiting; queue actual work.
    setUploads((prev) => [...prev, ...items]);
    pendingQueueRef.current.push(...items);
    pumpQueue();
  }

  function retryFailed(item: UploadItem) {
    if (remaining === 0 || timeUpSubmitFailedRef.current) return;
    updateUpload(item.localId, { status: "compressing", progress: 0, error: undefined });
    pendingQueueRef.current.push({ ...item, status: "compressing", progress: 0, error: undefined });
    pumpQueue();
  }

  async function handleRemove(photo: SavedPhoto) {
    setConfirmRemove(null);
    if (!photo.publicId) {
      // should not happen, but keep UI consistent
      setSavedPhotos((prev) => prev.filter((p) => p.url !== photo.url));
      return;
    }
    try {
      const res = await api<{ photos: WrittenPhoto[] }>(
        `/api/attempts/${attemptIdRef.current}/photos?publicId=${encodeURIComponent(photo.publicId)}`,
        { method: "DELETE" },
      );
      const next = (res.photos || []).map((p) => ({
        url: p.url,
        publicId: p.publicId,
        width: p.width,
        height: p.height,
      }));
      setSavedPhotos(next);
      savedPhotosRef.current = next;
    } catch (err) {
      setSubmitError(friendlyError(err, commonText.somethingWentWrong));
    }
  }

  const savedCount = savedPhotos.length;
  const inFlightCount = uploads.filter((u) => u.status !== "failed").length;
  const canAddMore = savedCount + inFlightCount < maxPhotos && remaining !== 0 && !submitting && phase === "running" && !timeUpSubmitFailed;
  const canSubmit = savedCount > 0 && !anyUploadActive && !submitting && phase === "running";
  const timeUp = remaining === 0;
  const lowTime = remaining !== null && remaining <= 300;

  if (phase === "submitted") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center px-4 py-8">
        <div className="card animate-fade-up w-full text-center">
          <CheckCircle2 size={56} className="mx-auto text-success" />
          <h1 className="mt-4 text-2xl font-bold text-ink">{writtenText.submittedTitle}</h1>
          <p className="mt-2 text-muted">{writtenText.submittedBody(savedCount)}</p>
          <Link href="/dashboard/results" className="btn btn-primary mt-6 w-full">
            {writtenText.seeResults}
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "intro") {
    const already = startErrorAlreadySubmitted;
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <Link
          href="/written"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          {studentText.back}
        </Link>

        <div className="card animate-fade-up mt-4 space-y-6">
          <div>
            <div className="mb-2 inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
              {writtenText.badge}
            </div>
            <h1 className="text-2xl font-bold text-ink">{exam.title}</h1>
            <p className="mt-1 text-muted">{examCourseLabel(exam)}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl bg-brand-50 p-4 text-sm">
            <div>
              <dt className="text-muted">{commonText.duration}</dt>
              <dd className="text-lg font-semibold text-brand-800">{commonText.minutes(exam.durationMin)}</dd>
            </div>
            <div>
              <dt className="text-muted">{commonText.totalMarks}</dt>
              <dd className="text-lg font-semibold text-brand-800">{exam.totalMarks}</dd>
            </div>
            <div>
              <dt className="text-muted">{writtenText.maxPhotosLabel}</dt>
              <dd className="font-semibold text-brand-800">{exam.maxPhotos ?? 10}</dd>
            </div>
            <div>
              <dt className="text-muted">{examRunText.closesAt}</dt>
              <dd className="font-medium text-ink">{formatDateTimeBn(exam.endAt)}</dd>
            </div>
          </dl>

          <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
            {writtenText.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          {startError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {already ? writtenText.alreadySubmitted : startError}
              {already && (
                <div className="mt-2">
                  <Link href="/dashboard/results" className="font-semibold underline">
                    {writtenText.seeResults}
                  </Link>
                </div>
              )}
            </div>
          )}

          {startRetryInfo && (
            <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
              <p className="text-sm font-medium">{startRetryInfo.message}</p>
              {startRetryInfo.detail && (
                <p className="mt-2 break-words text-xs text-muted">{startRetryInfo.detail}</p>
              )}
            </div>
          )}

          <button onClick={handleStart} disabled={starting} className="btn btn-primary w-full min-h-12 text-base">
            {starting ? (
              <>
                <Spinner /> {examRunText.starting}
              </>
            ) : startRetryInfo ? (
              <>
                <Play size={18} /> {commonText.tryAgain}
              </>
            ) : (
              <>
                <Play size={18} /> {commonText.startExam}
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // RUNNING
  return (
    <div className="mx-auto max-w-2xl px-4 py-4 sm:py-6">
      <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{exam.title}</p>
            <p className="text-xs text-muted">{writtenText.photosCount(savedCount, maxPhotos)}</p>
          </div>
          <div
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-lg font-bold tabular-nums ${
              lowTime ? "animate-pulse bg-red-50 text-red-700" : "bg-brand-50 text-brand-800"
            }`}
            aria-label={examRunText.timeLeft}
          >
            <Clock size={18} />
            {remaining === null ? "--:--" : formatClock(remaining)}
          </div>
        </div>
      </div>

      {isOffline && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <WifiOff size={18} className="shrink-0" />
          <span>{writtenText.offline}</span>
        </div>
      )}

      <div className="space-y-4">
        <div className="card space-y-3">
          <a
            href={safeHref(questionPaperUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full min-h-12 text-base"
          >
            <ExternalLink size={18} /> {writtenText.openPaper}
          </a>
          {instructions.trim() && (
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-ink">{writtenText.instructionsTitle}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{instructions}</p>
            </div>
          )}
        </div>

        <div className="card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink">{writtenText.yourPhotos}</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-muted">
              {writtenText.photosCount(savedCount, maxPhotos)}
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2">
            <label className={`btn btn-outline min-h-14 cursor-pointer ${!canAddMore ? "pointer-events-none opacity-50" : ""}`}>
              <Camera size={18} />
              <span>{writtenText.takePhoto}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                disabled={!canAddMore}
                onChange={(e) => {
                  handleFilesSelected(e.target.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <label className={`btn btn-outline min-h-14 cursor-pointer ${!canAddMore ? "pointer-events-none opacity-50" : ""}`}>
              <ImagePlus size={18} />
              <span>{writtenText.pickPhotos}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                disabled={!canAddMore}
                onChange={(e) => {
                  handleFilesSelected(e.target.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </div>

          {!canAddMore && savedCount >= maxPhotos && (
            <p className="text-sm text-amber-700">{writtenText.limitReached}</p>
          )}

          {savedPhotos.length === 0 && uploads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-slate-50 px-4 py-8 text-center text-sm text-muted">
              {writtenText.emptyPhotos}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {savedPhotos.map((photo, index) => (
                <div key={photo.publicId || photo.url} className="overflow-hidden rounded-2xl border border-line bg-white">
                  <button
                    type="button"
                    onClick={() => setViewerIndex(index)}
                    className="block aspect-[4/5] w-full bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary thumbnail URL is transformed at runtime */}
                    <img
                      src={cldThumb(safeImgSrc(photo.url), 300)}
                      alt={writtenText.page(index + 1)}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div className="flex items-center justify-between gap-2 px-2 py-2">
                    <span className="text-xs font-medium text-ink">{writtenText.page(index + 1)}</span>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(photo)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-danger"
                      aria-label={writtenText.remove}
                      disabled={timeUp}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              {uploads.map((item) => (
                <div key={item.localId} className="overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="relative aspect-[4/5] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                    <img src={item.previewUrl} alt={item.name} className="h-full w-full object-cover opacity-80" />
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20">
                      {item.status === "failed" ? (
                        <button
                          type="button"
                          onClick={() => retryFailed(item)}
                          className="btn btn-primary min-h-10 px-3 py-2 text-sm"
                        >
                          {writtenText.retry}
                        </button>
                      ) : (
                        <div className="rounded-full bg-white/90 p-2 text-brand-800">
                          {item.status === "saving" ? <Loader2 size={22} className="animate-spin" /> : <UploadCloud size={22} />}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-2 py-2">
                    <p className="text-xs font-medium text-ink">
                      {item.status === "compressing" && writtenText.compressing}
                      {item.status === "uploading" && writtenText.uploading(item.progress)}
                      {item.status === "saving" && writtenText.saving}
                      {item.status === "failed" && writtenText.failed}
                    </p>
                    {item.status === "uploading" && (
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full bg-brand-600 transition-all" style={{ width: `${item.progress}%` }} />
                      </div>
                    )}
                    {item.status === "failed" && item.error && (
                      <div className="mt-1 flex items-start justify-between gap-2">
                        <p className="line-clamp-2 text-[11px] text-red-700">{item.error}</p>
                        <button
                          type="button"
                          onClick={() => removeUpload(item.localId)}
                          className="shrink-0 text-[11px] font-semibold text-muted underline"
                        >
                          {writtenText.dismiss}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {submitError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        {timeUp && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {writtenText.timeUpPhotos}
          </div>
        )}

        <div className="sticky bottom-0 bg-canvas/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
          <button
            type="button"
            onClick={() => { setSubmitError(""); setConfirmOpen(true); }}
            disabled={!canSubmit || timeUp}
            className="btn btn-primary w-full min-h-12 text-base"
          >
            {submitting ? <><Spinner /> {commonText.loading}</> : writtenText.submit}
          </button>
          {(!canSubmit && !timeUp) && (
            <p className="mt-2 text-center text-xs text-muted">{writtenText.submitHint}</p>
          )}
        </div>
      </div>

      {confirmOpen && !timeUp && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="written-confirm-submit-title"
            className="card animate-fade-up max-h-[90vh] w-full max-w-sm space-y-4 overflow-y-auto"
          >
            <h2 id="written-confirm-submit-title" className="text-lg font-semibold text-ink">{writtenText.confirmTitle}</h2>
            <p className="text-sm text-muted">{writtenText.confirmBody(savedCount)}</p>
            {submitError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</div>
            )}
            <div className="flex gap-3">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={submitting} className="btn btn-outline flex-1 min-h-11">
                {writtenText.keepWorking}
              </button>
              <button type="button" onClick={() => void doSubmit(false)} disabled={submitting || anyUploadActive || savedCount === 0} className="btn btn-primary flex-1 min-h-11">
                {submitting ? <Spinner /> : commonText.submit}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmRemove && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="written-confirm-remove-title"
            className="card animate-fade-up max-h-[90vh] w-full max-w-sm space-y-4 overflow-y-auto"
          >
            <h2 id="written-confirm-remove-title" className="text-lg font-semibold text-ink">{writtenText.removeConfirmTitle}</h2>
            <p className="text-sm text-muted">{writtenText.removeConfirmBody}</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setConfirmRemove(null)} className="btn btn-outline flex-1 min-h-11">
                {writtenText.cancel}
              </button>
              <button type="button" onClick={() => void handleRemove(confirmRemove)} className="btn btn-primary flex-1 min-h-11 !bg-danger hover:!bg-red-700">
                {writtenText.confirmRemove}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewerIndex !== null && savedPhotos[viewerIndex] && (
        <PhotoViewer
          photos={savedPhotos.map((p) => ({ url: p.url }))}
          index={viewerIndex}
          title={exam.title}
          onClose={() => setViewerIndex(null)}
          onIndexChange={setViewerIndex}
          labels={{
            close: writtenText.close,
            prev: writtenText.prev,
            next: writtenText.next,
            openOriginal: writtenText.viewLarge,
            page: (n, total) => `${writtenText.page(n)} / ${total}`,
          }}
        />
      )}

      {timeUp && submitting && !timeUpSubmitFailed && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="written-time-up-title"
            className="card max-h-[90vh] w-full max-w-sm space-y-3 overflow-y-auto text-center"
          >
            <Spinner />
            <p id="written-time-up-title" className="font-semibold text-ink">{writtenText.timeUpPhotos}</p>
            {submitError && <p className="text-sm text-red-700">{submitError} {examRunText.retrying}</p>}
          </div>
        </div>
      )}

      {timeUp && timeUpSubmitFailed && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="written-time-up-failed-title"
            className="card max-h-[90vh] w-full max-w-sm space-y-4 overflow-y-auto text-center"
          >
            <p id="written-time-up-failed-title" className="text-lg font-semibold text-ink">{writtenText.timeUpFailed}</p>
            <p className="text-sm text-muted">{submitError}</p>
            <div className="flex flex-col gap-2">
              <Link href="/dashboard/results" className="btn btn-primary w-full min-h-11">
                {writtenText.goResults}
              </Link>
              <Link href="/dashboard" className="btn btn-outline w-full min-h-11">
                {writtenText.goHome}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
