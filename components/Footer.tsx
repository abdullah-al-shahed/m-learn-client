"use client";

import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import SiteLogo from "@/components/SiteLogo";
import { safeHref } from "@/lib/safeUrl";
import type { SiteSettings } from "@/lib/types";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { waLink } from "@/lib/whatsapp";
import { commonText, text } from "@/lib/text";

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

type FooterProps = {
  settings?: SiteSettings;
};

function getCurrentYear(): number {
  return new Date().getFullYear();
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export default function Footer({ settings: settingsProp }: FooterProps) {
  const settingsFromHook = useSiteSettings();
  const settings = settingsProp ?? settingsFromHook;
  const { contact, social, teacher } = settings;

  const whatsappHref = waLink(contact.whatsapp);

  const hasContact = Boolean(
    contact.phone.trim() ||
      whatsappHref ||
      contact.email.trim() ||
      contact.address.trim() ||
      contact.hours.trim(),
  );

  const socials = [
    social.facebook.trim() && {
      href: safeHref(social.facebook),
      label: commonText.facebook,
      icon: <FacebookIcon />,
    },
    social.youtube.trim() && {
      href: safeHref(social.youtube),
      label: commonText.youtube,
      icon: <YoutubeIcon />,
    },
    whatsappHref && {
      href: whatsappHref,
      label: commonText.whatsapp,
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
          <Link href="/" className="inline-flex text-lg font-semibold text-white" aria-label={settings.siteName}>
            <SiteLogo
              name={settings.siteName}
              logoUrl={settings.logoUrl}
              iconClassName="shrink-0 text-accent-400"
              imageClassName="h-10 w-auto"
              textClassName="truncate"
            />
          </Link>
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
            {settings.footerLinks.map((link, index) => {
              const href = safeHref(link.href);
              return (
                <li key={`${link.href}-${link.label}-${index}`}>
                  {isExternalHref(href) ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-accent-400"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link href={href} className="transition hover:text-accent-400">
                      {link.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            {contactTitle}
          </h3>
          {hasContact ? (
            <ul className="mt-4 space-y-3 text-sm">
              {contact.phone.trim() && (
                <li className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a href={safeHref(`tel:${contact.phone.replace(/\s+/g, "")}`)} className="transition hover:text-white">
                    {contact.phone}
                  </a>
                </li>
              )}
              {whatsappHref && (
                <li className="flex items-start gap-3">
                  <MessageCircle size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    {text.footer.whatsappMessage}
                  </a>
                </li>
              )}
              {contact.email.trim() && (
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <a
                    href={safeHref(`mailto:${contact.email.trim()}`)}
                    className="break-all transition hover:text-white"
                  >
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.address.trim() && (
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-accent-400" />
                  <span>{contact.address}</span>
                </li>
              )}
              {contact.hours.trim() && (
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
