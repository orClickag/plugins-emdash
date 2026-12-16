import { describe, expect, it } from "vitest";
import { extractContacts, normalizeContactsList, whatsappUrl } from "../core/contacts.js";
import { defaults, normalizeSettings } from "../core/settings.js";
import { organizationNode } from "../metadata/metadata.js";

describe("contacts list (telephone, email, whatsapp)", () => {
  it("validates telephones, emails, and whatsapp numbers and builds wa.me URLs", () => {
    const list = normalizeContactsList([
      { id: "c1", type: "telephone", value: "+55 41 3333-0000", label: "Recepção" },
      { id: "c2", type: "email", value: "contato@casadaoma.com.br", label: "Comercial" },
      { id: "c3", type: "whatsapp", value: "+55 (41) 99999-1234", label: "Atendimento" },
    ]);
    expect(list).toHaveLength(3);
    expect(whatsappUrl("+55 (41) 99999-1234")).toBe("https://wa.me/5541999991234");
    expect(normalizeContactsList([{ id: "bad", type: "email", value: "not-an-email" }])).toBeNull();
    expect(normalizeContactsList([{ id: "bad2", type: "whatsapp", value: "123" }])).toBeNull();
  });

  it("extracts legacy email/telephone when contacts is empty and emits multi-contactPoint JSON-LD", () => {
    expect(extractContacts({ email: "a@b.com", telephone: "+55 41 3000-0000" })).toEqual([
      { id: "legacy-telephone", type: "telephone", value: "+55 41 3000-0000" },
      { id: "legacy-email", type: "email", value: "a@b.com" },
    ]);

    const normalized = normalizeSettings({
      ...defaults,
      name: "Casa da Oma",
      contacts: [
        { id: "c1", type: "telephone", value: "+55 41 3333-0000", label: "Fixo" },
        { id: "c2", type: "email", value: "oi@casadaoma.com", label: "SAC" },
        { id: "c3", type: "whatsapp", value: "+55 41 99999-0000" },
      ],
    });
    expect(normalized?.email).toBe("oi@casadaoma.com");
    expect(normalized?.telephone).toBe("+55 41 3333-0000");

    const node = organizationNode(normalized!, "https://site.example/");
    expect(node).toMatchObject({
      email: "oi@casadaoma.com",
      telephone: "+55 41 3333-0000",
      contactPoint: [
        { "@type": "ContactPoint", telephone: "+55 41 3333-0000", contactType: "Fixo" },
        { "@type": "ContactPoint", email: "oi@casadaoma.com", contactType: "SAC" },
        { "@type": "ContactPoint", telephone: "+55 41 99999-0000", contactType: "WhatsApp", url: "https://wa.me/5541999990000" },
      ],
    });
  });
});
