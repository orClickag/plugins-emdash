export function httpUrl(value: string | null | undefined, base?: string) {
  if (!value || /[\u0000-\u0020\\]/u.test(value)) return undefined;
  try {
    const url = new URL(value, base);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url;
  } catch {
    return undefined;
  }
}
