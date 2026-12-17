import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { BlockRenderer, type Block, type BlockInteraction, type LinkTarget } from "@emdash-cms/blocks";
import { messages, type Language } from "../core/i18n.js";
import type { Branch, OrganizationDetails, Settings } from "../core/settings.js";
import { extractContacts, type ContactChannel, type ContactEntry } from "../core/contacts.js";
import { extractSocialProfiles, socialProfileKeys, type SocialProfileKey } from "../core/social.js";

type Messages = (typeof messages)[Language];

interface ReadSettingsPayload {
  ok: boolean;
  locale: Language;
  canConfigure: boolean;
  settings: Settings;
  options: {
    globalOrganizationTypes: string[];
    branchOrganizationTypes: string[];
  };
}

interface SaveSettingsPayload {
  ok: boolean;
  message?: string;
  error?: string;
  settings?: Settings;
}

function detectAdminBasePath(): string {
  if (typeof window === "undefined") return "";
  const idx = window.location.pathname.indexOf("/_emdash/admin");
  return idx > 0 ? window.location.pathname.slice(0, idx) : "";
}

function detectLocale(): Language {
  if (typeof document === "undefined") return "pt-BR";
  const lang = document.documentElement.lang || navigator.language || "pt-BR";
  return lang.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-EmDash-Request": "1",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const parsed = (await res.json()) as { data?: T } | T;
  if (parsed && typeof parsed === "object" && "data" in parsed && parsed.data !== undefined) {
    return parsed.data;
  }
  return parsed as T;
}

function resolvePluginLinkTarget(target: LinkTarget): string {
  const base = detectAdminBasePath();
  if (target.kind === "plugin-page") {
    const path = target.path.startsWith("/") ? target.path : `/${target.path}`;
    return `${base}/_emdash/admin/plugins/seo-orclick${path}`;
  }
  if (target.kind === "content") {
    const url = `${base}/_emdash/admin/content/${encodeURIComponent(target.collection)}/${encodeURIComponent(target.id)}`;
    return target.locale ? `${url}?locale=${encodeURIComponent(target.locale)}` : url;
  }
  if (target.kind === "plugin-settings") {
    return `${base}/_emdash/admin/plugins-manager/seo-orclick/settings`;
  }
  if (target.kind === "external") return target.url;
  return `${base}/_emdash/admin`;
}

const cardStyle: CSSProperties = {
  background: "var(--color-kumo-base)",
  border: "1px solid var(--color-kumo-line)",
  borderRadius: "12px",
  padding: "20px",
};

const inputStyle: CSSProperties = {
  width: "100%",
  background: "var(--color-kumo-control, var(--color-kumo-elevated))",
  border: "1px solid var(--color-kumo-line)",
  borderRadius: "8px",
  padding: "8px 12px",
  fontSize: "14px",
  color: "var(--text-color-kumo-default, inherit)",
  outline: "none",
};

const grid2Style: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "16px",
};

const grid3Style: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "16px",
};

const primaryBtnStyle: CSSProperties = {
  background: "var(--color-kumo-brand)",
  color: "#ffffff",
  border: "none",
  borderRadius: "8px",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  cursor: "pointer",
};

const secondaryBtnStyle: CSSProperties = {
  background: "var(--color-kumo-control, var(--color-kumo-elevated))",
  color: "var(--text-color-kumo-default, inherit)",
  border: "1px solid var(--color-kumo-line)",
  borderRadius: "8px",
  padding: "8px 14px",
  fontSize: "14px",
  fontWeight: 500,
  cursor: "pointer",
};

const dangerBtnStyle: CSSProperties = {
  background: "var(--color-kumo-danger-tint, rgba(220, 38, 38, 0.14))",
  color: "var(--color-kumo-danger, #ef4444)",
  border: "1px solid var(--color-kumo-danger, rgba(220, 38, 38, 0.35))",
  borderRadius: "8px",
  padding: "8px 14px",
  fontSize: "14px",
  fontWeight: 500,
  cursor: "pointer",
};

