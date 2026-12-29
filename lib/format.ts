import { Exam } from "@/lib/types";

export function formatFee(fee: number): string {
  return fee > 0 ? `৳${fee.toLocaleString("en-US")}` : "Free";
}

// Always shows Bangladesh time, whatever the device's timezone is
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
}
// The label shown under an exam title: its course, or the name typed by the teacher
export function examCourseLabel(exam: Exam): string {
  return exam.course?.title || exam.courseName || "";
}

// Clock access lives outside components/hooks for the React Compiler
function nowMs(): number {
  return Date.now();
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function isNewNoticeAt(iso: string, now: number): boolean {
  if (!now) return false;
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return false;
  return now - then <= SEVEN_DAYS_MS;
}

// Friendly "last active" label, always relative to Bangladesh time for older dates
export function timeAgo(iso: string | null): string {
  if (!iso) return "Never";

  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "Never";

  const diffMin = Math.floor((nowMs() - then) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin} min ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffHours < 48) return "Yesterday";

  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}