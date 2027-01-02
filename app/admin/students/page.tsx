"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Key,
  MessageCircle,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import DeleteStudentModal from "@/components/admin/DeleteStudentModal";
import Avatar from "@/components/Avatar";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, timeAgo } from "@/lib/format";
import { resetMessage } from "@/lib/text";
import { telHref } from "@/lib/safeUrl";
import { waLink } from "@/lib/whatsapp";
import type { StudentRow, StudentsResponse } from "@/lib/types";

type Status = "all" | "active" | "blocked";
const LIMIT = 20;
const DEBOUNCE_MS = 400;

const TABS: { value: Status; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

function LastActive({ student }: { student: StudentRow }) {
  return (
    <span className="inline-flex items-center gap-2">
      {student.isOnline ? (
        <>
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
          </span>
          <span className="font-semibold text-green-700">Online now</span>
        </>
      ) : (
        timeAgo(student.lastActiveAt)
      )}
    </span>
  );
}

function ActionModal({
  student,
  blocked,
  busy,
  onClose,
  onConfirm,
}: {
  student: StudentRow;
  blocked: boolean;
  busy: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");

  return (
    <Modal
      title={blocked ? "Block student" : "Unblock student"}
      onClose={onClose}
    >
      <p className="text-sm leading-relaxed text-muted">
        {blocked ? (
          <>
            Block <strong className="text-ink">{student.name}</strong>? They
            will lose access to classes and exams until you unblock them.
          </>
        ) : (
          <>
            Unblock <strong className="text-ink">{student.name}</strong>? They
            will be able to sign in and use the academy again.
          </>
        )}
      </p>

      {blocked && (
        <div>
          <label
            htmlFor="block-reason"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Reason <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="block-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={200}
            rows={3}
            placeholder="e.g. Fee pending"
            className="input min-h-24 resize-y"
          />
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="btn btn-outline"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onConfirm(reason.trim())}
          disabled={busy}
          className={`btn ${blocked ? "btn-primary" : "btn-accent"}`}
        >
          {busy && <Spinner />}
          {blocked ? "Confirm" : "Unblock"}
        </button>
      </div>
    </Modal>
  );
}

type ResetPasswordResponse = {
  temporaryPassword: string;
  student: {
    _id: string;
    studentId?: string | null;
    name: string;
    phone: string;
  };
};

async function copyText(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function ResetPasswordConfirmModal({
  student,
  busy,
  onClose,
  onConfirm,
}: {
  student: StudentRow;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal title="Reset password" onClose={onClose}>
      <div className="min-w-0 space-y-5">
        <p className="break-words text-sm leading-relaxed text-muted">
          Generate a new temporary password for{" "}
          <strong className="text-ink">{student.name}</strong>? Their current
          password will stop working.
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn btn-outline w-full sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn btn-primary w-full sm:w-auto"
          >
            {busy && <Spinner />}
            Reset password
          </button>
        </div>
      </div>
    </Modal>
  );
}

function TemporaryPasswordModal({
  result,
  onClose,
}: {
  result: ResetPasswordResponse;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const whatsappHref = waLink(
    result.student.phone,
    resetMessage(result.student.name, result.temporaryPassword)
  );

  async function handleCopy() {
    const ok = await copyText(result.temporaryPassword);
    if (ok) {
      setCopied(true);
      toast.success("Password copied");
    } else {
      toast.error("Could not copy password");
    }
  }

  return (
    <Modal title="Temporary password" onClose={onClose}>
      <div className="min-w-0 space-y-4">
        <div className="min-w-0 text-sm text-muted">
          <p className="break-words font-semibold text-ink">
            {result.student.name}
          </p>
          <p className="mt-0.5 break-all">{result.student.phone}</p>
        </div>

        <div className="rounded-2xl border border-line bg-slate-50 px-3 py-4 text-center sm:px-4">
          <p className="select-all break-all font-mono text-2xl font-bold tracking-widest text-brand-900 sm:text-3xl">
            {result.temporaryPassword}
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p className="min-w-0 break-words leading-relaxed">
            Shown only once. Write it down or send it now.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn btn-outline w-full"
          >
            {copied ? (
              <Check size={18} className="shrink-0 text-success" />
            ) : (
              <Copy size={18} className="shrink-0" />
            )}
            <span>{copied ? "Copied" : "Copy password"}</span>
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary w-full"
            >
              <MessageCircle size={18} className="shrink-0" />
              <span>Send via WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline w-full"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminStudentsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<StudentsResponse | null>(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [action, setAction] = useState<{
    student: StudentRow;
    blocked: boolean;
  } | null>(null);
  const [resetTarget, setResetTarget] = useState<StudentRow | null>(null);
  const [resetResult, setResetResult] = useState<ResetPasswordResponse | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<StudentRow | null>(null);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const params = new URLSearchParams({
          search,
          status,
          page: String(page),
          limit: String(LIMIT),
        });
        const result = await api<StudentsResponse>(
          `/api/admin/students?${params.toString()}`
        );
        if (cancelled) return;
        setData(result);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : "Could not load students"
        );
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [search, status, page, retryKey]);

  function handleSearchChange(value: string) {
    setSearchInput(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setSearch(value.trim());
      setPage(1);
      setData(null);
    }, DEBOUNCE_MS);
  }

  function clearSearch() {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    setSearchInput("");
    setSearch("");
    setPage(1);
    setData(null);
  }

  function selectStatus(value: Status) {
    if (value === status) return;
    setStatus(value);
    setPage(1);
    setData(null);
  }

  function goToPage(nextPage: number) {
    setPage(nextPage);
    setData(null);
  }

  function retry() {
    setError("");
    setData(null);
    setRetryKey((n) => n + 1);
  }

  async function handleConfirm(reason: string) {
    if (!action) return;
    const { student, blocked } = action;
    setBusyId(student._id);

    try {
      const result = await api<{ student: StudentRow }>(
        `/api/admin/students/${student._id}/block`,
        {
          method: "PATCH",
          body: blocked
            ? reason
              ? { blocked: true, reason }
              : { blocked: true }
            : { blocked: false },
        }
      );
      setData((previous) =>
        previous
          ? {
              ...previous,
              students: previous.students.map((item) =>
                item._id === student._id ? result.student : item
              ),
            }
          : previous
      );
      setAction(null);
      toast.success(
        blocked
          ? `${student.name} is now blocked`
          : `${student.name} is now active`
      );
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemovePhoto(student: StudentRow) {
    if (!window.confirm(`Remove photo for ${student.name}?`)) return;
    setBusyId(student._id);
    try {
      await api(`/api/admin/students/${student._id}/photo`, { method: "DELETE" });
      setData((previous) =>
        previous
          ? {
              ...previous,
              students: previous.students.map((item) =>
                item._id === student._id ? { ...item, photo: null } : item
              ),
            }
          : previous
      );
      toast.success("Photo removed");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmResetPassword() {
    if (!resetTarget) return;
    const student = resetTarget;
    setBusyId(student._id);
    try {
      const result = await api<ResetPasswordResponse>(
        `/api/admin/students/${student._id}/reset-password`,
        { method: "POST" }
      );
      setResetTarget(null);
      setResetResult(result);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Students</h1>
          <p className="mt-1 text-muted">
            Find students, check activity and manage access.
          </p>
        </div>
        {data && (
          <p className="text-sm text-muted">
            <strong className="text-ink tabular-nums">{data.total}</strong>{" "}
            {data.total === 1 ? "student" : "students"}
          </p>
        )}
      </div>

      {/* Search and status filters */}
      <div className="mt-6 space-y-3">
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search name, phone, email or ID"
            aria-label="Search students"
            className="input pl-11 pr-11"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-brand-50"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter students by status"
          className="flex gap-2"
        >
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => selectStatus(tab.value)}
              className={`btn min-h-10 flex-1 px-3 py-2 text-sm sm:flex-none sm:px-5 ${
                status === tab.value ? "btn-primary" : "btn-outline"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {error ? (
          <div className="card text-center">
            <p className="font-medium text-ink">
              We couldn&apos;t load the students
            </p>
            <p className="mt-1 text-sm text-muted">{error}</p>
            <button onClick={retry} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        ) : !data ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="card space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 animate-pulse rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
            </div>
          ))
        ) : data.students.length === 0 ? (
          <div className="card text-center text-muted">
            <Users size={28} className="mx-auto mb-2 text-slate-400" />
            {search || status !== "all"
              ? "No students match your search or filter."
              : "No students yet."}
          </div>
        ) : (
          data.students.map((student) => {
            const busy = busyId === student._id;

            return (
              <div key={student._id} className="card animate-fade-up space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar name={student.name} photo={student.photo} size="sm" className="h-12 w-12 text-lg" />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-semibold text-ink">
                        {student.name}
                      </h2>
                      {student.studentId && (
                        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-900">
                          {student.studentId}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <a
                        href={telHref(student.phone)}
                        className="text-brand-600 hover:underline"
                      >
                        {student.phone}
                      </a>
                      {student.guardianPhone && (
                        <span className="text-muted">
                          Guardian: {student.guardianPhone}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    title={student.blockedReason ?? undefined}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      student.isBlocked
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {student.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>

                {student.isBlocked && student.blockedReason && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                    Reason: {student.blockedReason}
                  </p>
                )}

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-xs sm:text-sm">
                  <div>
                    <dt className="text-muted">Last active</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      <LastActive student={student} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Joined</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {formatDateTime(student.createdAt)}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setResetTarget(student)}
                    className="btn btn-outline min-h-10 px-4 text-sm"
                  >
                    <Key size={16} className="shrink-0" />
                    Reset password
                  </button>
                  {student.photo && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemovePhoto(student)}
                      className="btn btn-outline min-h-10 px-4 text-sm"
                    >
                      {busy && <Spinner />}
                      Remove photo
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setAction({ student, blocked: !student.isBlocked })
                    }
                    className="btn btn-outline min-h-10 border-red-200 px-4 text-sm text-danger hover:border-danger hover:bg-red-50"
                  >
                    {busy && <Spinner />}
                    {student.isBlocked ? "Unblock" : "Block"}
                  </button>
                  {student.role !== "admin" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTarget(student)}
                      className="btn btn-outline min-h-10 border-red-200 px-4 text-sm text-danger hover:border-danger hover:bg-red-50"
                    >
                      <Trash2 size={16} className="shrink-0" />
                      Delete student
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {data && !error && data.total > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-muted">
          <p>
            Page <strong className="text-ink">{data.page}</strong> of{" "}
            <strong className="text-ink">{data.pages}</strong> &middot;{" "}
            {data.total} {data.total === 1 ? "student" : "students"}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="btn btn-outline min-h-10 px-3 py-2 text-sm"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.pages}
              className="btn btn-outline min-h-10 px-3 py-2 text-sm"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {action && (
        <ActionModal
          student={action.student}
          blocked={action.blocked}
          busy={busyId === action.student._id}
          onClose={() => {
            if (!busyId) setAction(null);
          }}
          onConfirm={handleConfirm}
        />
      )}

      {resetTarget && (
        <ResetPasswordConfirmModal
          student={resetTarget}
          busy={busyId === resetTarget._id}
          onClose={() => {
            if (!busyId) setResetTarget(null);
          }}
          onConfirm={handleConfirmResetPassword}
        />
      )}

      {resetResult && (
        <TemporaryPasswordModal
          result={resetResult}
          onClose={() => setResetResult(null)}
        />
      )}

      {deleteTarget && (
        <DeleteStudentModal
          student={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onBlockInstead={() => {
            const target = deleteTarget;
            setDeleteTarget(null);
            setAction({ student: target, blocked: true });
          }}
          onDeleted={() => {
            const removedId = deleteTarget._id;
            setDeleteTarget(null);
            setData((previous) =>
              previous
                ? {
                    ...previous,
                    students: previous.students.filter(
                      (item) => item._id !== removedId
                    ),
                    total: Math.max(0, previous.total - 1),
                  }
                : previous
            );
          }}
        />
      )}
    </div>
  );
}
