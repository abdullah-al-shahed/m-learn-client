import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600">
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent-400/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-100/20 blur-3xl" />

      <div className="relative mx-auto w-full max-w-5xl animate-fade-up px-5 py-16">
        <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
          Online classes &amp; exams
        </span>

        <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-6xl">
          Learn smarter with
          <span className="block text-accent-400">
            Mamun&apos;s Learning Academy
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-lg text-blue-100">
          Watch video classes, take exams on your phone and see your results
          instantly. All in one place.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/sign-up" className="btn btn-accent">
            Get started
          </Link>
          <Link
            href="/sign-in"
            className="btn border border-white/40 text-white hover:bg-white/10"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}