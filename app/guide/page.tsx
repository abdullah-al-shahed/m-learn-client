"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, HelpCircle, MessageCircle } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Spinner from "@/components/Spinner";
import { useAuth } from "@/components/AuthProvider";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { guideSections, studentText } from "@/lib/text";

function waLink(number: string): string {
  const digits = number.replace(/[^\d]/g, "");
  if (!digits) return "#";
  const normalized = digits.startsWith("0") ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

export default function GuidePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const settings = useSiteSettings();

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in?next=%2Fguide");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const whatsapp = settings.contact.whatsapp || settings.contact.phone;

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-6 sm:px-5 sm:py-8">
        <div className="rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-6 text-white sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <HelpCircle size={24} />
            </span>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">{studentText.guide.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                {studentText.guide.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card">
              <p className="text-sm font-bold text-ink">{studentText.guide.toc}</p>
              <nav className="mt-3 flex flex-col gap-1" aria-label={studentText.guide.toc}>
                {guideSections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-brand-50 hover:text-brand-900"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-800">
                      {index + 1}
                    </span>
                    <span>{section.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="space-y-5">
            {guideSections.map((section, sectionIndex) => (
              <section key={section.id} id={section.id} className="card scroll-mt-24">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-800">
                    <BookOpen size={20} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-brand-700">
                      {sectionIndex + 1} / {guideSections.length}
                    </p>
                    <h2 className="text-xl font-bold text-ink">{section.title}</h2>
                  </div>
                </div>

                <ol className="mt-5 space-y-4">
                  {section.steps.map((step, stepIndex) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-400 text-sm font-bold text-ink">
                        {stepIndex + 1}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="font-semibold text-ink">{step.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                {section.tips.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-amber-50 px-4 py-4">
                    <p className="text-sm font-bold text-amber-900">{studentText.guide.tips}</p>
                    <ul className="mt-2 space-y-2">
                      {section.tips.map((tip) => (
                        <li key={tip} className="flex gap-2 text-sm leading-relaxed text-amber-900/90">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}

            <section className="card bg-brand-50/60">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <MessageCircle size={22} />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink">{studentText.guide.helpTitle}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{studentText.guide.helpBody}</p>
                  {whatsapp ? (
                    <a
                      href={waLink(whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary mt-4"
                    >
                      <MessageCircle size={18} />
                      {studentText.guide.helpButton}
                    </a>
                  ) : (
                    <Link href="/#contact" className="btn btn-primary mt-4">
                      {studentText.guide.helpButton}
                    </Link>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
