const BLOCKED_URL_CHARS = /[\s\u0000-\u001F\u007F\\]/;

function protocolOf(value: string): string | null {
  try {
    return new URL(value).protocol.toLowerCase();
  } catch {
    return null;
  }
}

// Safe URL for <a href> / router links: http(s), mailto, tel, single-slash paths, or #hash.
export function safeHref(url: string | null | undefined, fallback = "#"): string {
  if (typeof url !== "string") return fallback;
  const raw = url.trim();
  if (!raw || BLOCKED_URL_CHARS.test(raw)) return fallback;

  if (raw.startsWith("#")) return raw;
  if (raw.startsWith("/")) {
    return raw.startsWith("//") ? fallback : raw;
  }

  const protocol = protocolOf(raw);
  if (
    protocol === "https:" ||
    protocol === "http:" ||
    protocol === "mailto:" ||
    protocol === "tel:"
  ) {
    return raw;
  }
  return fallback;
}

// Safe URL for <img src>: http(s) or single-slash relative path only; "" when unsafe.
export function safeImgSrc(url: string | null | undefined): string {
  if (typeof url !== "string") return "";
  const raw = url.trim();
  if (!raw || BLOCKED_URL_CHARS.test(raw)) return "";

  if (raw.startsWith("/")) {
    return raw.startsWith("//") ? "" : raw;
  }

  const protocol = protocolOf(raw);
  if (protocol === "https:" || protocol === "http:") {
    return raw;
  }
  return "";
}

// Safe tel: href: digits with an optional leading "+" only; "#" when fewer than 6 digits.
export function telHref(phone: string | null | undefined): string {
  if (typeof phone !== "string") return "#";
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 6) return "#";
  return `tel:${hasPlus ? "+" : ""}${digits}`;
}
