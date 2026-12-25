export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isUrl = (v?: string): v is string => !!v && /^https?:\/\//.test(v);
export const isPhone = (v?: string): v is string => !!v && !v.includes("[") && v.replace(/\D/g, "").length >= 7;
export const phoneHref = (v: string) => `tel:${v.replace(/[^\d+]/g, "")}`;
export const instagramHref = (v?: string): string | undefined => {
  if (!v || v.includes("[")) return undefined;
  const trimmed = v.trim();
  if (/^https?:\/\//.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "");
  return /^[a-zA-Z0-9._]+$/.test(handle) ? `https://instagram.com/${handle}` : undefined;
};
export const instagramLabel = (v: string) => {
  if (v.includes("[")) return v;
  const trimmed = v.trim();
  if (/^https?:\/\//.test(trimmed)) {
    const match = trimmed.match(/instagram\.com\/([^/?#]+)/i);
    return match ? `@${match[1]}` : trimmed;
  }
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
};

