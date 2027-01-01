export function waLink(value: string, text?: string): string {
  const raw = value.trim();
  if (!raw) return "";
  let base = "";
  if (/^https?:\/\//i.test(raw)) {
    base = raw;
  } else {
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) return "";
    const normalized = digits.startsWith("0") ? `88${digits}` : digits;
    base = `https://wa.me/${normalized}`;
  }
  if (!text) return base;
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}text=${encodeURIComponent(text)}`;
}
