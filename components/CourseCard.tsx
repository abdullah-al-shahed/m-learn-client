import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cldThumb } from "@/lib/cloudinary";
import { safeImgSrc } from "@/lib/safeUrl";
import type { Course } from "@/lib/types";
import { text } from "@/lib/text";

export default function CourseCard({ course }: { course: Course }) {
  const price =
    course.fee > 0
      ? `\u09F3${course.fee.toLocaleString("en-US")}`
      : text.courseCard.free;
  const cover = safeImgSrc(course.coverUrl);

  return (
    <Link
      href={`/courses/${course._id}`}
      className="group card flex min-w-0 w-full flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-linear-to-br from-brand-900 to-brand-600">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-configured Cloudinary URL
          <img
            src={cldThumb(cover, 640)}
            alt={course.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BookOpen size={40} className="text-white/80" />
          </div>
        )}
        {course.level && (
          <span className="absolute left-3 top-3 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {course.level}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          {course.subject}
        </p>
        <h3 className="mt-1 text-lg font-semibold text-ink">{course.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">
          {course.description || text.courseCard.fallbackDescription}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-brand-900">{price}</span>
          <span className="text-sm font-semibold text-brand-600 transition group-hover:translate-x-1">
            {text.courseCard.details}
          </span>
        </div>
      </div>
    </Link>
  );
}

// A grey placeholder shown while courses are loading
export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden p-0">
      <div className="aspect-video w-full animate-pulse bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}
