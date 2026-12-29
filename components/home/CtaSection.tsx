import Link from "next/link";
import { MessageCircle } from "lucide-react";
import Reveal from "@/components/home/Reveal";
import type { SiteSettings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export default function CtaSection({ settings }: { settings: SiteSettings }) {
  const { cta } = settings;
  const whatsappHref = waLink(settings.contact.whatsapp);

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-brand-900 via-brand-800 to-brand-600 py-16 sm:py-20">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {cta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
            {cta.body}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/sign-up" className="btn btn-accent px-7">
              {cta.joinLabel}
            </Link>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border border-white/40 text-white hover:bg-white/10"
              >
                <MessageCircle size={18} />
                {cta.whatsappLabel}
              </a>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
