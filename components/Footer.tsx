"use client";

import Link from "next/link";
import { Clock, GraduationCap, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { text } from "@/lib/text";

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

const quickLinks = [
  { href: "/courses", label: text.nav.courses },
  { href: "/exams", label: text.nav.exams },
  { href: "/sign-in", label: text.nav.signIn },
  { href: "/sign-up", label: text.footer.createAccount },
];

type FooterProps = {
  settings?: SiteSettings;
};

function getCurrentYear(): number {
  return new Date().getFullYear();
}

export default function Footer({ settings: settingsProp }: FooterProps) {
  const settingsFromHook = useSiteSettings();
  const settings = settingsProp ?? settingsFromHook;
  const { contact, social, teacher } = settings;

  const hasContact =
    contact.phone || contact.whatsapp || contact.email || contact.address || contact.hours;

  const socials = [
    social.facebook && {
      href: social.facebook,
      label: "Facebook",
      icon: <FacebookIcon />,
    },
    social.youtube && {
      href: social.youtube,
      label: "YouTube",
      icon: <YoutubeIcon />,
    },
    contact.whatsapp && {
      href: `https://wa.me/${contact.whatsapp}`,
      label: "WhatsApp",
      icon: <MessageCircle size={20} />,
    },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  const contactTitle = teacher.name
    ? `${text.footer.contactTitle} — ${teacher.name}`
    : text.footer.contactTitle;

  return (
    <footer id="contact" className="scroll-mt-20 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-lg font-semibold text-white">
            <GraduationCap size={26} className="shrink-0 text-accent-400" />
            <span>{settings.siteName}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">{settings.tagline}</p>

          {socials.length > 0 && (
            <div className="mt-5 flex gap-3">
              {socials.map((socialItem) => (
                <a
                  key={socialItem.label}
                  href={socialItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={socialItem.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-accent-400 hover:text-brand-900"
                >
                  {socialItem.icon}
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            {text.footer.quickLinks}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-accent-400">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            {contactTitle}
          </h3>
          {hasContact ? (
            <ul className="mt-4 space-y-3 text-sm">
              {contact.phone && (
                <li className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a href={`tel:${contact.phone}`} className="transition hover:text-white">
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact.whatsapp && (
                <li className="flex items-start gap-3">
                  <MessageCircle size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a
                    href={`https://wa.me/${contact.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    {text.footer.whatsappMessage}
                  </a>
                </li>
              )}
              {contact.email && (
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="break-all transition hover:text-white"
                  >
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.address && (
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <span>{contact.address}</span>
                </li>
              )}
              {contact.hours && (
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <span>{contact.hours}</span>
                </li>
              )}
            </ul>
          ) : (
            <p className="mt-4 text-sm">{text.footer.contactSoon}</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-center text-xs">
          © {getCurrentYear()} {settings.siteName}. {text.footer.rights}
        </p>
      </div>
    </footer>
  );
}