function Field({
  label,
  hint,
  fullWidth,
  children,
}: {
  label: string;
  hint?: string;
  fullWidth?: boolean;
  children: ReactNode;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "6px", ...(fullWidth ? { gridColumn: "1 / -1" } : {}) }}>
      <span style={{ fontSize: "13px", fontWeight: 500 }}>{label}</span>
      {children}
      {hint ? <span style={{ fontSize: "12px", color: "var(--text-color-kumo-subtle, #888)" }}>{hint}</span> : null}
    </label>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px" }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: "16px", height: "16px", accentColor: "var(--color-kumo-brand)" }}
      />
      <span>{label}</span>
    </label>
  );
}

function SocialGridFields({
  values,
  onChange,
  t,
}: {
  values: Record<SocialProfileKey | "otherSameAs", string>;
  onChange: (key: SocialProfileKey | "otherSameAs", value: string) => void;
  t: Messages;
}) {
  const items: Array<{ key: SocialProfileKey; label: string; hint: string }> = [
    { key: "socialTwitter", label: t.socialTwitter, hint: t.socialTwitterHint },
    { key: "socialGitHub", label: t.socialGitHub, hint: t.socialGitHubHint },
    { key: "socialFacebook", label: t.socialFacebook, hint: t.socialFacebookHint },
    { key: "socialInstagram", label: t.socialInstagram, hint: t.socialInstagramHint },
    { key: "socialLinkedIn", label: t.socialLinkedIn, hint: t.socialLinkedInHint },
    { key: "socialYouTube", label: t.socialYouTube, hint: t.socialYouTubeHint },
  ];
  return (
    <div style={grid2Style}>
      {items.map((item) => (
        <Field key={item.key} label={item.label} hint={item.hint}>
          <input
            type="text"
            dir="ltr"
            style={inputStyle}
            value={values[item.key]}
            onChange={(e) => onChange(item.key, e.target.value)}
          />
        </Field>
      ))}
      <Field label={t.otherSameAs} hint={t.otherSameAsHint} fullWidth>
        <textarea
          rows={2}
          dir="ltr"
          style={{ ...inputStyle, resize: "vertical" }}
          value={values.otherSameAs}
          onChange={(e) => onChange("otherSameAs", e.target.value)}
        />
      </Field>
    </div>
  );
}


