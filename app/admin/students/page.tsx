"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Users, X } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, timeAgo } from "@/lib/format";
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
          <span className="font-semibold text-success">Online now</span>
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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-action-title"
        className="card animate-fade-up w-full max-w-md space-y-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="student-action-title"
            className="text-lg font-semibold text-ink"
          >
            {blocked ? "Block student" : "Unblock student"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-muted transition hover:bg-brand-50"
          >
            <X size={20} />
          </button>
        </div>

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
      </div>
    </div>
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
            const initial =
              student.name.trim().charAt(0).toUpperCase() || "?";
            const busy = busyId === student._id;

            return (
              <div key={student._id} className="card animate-fade-up space-y-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold ${
                      student.isBlocked
                        ? "bg-red-50 text-danger"
                        : "bg-brand-50 text-brand-900"
                    }`}
                    aria-hidden="true"
                  >
                    {initial}
                  </div>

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
                        href={`tel:${student.phone}`}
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
                        ? "bg-red-100 text-danger"
                        : "bg-green-100 text-success"
                    }`}
                  >
                    {student.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>

                {student.isBlocked && student.blockedReason && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">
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

                <div className="flex justify-end">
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
    </div>
  );
}
