import Link from "next/link";
import { Clock, GraduationCap, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE } from "@/lib/site";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/exams", label: "Exams" },
  { href: "/sign-in", label: "Sign in" },
  { href: "/sign-up", label: "Create an account" },
];

export default function Footer() {
  const hasContact = SITE.phone || SITE.whatsapp || SITE.email || SITE.address || SITE.hours;
  const socials = [
    SITE.facebook && { href: SITE.facebook, label: "Facebook", icon: <FacebookIcon /> },
    SITE.youtube && { href: SITE.youtube, label: "YouTube", icon: <YoutubeIcon /> },
    SITE.whatsapp && {
      href: `https://wa.me/${SITE.whatsapp}`,
      label: "WhatsApp",
      icon: <MessageCircle size={20} />,
    },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 text-lg font-semibold text-white">
            <GraduationCap size={26} className="text-accent-400" />
            {SITE.name}
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">{SITE.tagline}</p>

          {socials.length > 0 && (
            <div className="mt-5 flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-accent-400 hover:text-brand-900"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">Quick links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-accent-400">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            Contact {SITE.teacher}
          </h3>
          {hasContact ? (
            <ul className="mt-4 space-y-3 text-sm">
              {SITE.phone && (
                <li className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a href={`tel:${SITE.phone}`} className="transition hover:text-white">
                    {SITE.phone}
                  </a>
                </li>
              )}
              {SITE.whatsapp && (
                <li className="flex items-start gap-3">
                  <MessageCircle size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a
                    href={`https://wa.me/${SITE.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    Message on WhatsApp
                  </a>
                </li>
              )}
              {SITE.email && (
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a href={`mailto:${SITE.email}`} className="break-all transition hover:text-white">
                    {SITE.email}
                  </a>
                </li>
              )}
              {SITE.address && (
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <span>{SITE.address}</span>
                </li>
              )}
              {SITE.hours && (
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <span>{SITE.hours}</span>
                </li>
              )}
            </ul>
          ) : (
            <p className="mt-4 text-sm">Contact details coming soon.</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-center text-xs">
          © {SITE.year} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}