import { describe, expect, it } from "vitest";
import { extractSocialProfiles, mergeSocialProfiles } from "../core/social.js";

describe("structured social profiles", () => {
  it("normalizes usernames, handles, and full URLs into deduplicated sameAs URLs", () => {
    const merged = mergeSocialProfiles({
      socialTwitter: "@casadaoma",
      socialGitHub: "casadaoma",
      socialFacebook: "casadaoma.oficial",
      socialInstagram: "@casa.oma",
      socialLinkedIn: "company/casa-da-oma",
      socialYouTube: "@CasaDaOma",
      otherSameAs: "https://www.tiktok.com/@casadaoma\nhttps://www.instagram.com/casa.oma",
    });
    expect(merged).toBe([
      "https://x.com/casadaoma",
      "https://github.com/casadaoma",
      "https://www.facebook.com/casadaoma.oficial",
      "https://www.instagram.com/casa.oma",
      "https://www.linkedin.com/company/casa-da-oma",
      "https://www.youtube.com/@CasaDaOma",
      "https://www.tiktok.com/@casadaoma",
    ].join("\n"));
  });

  it("extracts existing sameAs URLs into individual network fields and extras", () => {
    const extracted = extractSocialProfiles(
      "https://twitter.com/oma https://instagram.com/oma https://www.linkedin.com/company/oma https://threads.net/@oma",
    );
    expect(extracted).toEqual({
      socialTwitter: "https://twitter.com/oma",
      socialGitHub: "",
      socialFacebook: "",
      socialInstagram: "https://instagram.com/oma",
      socialLinkedIn: "https://www.linkedin.com/company/oma",
      socialYouTube: "",
      otherSameAs: "https://threads.net/@oma",
    });
  });

  it("rejects unsafe URLs and invalid handles", () => {
    expect(mergeSocialProfiles({ socialTwitter: "javascript:alert(1)" })).toBeNull();
    expect(mergeSocialProfiles({ socialInstagram: "invalid user name" })).toBeNull();
    expect(mergeSocialProfiles({ otherSameAs: "ftp://example.com/a" })).toBeNull();
  });
});
