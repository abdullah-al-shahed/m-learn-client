"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import type {
  StudentDeleteResponse,
  StudentRow,
  StudentUsage,
} from "@/lib/types";

export default function DeleteStudentModal({
  student,
  onClose,
  onBlockInstead,
  onDeleted,
}: {
  student: StudentRow;
  onClose: () => void;
  onBlockInstead: () => void;
  onDeleted: (result: StudentDeleteResponse) => void;
}) {
  const [usage, setUsage] = useState<StudentUsage | null>(null);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [confirmId, setConfirmId] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUsage() {
      try {
        const data = await api<StudentUsage>(
          `/api/admin/students/${student._id}/usage`
        );
        if (!cancelled) {
          setUsage(data);
          setLoadError("");
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiError
              ? err.message
              : "Could not check student usage"
          );
        }
      }
    }

    loadUsage();
    return () => {
      cancelled = true;
    };
  }, [student._id, retryKey]);

  function retry() {
    setLoadError("");
    setUsage(null);
    setRetryKey((n) => n + 1);
  }

  const requiredId = (student.studentId ?? "").trim();
  const canDelete = Boolean(usage && requiredId && confirmId.trim() === requiredId);

  async function handleDelete() {
    if (!canDelete) return;
    setDeleteError("");
    setDeleting(true);

    try {
      const result = await api<StudentDeleteResponse>(
        `/api/admin/students/${student._id}`,
        { method: "DELETE" }
      );

      let message = `Student deleted. ${result.deleted.attempts} ${
        result.deleted.attempts === 1 ? "attempt" : "attempts"
      }, ${result.deleted.photos} ${
        result.deleted.photos === 1 ? "photo" : "photos"
      }, and ${result.deleted.enrollments} ${
        result.deleted.enrollments === 1 ? "enrollment" : "enrollments"
      } removed.`;
      if (result.cloudinary && result.cloudinary.failed > 0) {
        message += " Some images could not be removed from storage.";
      }

      toast.success(message);
      onDeleted(result);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Could not delete student"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      title="Delete student"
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
            <span>Checking student data...</span>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <div className="min-w-0 space-y-2 break-words leading-relaxed">
                <p>
                  <strong className="text-ink">
                    {student.name} ({requiredId || "No ID"})
                  </strong>{" "}
                  will be permanently deleted with {usage.attempts} exam{" "}
                  {usage.attempts === 1 ? "attempt" : "attempts"},{" "}
                  {usage.photos} answer{" "}
                  {usage.photos === 1 ? "photo" : "photos"} and{" "}
                  {usage.enrollments}{" "}
                  {usage.enrollments === 1 ? "enrollment" : "enrollments"}. This
                  cannot be undone. Consider blocking the student instead.
                </p>
                {!student.isBlocked && (
                  <button
                    type="button"
                    onClick={onBlockInstead}
                    disabled={deleting}
                    className="font-semibold text-brand-900 underline underline-offset-2 hover:text-brand-700 disabled:opacity-50"
                  >
                    Block instead
                  </button>
                )}
              </div>
            </div>

            {requiredId ? (
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor="confirm-delete-student"
                  className="block break-words text-sm font-medium text-ink"
                >
                  Type{" "}
                  <span className="break-all font-mono font-bold">
                    {requiredId}
                  </span>{" "}
                  to confirm
                </label>
                <input
                  id="confirm-delete-student"
                  type="text"
                  value={confirmId}
                  onChange={(e) => setConfirmId(e.target.value)}
                  placeholder={requiredId}
                  autoComplete="off"
                  className="input w-full"
                  disabled={deleting}
                />
              </div>
            ) : (
              <p className="break-words rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
                Cannot delete: this student does not have a student ID.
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
                <span>Delete student</span>
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
