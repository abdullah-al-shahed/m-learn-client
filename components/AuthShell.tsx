import Link from "next/link";
import { GraduationCap } from "lucide-react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
};

export default function AuthShell({
  title,
  subtitle,
  footer,
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel: only on large screens */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-accent-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-brand-100/20 blur-3xl" />

        <Link
          href="/"
          className="relative flex items-center gap-2 font-display text-xl font-semibold"
        >
          <GraduationCap size={28} className="text-accent-400" />
          Mamun&apos;s Learning Academy
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">
            Learn at your own pace.
            <span className="block text-accent-400">Prove it in the exam.</span>
          </h2>
          <p className="mt-4 max-w-md text-blue-100">
            Watch classes, take exams on your phone and see your results
            instantly.
          </p>
        </div>

        <p className="relative text-sm text-blue-200">
          Mamun&apos;s Learning Academy
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md animate-fade-up">
          <Link
            href="/"
            className="mb-8 flex items-center gap-2 font-display font-semibold text-brand-900 lg:hidden"
          >
            <GraduationCap size={24} />
            Mamun&apos;s Learning Academy
          </Link>

          <h1 className="text-3xl font-bold text-ink">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}