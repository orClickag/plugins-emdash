import { httpUrl } from "./urls.js";

export const socialProfileKeys = [
  "socialTwitter",
  "socialGitHub",
  "socialFacebook",
  "socialInstagram",
  "socialLinkedIn",
  "socialYouTube",
] as const;

export type SocialProfileKey = (typeof socialProfileKeys)[number];
export type SocialProfiles = Record<SocialProfileKey, string> & { otherSameAs: string };

const HANDLE_RE = /^[a-zA-Z0-9._-]+$/;
const PATH_HANDLE_RE = /^[a-zA-Z0-9._/@-]+$/;

function normalizeHandleUrl(network: SocialProfileKey, trimmed: string): string | null {
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) {
    return httpUrl(trimmed)?.href ?? null;
  }
  if (trimmed.includes(":") || /\s/.test(trimmed)) return null;
  const clean = trimmed.replace(/^\/+/, "");
  if (!clean) return null;

  switch (network) {
    case "socialTwitter": {
      const handle = clean.replace(/^@+/, "");
      return HANDLE_RE.test(handle) ? `https://x.com/${handle}` : null;
    }
    case "socialGitHub": {
      const handle = clean.replace(/^@+/, "");
      return HANDLE_RE.test(handle) ? `https://github.com/${handle}` : null;
    }
    case "socialFacebook": {
      const handle = clean.replace(/^@+/, "");
      return PATH_HANDLE_RE.test(handle) ? `https://www.facebook.com/${handle}` : null;
    }
    case "socialInstagram": {
      const handle = clean.replace(/^@+/, "");
      return HANDLE_RE.test(handle) ? `https://www.instagram.com/${handle}` : null;
    }
    case "socialLinkedIn": {
      const handle = clean.replace(/^@+/, "");
      if (!PATH_HANDLE_RE.test(handle)) return null;
      if (/^(?:in|company|school|showcase)\//i.test(handle)) {
        return `https://www.linkedin.com/${handle}`;
      }
      return `https://www.linkedin.com/in/${handle}`;
    }
    case "socialYouTube": {
      if (!PATH_HANDLE_RE.test(clean)) return null;
      if (clean.startsWith("@") || /^(?:channel|c|user)\//i.test(clean)) {
        return `https://www.youtube.com/${clean}`;
      }
      return `https://www.youtube.com/@${clean}`;
    }
  }
}

function classifyUrl(href: string): SocialProfileKey | null {
  try {
    const host = new URL(href).hostname.toLowerCase().replace(/^www\./, "");
    if (host === "x.com" || host === "twitter.com" || host === "mobile.twitter.com") return "socialTwitter";
    if (host === "github.com") return "socialGitHub";
    if (host === "facebook.com" || host === "fb.com" || host === "m.facebook.com") return "socialFacebook";
    if (host === "instagram.com") return "socialInstagram";
    if (host === "linkedin.com") return "socialLinkedIn";
    if (host === "youtube.com" || host === "youtu.be") return "socialYouTube";
    return null;
  } catch {
    return null;
  }
}

export function extractSocialProfiles(sameAs: string): SocialProfiles {
  const profiles: SocialProfiles = {
    socialTwitter: "",
    socialGitHub: "",
    socialFacebook: "",
    socialInstagram: "",
    socialLinkedIn: "",
    socialYouTube: "",
    otherSameAs: "",
  };
  const extras: string[] = [];
  for (const token of (sameAs || "").split(/\s+/).filter(Boolean)) {
    const parsed = httpUrl(token)?.href;
    if (!parsed) continue;
    const network = classifyUrl(parsed);
    if (network && !profiles[network]) {
      profiles[network] = parsed;
    } else {
      extras.push(parsed);
    }
  }
  profiles.otherSameAs = extras.join("\n");
  return profiles;
}

export function hasStructuredSocialKeys(values: Record<string, unknown>): boolean {
  return socialProfileKeys.some((key) => key in values) || "otherSameAs" in values;
}

export function mergeSocialProfiles(values: Record<string, unknown>, fallbackSameAs = ""): string | null {
  if (!hasStructuredSocialKeys(values)) {
    const raw = values.sameAs ?? fallbackSameAs;
    return typeof raw === "string" ? raw : null;
  }
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const key of socialProfileKeys) {
    const raw = values[key] ?? "";
    if (typeof raw !== "string" || raw.length > 500) return null;
    const normalized = normalizeHandleUrl(key, raw.trim());
    if (normalized === null) return null;
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      urls.push(normalized);
    }
  }
  const extraRaw = values.otherSameAs ?? values.sameAs ?? "";
  if (typeof extraRaw !== "string" || extraRaw.length > 4000) return null;
  for (const token of extraRaw.split(/\s+/).filter(Boolean)) {
    const parsed = httpUrl(token)?.href;
    if (!parsed) return null;
    if (!seen.has(parsed)) {
      seen.add(parsed);
      urls.push(parsed);
    }
  }
  return urls.join("\n");
}
