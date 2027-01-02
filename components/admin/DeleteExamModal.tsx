"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type { Exam, ExamDeleteResponse, ExamUsage } from "@/lib/types";

function parseUsage(value: unknown): ExamUsage | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.attempts !== "number") return null;
  return {
    questions: typeof raw.questions === "number" ? raw.questions : 0,
    attempts: raw.attempts,
    submitted: typeof raw.submitted === "number" ? raw.submitted : 0,
    inProgress: typeof raw.inProgress === "number" ? raw.inProgress : 0,
    photos: typeof raw.photos === "number" ? raw.photos : 0,
  };
}

export default function DeleteExamModal({
  exam,
  onClose,
  onDeleted,
}: {
  exam: Exam;
  onClose: () => void;
  onDeleted: (result: ExamDeleteResponse) => void;
}) {
  const [usage, setUsage] = useState<ExamUsage | null>(null);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUsage() {
      try {
        const data = await api<ExamUsage>(`/api/exams/${exam._id}/usage`);
        if (!cancelled) {
          setUsage(data);
          setLoadError("");
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiError ? err.message : "Could not check exam usage"
          );
        }
      }
    }

    loadUsage();
    return () => {
      cancelled = true;
    };
  }, [exam._id, retryKey]);

  function retry() {
    setLoadError("");
    setUsage(null);
    setRetryKey((n) => n + 1);
  }

  const hasAttempts = (usage?.attempts ?? 0) > 0;
  const canDelete = Boolean(usage) && (!hasAttempts || confirmText.trim() === "DELETE");

  async function handleDelete() {
    if (!usage || !canDelete) return;
    setDeleteError("");
    setDeleting(true);

    try {
      const path = hasAttempts
        ? `/api/exams/${exam._id}?force=true`
        : `/api/exams/${exam._id}`;
      const result = await api<ExamDeleteResponse>(path, { method: "DELETE" });

      let message = `Exam deleted. ${result.deleted.attempts} ${
        result.deleted.attempts === 1 ? "attempt" : "attempts"
      } removed.`;
      if (result.cloudinary && result.cloudinary.failed > 0) {
        message += " Some images could not be removed from storage.";
      }

      toast.success(message);
      onDeleted(result);
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.status === 409 &&
        err.code === "EXAM_HAS_ATTEMPTS"
      ) {
        const nextUsage = parseUsage(err.data?.usage);
        if (nextUsage) {
          setUsage(nextUsage);
        } else {
          // Refetch usage to switch cleanly into the warning flow
          try {
            const fresh = await api<ExamUsage>(`/api/exams/${exam._id}/usage`);
            setUsage(fresh);
          } catch {
            setUsage({
              questions: usage.questions,
              attempts: Math.max(usage.attempts, 1),
              submitted: usage.submitted,
              inProgress: usage.inProgress,
              photos: usage.photos,
            });
          }
        }
        setConfirmText("");
        setDeleteError(
          "This exam now has student attempts. Type DELETE below to permanently remove it."
        );
      } else {
        setDeleteError(
          err instanceof ApiError ? err.message : "Could not delete exam"
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      title="Delete exam"
      onClose={() => {
        if (!deleting) onClose();
      }}
    >
      <div className="min-w-0 space-y-4">
        {loadError ? (
          <div className="space-y-4 text-center">
            <p className="break-words text-sm text-danger">{loadError}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={retry}
                className="btn btn-primary w-full sm:w-auto"
              >
                Try again
              </button>
            </div>
          </div>
        ) : !usage ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted">
            <Spinner />
            <span>Checking exam usage...</span>
          </div>
        ) : (
          <>
            {hasAttempts ? (
              <>
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <div className="min-w-0 space-y-2 break-words leading-relaxed">
                    <p>
                      <strong className="text-ink">{exam.title}</strong>:{" "}
                      {usage.attempts}{" "}
                      {usage.attempts === 1 ? "student attempt" : "student attempts"}{" "}
                      ({usage.submitted} submitted) and {usage.photos}{" "}
                      {usage.photos === 1 ? "answer photo" : "answer photos"} will
                      be permanently deleted, and students will lose these results.
                    </p>
                    <p className="text-xs text-red-900">
                      To hide the exam from students instead, set its status to
                      draft/unpublished.
                    </p>
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="confirm-delete-exam"
                    className="block break-words text-sm font-medium text-ink"
                  >
                    Type <span className="font-mono font-bold">DELETE</span> to
                    confirm
                  </label>
                  <input
                    id="confirm-delete-exam"
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                    autoComplete="off"
                    className="input w-full"
                    disabled={deleting}
                  />
                </div>
              </>
            ) : (
              <p className="break-words text-sm leading-relaxed text-muted">
                Delete <strong className="text-ink">{exam.title}</strong>? Its{" "}
                {usage.questions}{" "}
                {usage.questions === 1 ? "question" : "questions"} will be deleted.
              </p>
            )}

            {deleteError && (
              <div
                role="alert"
                className="break-words rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
              >
                {deleteError}
              </div>
            )}

            <div className="flex flex-col-reverse flex-wrap gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={deleting}
                className="btn btn-outline w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || !canDelete}
                className="btn w-full bg-danger text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {deleting ? <Spinner /> : <Trash2 size={16} className="shrink-0" />}
                <span>Delete exam</span>
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