function newContactId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `contact_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function ContactsListEditor({
  contacts,
  onChange,
  t,
}: {
  contacts: ContactEntry[];
  onChange: (next: ContactEntry[]) => void;
  t: Messages;
}) {
  const addContact = (type: ContactChannel = "telephone") => {
    onChange([...contacts, { id: newContactId(), type, value: "", label: "" }]);
  };
  const updateRow = (index: number, patch: Partial<ContactEntry>) => {
    onChange(contacts.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  };
  const removeRow = (index: number) => {
    onChange(contacts.filter((_, idx) => idx !== index));
  };

  return (
    <div style={{ borderTop: "1px solid var(--color-kumo-line)", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div>
          <h3 style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>{t.contactsTitle}</h3>
          <p style={{ fontSize: "12px", color: "var(--text-color-kumo-subtle, #888)", margin: "2px 0 0" }}>{t.contactsIntro}</p>
        </div>
        <button type="button" style={secondaryBtnStyle} onClick={() => addContact("telephone")}>
          {t.contactAdd}
        </button>
      </div>

      {contacts.length === 0 ? (
        <div style={{ fontSize: "13px", color: "var(--text-color-kumo-subtle, #888)", border: "1px dashed var(--color-kumo-line)", borderRadius: "8px", padding: "12px" }}>
          {t.contactsEmpty}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {contacts.map((contact, index) => (
            <div
              key={contact.id}
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(140px, 160px) minmax(200px, 1fr) minmax(160px, 220px) auto",
                gap: "10px",
                alignItems: "end",
                border: "1px solid var(--color-kumo-line)",
                borderRadius: "10px",
                padding: "12px",
              }}
            >
              <Field label={t.contactType}>
                <select
                  style={inputStyle}
                  value={contact.type}
                  onChange={(e) => updateRow(index, { type: e.target.value as ContactChannel })}
                >
                  <option value="telephone">{t.contactTypeTelephone}</option>
                  <option value="email">{t.contactTypeEmail}</option>
                  <option value="whatsapp">{t.contactTypeWhatsapp}</option>
                </select>
              </Field>
              <Field label={t.contactValue}>
                <input
                  type={contact.type === "email" ? "email" : "text"}
                  dir="ltr"
                  style={inputStyle}
                  value={contact.value}
                  placeholder={
                    contact.type === "email"
                      ? "contato@empresa.com"
                      : contact.type === "whatsapp"
                        ? "+55 41 99999-0000"
                        : "+55 41 3333-0000"
                  }
                  onChange={(e) => updateRow(index, { value: e.target.value })}
                />
              </Field>
              <Field label={t.contactLabel}>
                <input
                  type="text"
                  style={inputStyle}
                  value={contact.label ?? ""}
                  placeholder={t.contactLabelHint}
                  onChange={(e) => updateRow(index, { label: e.target.value })}
                />
              </Field>
              <div>
                <button type="button" style={dangerBtnStyle} onClick={() => removeRow(index)}>
                  {t.contactRemove}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
type OrgFormState = Record<Exclude<keyof OrganizationDetails, "sameAs" | "contacts">, string> &
  Record<SocialProfileKey | "otherSameAs", string> & {
    contacts: ContactEntry[];
  };

function toOrgFormState(org: Partial<OrganizationDetails>, defaultType: string): OrgFormState {
  const social = extractSocialProfiles(org.sameAs ?? "");
  const contacts = extractContacts(org);
  return {
    organizationType: org.organizationType || defaultType,
    name: org.name ?? "",
    url: org.url ?? "",
    logo: org.logo ?? "",
    email: org.email ?? "",
    telephone: org.telephone ?? "",
    streetAddress: org.streetAddress ?? "",
    addressLocality: org.addressLocality ?? "",
    addressRegion: org.addressRegion ?? "",
    postalCode: org.postalCode ?? "",
    addressCountry: org.addressCountry ?? "",
    contacts,
    ...social,
  };
}

function OrganizationFieldsGrid({
  state,
  onChange,
  orgTypes,
  isBranch,
  t,
}: {
  state: OrgFormState;
  onChange: <K extends keyof OrgFormState>(key: K, value: OrgFormState[K]) => void;
  orgTypes: string[];
  isBranch?: boolean;
  t: Messages;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={grid3Style}>
        <Field label={isBranch ? t.branchName : t.name}>
          <input type="text" style={inputStyle} value={state.name} onChange={(e) => onChange("name", e.target.value)} />
        </Field>
        <Field label={t.organizationType}>
          <select style={inputStyle} value={state.organizationType} onChange={(e) => onChange("organizationType", e.target.value)}>
            {orgTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label={t.url}>
          <input type="url" dir="ltr" style={inputStyle} value={state.url} onChange={(e) => onChange("url", e.target.value)} />
        </Field>
        <Field label={t.logo}>
          <input type="url" dir="ltr" style={inputStyle} value={state.logo} onChange={(e) => onChange("logo", e.target.value)} />
        </Field>
      </div>
      <ContactsListEditor
        contacts={state.contacts}
        onChange={(next) => onChange("contacts", next)}
        t={t}
      />
      <div style={grid3Style}>
        <Field label={t.streetAddress}>
          <input type="text" style={inputStyle} value={state.streetAddress} onChange={(e) => onChange("streetAddress", e.target.value)} />
        </Field>
        <Field label={t.addressLocality}>
          <input type="text" style={inputStyle} value={state.addressLocality} onChange={(e) => onChange("addressLocality", e.target.value)} />
        </Field>
        <Field label={t.addressRegion}>
          <input type="text" style={inputStyle} value={state.addressRegion} onChange={(e) => onChange("addressRegion", e.target.value)} />
        </Field>
        <Field label={t.postalCode}>
          <input type="text" dir="ltr" style={inputStyle} value={state.postalCode} onChange={(e) => onChange("postalCode", e.target.value)} />
        </Field>
        <Field label={t.addressCountry}>
          <input type="text" style={inputStyle} value={state.addressCountry} onChange={(e) => onChange("addressCountry", e.target.value)} />
        </Field>
      </div>
      <div style={{ borderTop: "1px solid var(--color-kumo-line)", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>{t.socialProfilesTitle}</h3>
        <SocialGridFields values={state} onChange={(key, value) => onChange(key, value)} t={t} />
      </div>
    </div>
  );
}

function BlockTabView({ pageAction }: { pageAction: "nav_audit" | "nav_guide" }) {
  const base = detectAdminBasePath();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sendInteraction = useCallback(async (interaction: BlockInteraction | { type: "block_action"; action_id: string }) => {
    try {
      setError(null);
      const payload = await postJson<{ blocks?: Block[] }>(`${base}/_emdash/api/plugins/seo-orclick/admin`, {
        ...interaction,
        page: "/dashboard",
      });
      const tabs = payload.blocks?.[0];
      if (tabs && tabs.type === "tab") {
        const panelIdx = pageAction === "nav_audit" ? 0 : 3;
        setBlocks(tabs.panels[panelIdx]?.blocks ?? []);
      } else if (Array.isArray(payload.blocks)) {
        setBlocks(payload.blocks);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar painel");
    } finally {
      setLoading(false);
    }
  }, [base, pageAction]);

  useEffect(() => {
    setLoading(true);
    void sendInteraction({ type: "block_action", action_id: pageAction });
  }, [pageAction, sendInteraction]);

  if (loading) {
    return <div style={{ ...cardStyle, fontSize: "14px", color: "var(--text-color-kumo-subtle, #888)" }}>Carregando...</div>;
  }
  if (error) {
    return <div style={{ ...cardStyle, color: "var(--color-kumo-danger, #ef4444)" }}>{error}</div>;
  }
  return <BlockRenderer blocks={blocks} onAction={(interaction) => void sendInteraction(interaction)} resolveLinkTarget={resolvePluginLinkTarget} />;
}

function StructuredAndSocialView({
  settings,
  options,
  t,
  onSaveAction,
  saving,
}: {
  settings: Settings;
  options: ReadSettingsPayload["options"];
  t: Messages;
  onSaveAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
  saving: boolean;
}) {
  const branches = settings.singleLocation ? [] : settings.branches;
  const [editingBranchId, setEditingBranchId] = useState<string | "new" | null>(null);
  const [branchState, setBranchState] = useState<OrgFormState>(() =>
    toOrgFormState({}, options.branchOrganizationTypes[0] ?? "LocalBusiness"),
  );
  const [headState, setHeadState] = useState<OrgFormState>(() =>
    toOrgFormState(settings, options.globalOrganizationTypes[0] ?? "Organization"),
  );
  const [schemaMeta, setSchemaMeta] = useState({
    schemaEnabled: settings.schemaEnabled,
    websiteEnabled: settings.websiteEnabled,
    searchTemplate: settings.searchTemplate,
    breadcrumbsEnabled: settings.breadcrumbsEnabled,
    homeLabel: settings.homeLabel,
    faqEnabled: settings.faqEnabled,
    titleTemplate: settings.titleTemplate,
    ogSiteName: settings.ogSiteName,
    twitterCard: settings.twitterCard || "auto",
    twitterSite: settings.twitterSite,
    defaultRobots: settings.defaultRobots,
  });

  useEffect(() => {
    setHeadState(toOrgFormState(settings, options.globalOrganizationTypes[0] ?? "Organization"));
    setSchemaMeta({
      schemaEnabled: settings.schemaEnabled,
      websiteEnabled: settings.websiteEnabled,
      searchTemplate: settings.searchTemplate,
      breadcrumbsEnabled: settings.breadcrumbsEnabled,
      homeLabel: settings.homeLabel,
      faqEnabled: settings.faqEnabled,
      titleTemplate: settings.titleTemplate,
      ogSiteName: settings.ogSiteName,
      twitterCard: settings.twitterCard || "auto",
      twitterSite: settings.twitterSite,
      defaultRobots: settings.defaultRobots,
    });
  }, [settings, options.globalOrganizationTypes]);

  const openBranchEditor = (branch?: Branch) => {
    if (branch) {
      setEditingBranchId(branch.id);
      setBranchState(toOrgFormState(branch, options.branchOrganizationTypes[0] ?? "LocalBusiness"));
    } else {
      setEditingBranchId("new");
      setBranchState(toOrgFormState({}, options.branchOrganizationTypes[0] ?? "LocalBusiness"));
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <div>
            <h2 style={{ fontSize: "16px", fontWeight: 600, margin: 0 }}>{t.singleLocationQuestion}</h2>
            <p style={{ fontSize: "13px", color: "var(--text-color-kumo-subtle, #888)", margin: "4px 0 0" }}>{t.schemaIntro}</p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={saving}
              style={settings.singleLocation ? primaryBtnStyle : secondaryBtnStyle}
              onClick={() => {
                setEditingBranchId(null);
                void onSaveAction("use_single_location", {});
              }}
            >
              {t.singleLocationYes}
            </button>
            <button
              type="button"
              disabled={saving}
              style={!settings.singleLocation ? primaryBtnStyle : secondaryBtnStyle}
              onClick={() => void onSaveAction("use_multiple_locations", {})}
            >
              {t.singleLocationNo}
            </button>
          </div>
        </div>

        {!settings.singleLocation ? (
          <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: "14px" }}>{t.branchLocation} ({branches.length})</strong>
              <button type="button" style={primaryBtnStyle} onClick={() => openBranchEditor()}>{t.branchAdd}</button>
            </div>

            {branches.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    style={{
                      border: "1px solid var(--color-kumo-line)",
                      borderRadius: "10px",
                      padding: "14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "14px" }}>{branch.name}</div>
                      <div style={{ fontSize: "12px", color: "var(--text-color-kumo-subtle, #888)" }}>
                        {[branch.addressLocality, branch.addressRegion].filter(Boolean).join(", ") || branch.organizationType}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="button" style={secondaryBtnStyle} onClick={() => openBranchEditor(branch)}>{t.branchEdit}</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {editingBranchId ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onSaveAction("save_branch", {
                    branchId: editingBranchId === "new" ? undefined : editingBranchId,
                    values: branchState,
                  });
                  setEditingBranchId(null);
                }}
                style={{ borderTop: "1px solid var(--color-kumo-line)", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "16px" }}
              >
                <h3 style={{ fontSize: "15px", fontWeight: 600, margin: 0 }}>
                  {editingBranchId === "new" ? t.branchAdd : t.branchEdit}
                </h3>
                <OrganizationFieldsGrid
                  state={branchState}
                  onChange={(key, value) => setBranchState((prev) => ({ ...prev, [key]: value }))}
                  orgTypes={options.branchOrganizationTypes}
                  isBranch
                  t={t}
                />
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button type="submit" disabled={saving} style={primaryBtnStyle}>{t.branchSave}</button>
                  <button type="button" style={secondaryBtnStyle} onClick={() => setEditingBranchId(null)}>{t.branchCancel}</button>
                  {editingBranchId !== "new" ? (
                    <button
                      type="button"
                      disabled={saving}
                      style={dangerBtnStyle}
                      onClick={async () => {
                        if (typeof window !== "undefined" && !window.confirm(t.branchRemoveConfirm)) return;
                        const targetId = editingBranchId;
                        setEditingBranchId(null);
                        await onSaveAction("remove_branch", { branchId: targetId });
                      }}
                    >
                      {t.branchRemove}
                    </button>
                  ) : null}
                </div>
              </form>
            ) : null}
          </div>
        ) : null}
      </div>

      <div style={cardStyle}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSaveAction("save_schema_settings", { values: { ...headState, ...schemaMeta } });
          }}
          style={{ display: "flex", flexDirection: "column", gap: "20px" }}
        >
          <h2 style={{ fontSize: "16px", fontWeight: 600, margin: 0 }}>{t.headOffice}</h2>
          <OrganizationFieldsGrid
            state={headState}
            onChange={(key, value) => setHeadState((prev) => ({ ...prev, [key]: value }))}
            orgTypes={options.globalOrganizationTypes}
            t={t}
          />
          <div style={{ borderTop: "1px solid var(--color-kumo-line)", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={grid2Style}>
              <ToggleField label={t.schemaEnabled} checked={schemaMeta.schemaEnabled} onChange={(v) => setSchemaMeta((p) => ({ ...p, schemaEnabled: v }))} />
              <ToggleField label={t.websiteEnabled} checked={schemaMeta.websiteEnabled} onChange={(v) => setSchemaMeta((p) => ({ ...p, websiteEnabled: v }))} />
              <ToggleField label={t.breadcrumbsEnabled} checked={schemaMeta.breadcrumbsEnabled} onChange={(v) => setSchemaMeta((p) => ({ ...p, breadcrumbsEnabled: v }))} />
              <ToggleField label={t.faqEnabled} checked={schemaMeta.faqEnabled} onChange={(v) => setSchemaMeta((p) => ({ ...p, faqEnabled: v }))} />
            </div>
            <div style={grid2Style}>
              <Field label={t.searchTemplate} hint={t.searchTemplateHint}>
                <input type="url" dir="ltr" style={inputStyle} value={schemaMeta.searchTemplate} onChange={(e) => setSchemaMeta((p) => ({ ...p, searchTemplate: e.target.value }))} />
              </Field>
              <Field label={t.homeLabel} hint={t.homeLabelHint}>
                <input type="text" style={inputStyle} value={schemaMeta.homeLabel} onChange={(e) => setSchemaMeta((p) => ({ ...p, homeLabel: e.target.value }))} />
              </Field>
              <Field label={t.titleTemplate} hint={t.titleTemplateHint}>
                <input type="text" style={inputStyle} value={schemaMeta.titleTemplate} onChange={(e) => setSchemaMeta((p) => ({ ...p, titleTemplate: e.target.value }))} />
              </Field>
              <Field label={t.ogSiteName}>
                <input type="text" style={inputStyle} value={schemaMeta.ogSiteName} onChange={(e) => setSchemaMeta((p) => ({ ...p, ogSiteName: e.target.value }))} />
              </Field>
              <Field label={t.twitterCard}>
                <select style={inputStyle} value={schemaMeta.twitterCard} onChange={(e) => setSchemaMeta((p) => ({ ...p, twitterCard: e.target.value }))}>
                  <option value="auto">{t.defaultChoice}</option>
                  <option value="summary">summary</option>
                  <option value="summary_large_image">summary_large_image</option>
                </select>
              </Field>
              <Field label={t.twitterSite}>
                <input type="text" dir="ltr" style={inputStyle} value={schemaMeta.twitterSite} onChange={(e) => setSchemaMeta((p) => ({ ...p, twitterSite: e.target.value }))} />
              </Field>
              <Field label={t.defaultRobots} hint={t.defaultRobotsHint} fullWidth>
                <input type="text" dir="ltr" style={inputStyle} value={schemaMeta.defaultRobots} onChange={(e) => setSchemaMeta((p) => ({ ...p, defaultRobots: e.target.value }))} />
              </Field>
            </div>
          </div>
          <div>
            <button type="submit" disabled={saving} style={primaryBtnStyle}>{t.saveSchema}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsLimitsView({
  settings,
  t,
  onSaveAction,
  saving,
}: {
  settings: Settings;
  t: Messages;
  onSaveAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
  saving: boolean;
}) {
  const [form, setForm] = useState({
    dailyAudit: settings.dailyAudit,
    titleMin: settings.titleMin,
    titleMax: settings.titleMax,
    descriptionMin: settings.descriptionMin,
    descriptionMax: settings.descriptionMax,
    wordsMin: settings.wordsMin,
    slugMax: settings.slugMax,
    publishMinimum: settings.publishMinimum,
    collections: settings.collections,
    gtmId: settings.gtmId,
    rybbitSiteId: settings.rybbitSiteId,
    rybbitUrl: settings.rybbitUrl,
  });

  useEffect(() => {
    setForm({
      dailyAudit: settings.dailyAudit,
      titleMin: settings.titleMin,
      titleMax: settings.titleMax,
      descriptionMin: settings.descriptionMin,
      descriptionMax: settings.descriptionMax,
      wordsMin: settings.wordsMin,
      slugMax: settings.slugMax,
      publishMinimum: settings.publishMinimum,
      collections: settings.collections,
      gtmId: settings.gtmId,
      rybbitSiteId: settings.rybbitSiteId,
      rybbitUrl: settings.rybbitUrl,
    });
  }, [settings]);

  return (
    <div style={cardStyle}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSaveAction("save_settings", { values: form });
        }}
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 600, margin: 0 }}>{t.settings}</h2>
        <div style={grid2Style}>
          {(["gtmId", "rybbitSiteId", "rybbitUrl"] as const).map((key) => (
            <Field key={key} label={t[key]}>
              <input type="text" dir="ltr" style={inputStyle} value={form[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))} />
            </Field>
          ))}
        </div>
        <ToggleField label={t.dailyAudit} checked={form.dailyAudit} onChange={(v) => setForm((p) => ({ ...p, dailyAudit: v }))} />
        <div style={grid2Style}>
          <Field label={t.titleMin}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.titleMin} onChange={(e) => setForm((p) => ({ ...p, titleMin: Number(e.target.value) }))} />
          </Field>
          <Field label={t.titleMax}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.titleMax} onChange={(e) => setForm((p) => ({ ...p, titleMax: Number(e.target.value) }))} />
          </Field>
          <Field label={t.descriptionMin}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.descriptionMin} onChange={(e) => setForm((p) => ({ ...p, descriptionMin: Number(e.target.value) }))} />
          </Field>
          <Field label={t.descriptionMax}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.descriptionMax} onChange={(e) => setForm((p) => ({ ...p, descriptionMax: Number(e.target.value) }))} />
          </Field>
          <Field label={t.wordsMin}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.wordsMin} onChange={(e) => setForm((p) => ({ ...p, wordsMin: Number(e.target.value) }))} />
          </Field>
          <Field label={t.slugMax}>
            <input type="number" min={1} max={5000} style={inputStyle} value={form.slugMax} onChange={(e) => setForm((p) => ({ ...p, slugMax: Number(e.target.value) }))} />
          </Field>
          <Field label={t.publishMinimum}>
            <input type="number" min={0} max={100} style={inputStyle} value={form.publishMinimum} onChange={(e) => setForm((p) => ({ ...p, publishMinimum: Number(e.target.value) }))} />
          </Field>
          <Field label={t.collections}>
            <input type="text" dir="ltr" style={inputStyle} value={form.collections} onChange={(e) => setForm((p) => ({ ...p, collections: e.target.value }))} />
          </Field>
        </div>
        <div>
          <button type="submit" disabled={saving} style={primaryBtnStyle}>{t.save}</button>
        </div>
      </form>
    </div>
  );
}

function SeoOrclickDashboardPage() {
  const base = detectAdminBasePath();
  const [activeTab, setActiveTab] = useState<"audit" | "structured" | "settings" | "guide">("structured");
  const [data, setData] = useState<ReadSettingsPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const locale: Language = data?.locale ?? detectLocale();
  const t = messages[locale];

  const loadSettings = useCallback(async () => {
    const payload = await postJson<ReadSettingsPayload>(`${base}/_emdash/api/plugins/seo-orclick/api/settings/read`, {
      locale: detectLocale(),
    });
    setData(payload);
  }, [base]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSaveAction = useCallback(async (action: string, payload: Record<string, unknown>) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await postJson<SaveSettingsPayload>(`${base}/_emdash/api/plugins/seo-orclick/api/settings/save`, {
        action,
        locale: detectLocale(),
        ...payload,
      });
      if (!res.ok) {
        setFeedback({ kind: "err", text: res.error || t.invalidSettings });
        return;
      }
      if (res.settings) {
        setData((prev) => (prev ? { ...prev, settings: res.settings! } : prev));
      }
      setFeedback({ kind: "ok", text: res.message || t.settingsSaved });
    } catch (err) {
      setFeedback({ kind: "err", text: err instanceof Error ? err.message : t.invalidSettings });
    } finally {
      setSaving(false);
    }
  }, [base, t.invalidSettings, t.settingsSaved]);

  const tabs: Array<{ id: typeof activeTab; label: string }> = [
    { id: "audit", label: t.audit },
    { id: "structured", label: t.structuredData },
    { id: "settings", label: t.settings },
    { id: "guide", label: t.guide },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "1100px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid var(--color-kumo-line)", paddingBottom: "10px" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFeedback(null);
              setActiveTab(tab.id);
            }}
            style={activeTab === tab.id ? primaryBtnStyle : secondaryBtnStyle}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback ? (
        <div
          role="status"
          style={{
            ...cardStyle,
            padding: "12px 16px",
            borderColor: feedback.kind === "err" ? "var(--color-kumo-danger, #ef4444)" : "var(--color-kumo-brand)",
            color: feedback.kind === "err" ? "var(--color-kumo-danger, #ef4444)" : "var(--text-color-kumo-default, inherit)",
            fontSize: "14px",
          }}
        >
          {feedback.text}
        </div>
      ) : null}

      {activeTab === "audit" ? <BlockTabView pageAction="nav_audit" /> : null}
      {activeTab === "guide" ? <BlockTabView pageAction="nav_guide" /> : null}
      {activeTab === "structured" ? (
        !data ? (
          <div style={cardStyle}>...</div>
        ) : !data.canConfigure ? (
          <div style={cardStyle}>{t.adminOnly}</div>
        ) : (
          <StructuredAndSocialView
            settings={data.settings}
            options={data.options}
            t={t}
            onSaveAction={handleSaveAction}
            saving={saving}
          />
        )
      ) : null}
      {activeTab === "settings" ? (
        !data ? (
          <div style={cardStyle}>...</div>
        ) : !data.canConfigure ? (
          <div style={cardStyle}>{t.adminOnly}</div>
        ) : (
          <SettingsLimitsView
            settings={data.settings}
            t={t}
            onSaveAction={handleSaveAction}
            saving={saving}
          />
        )
      ) : null}
    </div>
  );
}

function AuditSummaryWidget() {
  const base = detectAdminBasePath();
  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    void postJson<{ blocks?: Block[] }>(`${base}/_emdash/api/plugins/seo-orclick/admin`, {
      type: "widget_load",
      page: "widget:audit-summary",
    }).then((res) => setBlocks(res.blocks ?? [])).catch(() => setBlocks([]));
  }, [base]);

  return <BlockRenderer blocks={blocks} onAction={() => {}} resolveLinkTarget={resolvePluginLinkTarget} />;
}

function EditorSeoPanel({
  collection,
  entry,
  locale,
  editorDraft,
}: {
  collection: string;
  entry: { id: string };
  locale?: string;
  editorDraft?: { get?: () => { fields?: Record<string, unknown> }; fields?: Record<string, unknown> };
}) {
  const base = detectAdminBasePath();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const url = `${base}/_emdash/api/plugins/seo-orclick/api/editor/analyze`;

  const sendInteraction = useCallback(async (interaction: BlockInteraction | { type: "panel_load" }) => {
    try {
      setError(null);
      const draftSnapshot = interaction.type === "block_action" && interaction.action_id === "analyze_draft"
        ? (editorDraft?.get?.()?.fields ?? editorDraft?.fields ?? {})
        : undefined;
      const mapped =
        interaction.type === "block_action" && interaction.action_id === "analyze_draft"
          ? { type: "block_action", action_id: "analyze_live_draft", value: draftSnapshot }
          : interaction;
      const res = await postJson<{ blocks?: Block[] }>(url, {
        collection,
        id: entry.id,
        locale: locale ?? detectLocale(),
        interaction: mapped,
      });
      setBlocks(res.blocks ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao analisar SEO");
    } finally {
      setLoading(false);
    }
  }, [collection, editorDraft, entry.id, locale, url]);

  useEffect(() => {
    setLoading(true);
    void sendInteraction({ type: "panel_load" });
  }, [sendInteraction]);

  if (loading) {
    return <div style={{ fontSize: "13px", color: "var(--text-color-kumo-subtle, #888)" }}>...</div>;
  }
  if (error) {
    return <div style={{ fontSize: "13px", color: "var(--color-kumo-danger, #ef4444)" }}>{error}</div>;
  }
  return <BlockRenderer blocks={blocks} onAction={(interaction) => void sendInteraction(interaction)} resolveLinkTarget={resolvePluginLinkTarget} />;
}

export const pages = {
  "/dashboard": SeoOrclickDashboardPage,
};

export const widgets = {
  "audit-summary": AuditSummaryWidget,
};

export const contentEditorPanels = [
  {
    id: "seo-analyzer",
    title: "SEO Orclick",
    collections: ["pages", "posts"],
    order: 10,
    component: EditorSeoPanel,
  },
];
