import { Exam } from "@/lib/types";
import { commonText, timePeriodText } from "@/lib/text";

export function formatFee(fee: number): string {
  return fee > 0 ? `৳${fee.toLocaleString("en-US")}` : commonText.free;
}

// Always shows Bangladesh time, whatever the device's timezone is
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
}

const BN_DATE_FORMAT = new Intl.DateTimeFormat("bn-BD-u-nu-latn", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const BN_TIME_FORMAT = new Intl.DateTimeFormat("bn-BD-u-nu-latn", {
  timeZone: "Asia/Dhaka",
  hourCycle: "h23",
  hour: "numeric",
  minute: "2-digit",
});

function dayPeriod(hour: number): string {
  if (hour >= 4 && hour <= 11) return timePeriodText.morning;
  if (hour >= 12 && hour <= 14) return timePeriodText.noon;
  if (hour >= 15 && hour <= 17) return timePeriodText.afternoon;
  if (hour >= 18 && hour <= 19) return timePeriodText.evening;
  return timePeriodText.night;
}

export function formatDateTimeBn(value: string): string {
  const date = new Date(value);
  const datePart = BN_DATE_FORMAT.format(date);
  const parts = BN_TIME_FORMAT.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = String(Number(parts.find((p) => p.type === "minute")?.value ?? 0)).padStart(2, "0");
  const hour12 = hour % 12 || 12;
  return `${datePart}, ${dayPeriod(hour)} ${hour12}:${minute}`;
}

export function formatDateBn(value: string): string {
  return new Date(value).toLocaleDateString("bn-BD-u-nu-latn", {
    day: "numeric",
    month: "short",
    year: "numeric",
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
  if (!iso) return commonText.never;

  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return commonText.never;

  const diffMin = Math.floor((nowMs() - then) / 60000);
  if (diffMin < 1) return commonText.justNow;
  if (diffMin < 60) return commonText.minAgo(diffMin);

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return commonText.hoursAgo(diffHours);
  if (diffHours < 48) return commonText.yesterday;

  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}