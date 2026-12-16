export const contactChannels = ["telephone", "email", "whatsapp"] as const;
export type ContactChannel = (typeof contactChannels)[number];

export interface ContactEntry {
  id: string;
  type: ContactChannel;
  value: string;
  label?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidContactChannel(value: unknown): value is ContactChannel {
  return typeof value === "string" && (contactChannels as readonly string[]).includes(value);
}

export function whatsappDigits(value: string): string {
  return value.replace(/\D+/g, "");
}

export function whatsappUrl(value: string): string | undefined {
  const digits = whatsappDigits(value);
  return digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : undefined;
}

export function normalizeContactEntry(raw: unknown): ContactEntry | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  if (!isValidContactChannel(record.type)) return null;
  const value = typeof record.value === "string" ? record.value.trim() : "";
  if (!value || value.length > 200) return null;
  if (record.type === "email" && !EMAIL_RE.test(value)) return null;
  if ((record.type === "telephone" || record.type === "whatsapp") && whatsappDigits(value).length < 6) {
    return null;
  }
  const label = typeof record.label === "string" ? record.label.trim().slice(0, 100) : "";
  const id = typeof record.id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(record.id)
    ? record.id
    : crypto.randomUUID();
  return {
    id,
    type: record.type,
    value,
    ...(label ? { label } : {}),
  };
}

export function normalizeContactsList(raw: unknown): ContactEntry[] | null {
  if (raw === undefined) return null;
  if (!Array.isArray(raw) || raw.length > 50) return null;
  const list: ContactEntry[] = [];
  const ids = new Set<string>();
  for (const item of raw) {
    const normalized = normalizeContactEntry(item);
    if (!normalized) return null;
    const id = ids.has(normalized.id) ? crypto.randomUUID() : normalized.id;
    ids.add(id);
    list.push({ ...normalized, id });
  }
  return list;
}

export function extractContacts(details: { email?: string; telephone?: string; contacts?: ContactEntry[] }): ContactEntry[] {
  if (Array.isArray(details.contacts) && details.contacts.length > 0) {
    return details.contacts;
  }
  const entries: ContactEntry[] = [];
  if (details.telephone?.trim()) {
    entries.push({ id: "legacy-telephone", type: "telephone", value: details.telephone.trim() });
  }
  if (details.email?.trim()) {
    entries.push({ id: "legacy-email", type: "email", value: details.email.trim() });
  }
  return entries;
}
