import type { Block } from "@emdash-cms/blocks";
import type { PluginContext } from "emdash/plugin";
import { organizationForm, type Messages } from "./admin.js";
import { mergeSocialProfiles } from "../core/social.js";
import {
  normalizeBranch,
  normalizeSettings,
  updateSettings,
  type Settings,
} from "../core/settings.js";

const branchPageSize = 20;
const branchFormPattern =
  /^orclick_branch:(new|edit):([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
const socialFormPattern =
  /^orclick_social:(head|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
const formActions = ["save_schema_settings", "save_branch", "save_social_profiles"] as const;
const buttonActions = [
  "use_single_location",
  "use_multiple_locations",
  "select_social_unit",
  "add_branch",
  "edit_branch",
  "remove_branch",
  "cancel_branch",
  "branch_previous",
  "branch_next",
] as const;

export function structuredAction(input: Record<string, unknown>) {
  if (input.type === "form_submit")
    return formActions.find((action) => action === input.action_id);
  if (input.type === "block_action")
    return buttonActions.find((action) => action === input.action_id);
}

type BranchEditor = {
  formId: string;
  values: Record<string, unknown>;
  id?: string;
};

function branchBlocks(
  settings: Settings,
  t: Messages,
  page: number,
  editor?: BranchEditor,
): Block[] {
  if (editor)
    return [
      { type: "header", text: editor.id ? t.branchEdit : t.branchAdd },
      organizationForm(editor.values, t, editor.formId),
      {
        type: "actions",
        elements: [
          { type: "button", action_id: "cancel_branch", label: t.branchCancel },
          ...(editor.id
            ? [
                {
                  type: "button" as const,
                  action_id: "remove_branch",
                  value: editor.id,
                  label: t.branchRemove,
                  style: "danger" as const,
                  confirm: {
                    title: t.branchRemove,
                    text: t.branchRemoveConfirm,
                    confirm: t.branchRemove,
                    deny: t.branchCancel,
                    style: "danger" as const,
                  },
                },
              ]
            : []),
        ],
      },
    ];

  const pageCount = Math.max(
    1,
    Math.ceil(settings.branches.length / branchPageSize),
  );
  const index = Math.min(page, pageCount - 1);
  const rows = settings.branches.slice(
    index * branchPageSize,
    (index + 1) * branchPageSize,
  );
  return [
    {
      type: "actions",
      elements: [
        {
          type: "button",
          action_id: "add_branch",
          label: t.branchAdd,
          style: "primary",
        },
      ],
    },
    ...(rows.length
      ? [
          {
            type: "table" as const,
            page_action_id: "branch_table_page",
            columns: [
              { key: "name", label: t.branchName },
              { key: "location", label: t.branchLocation },
              { key: "edit", label: t.branchEdit, format: "element" as const },
            ],
            rows: rows.map((branch) => ({
              name: branch.name,
              location: [branch.addressLocality, branch.addressRegion]
                .filter(Boolean)
                .join(", "),
              edit: {
                type: "button",
                action_id: "edit_branch",
                value: branch.id,
                label: t.branchEdit,
              },
            })),
          },
        ]
      : []),
    ...(pageCount > 1
      ? [
          {
            type: "context" as const,
            text: `${t.auditPage}: ${index + 1} / ${pageCount}`,
          },
          {
            type: "actions" as const,
            elements: [
              ...(index > 0
                ? [
                    {
                      type: "button" as const,
                      action_id: "branch_previous",
                      value: index - 1,
                      label: t.auditPrevious,
                    },
                  ]
                : []),
              ...(index + 1 < pageCount
                ? [
                    {
                      type: "button" as const,
                      action_id: "branch_next",
                      value: index + 1,
                      label: t.auditNext,
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
  ];
}

function structuredBlocks(
  settings: Settings,
  t: Messages,
  feedback?: string,
  page = 0,
  editor?: BranchEditor,
  selectedSocialUnitId = "head",
  socialOverrideValues?: Record<string, unknown>,
): Block[] {
  const form = organizationForm(settings, t);
  return [
    { type: "header", text: t.schemaTitle },
    { type: "context", text: t.schemaIntro },
    { type: "banner", variant: "default", title: t.browserTitle, description: t.browserHelp },
    { type: "section", text: t.singleLocationQuestion },
    {
      type: "actions",
      elements: [
        {
          type: "button",
          action_id: "use_single_location",
          label: t.singleLocationYes,
          style: settings.singleLocation ? "primary" : "secondary",
        },
        {
          type: "button",
          action_id: "use_multiple_locations",
          label: t.singleLocationNo,
          style: settings.singleLocation ? "secondary" : "primary",
        },
      ],
    },
    ...(feedback ? [{ type: "section" as const, text: feedback }] : []),
    ...(settings.singleLocation
      ? [form]
      : [
          ...branchBlocks(settings, t, page, editor),
          {
            type: "accordion" as const,
            block_id: "orclick_head_office",
            label: t.headOffice,
            default_open: !editor,
            blocks: [form],
          },
        ]),
  ];
}

export async function structuredDataView(
  settings: Settings,
  input: Record<string, unknown>,
  values: Record<string, unknown>,
  ctx: PluginContext,
  t: Messages,
): Promise<Block[]> {
  const action = structuredAction(input);
  const value = input.value;
  const branch =
    typeof value === "string"
      ? settings.branches.find(({ id }) => id === value)
      : undefined;
  if (
    settings.singleLocation &&
    action !== "use_multiple_locations" &&
    action !== "use_single_location" &&
    action !== "save_schema_settings" &&
    action !== "select_social_unit" &&
    action !== "save_social_profiles"
  )
    return structuredBlocks(settings, t);

  let editor: BranchEditor | undefined;
  let page = 0;
  let selectedSocialUnitId = "head";
  let socialOverrideValues: Record<string, unknown> | undefined;
  let change: ((current: Settings) => Settings | null) | undefined;
  let success: string = t.settingsSaved;
  let invalid: string = t.invalidSettings;

  switch (action) {
    case "use_single_location":
    case "use_multiple_locations":
      change = (current) => ({
        ...current,
        singleLocation: action === "use_single_location",
      });
      break;
    case "select_social_unit":
      if (typeof value === "string" && (value === "head" || settings.branches.some((b) => b.id === value))) {
        selectedSocialUnitId = value;
      }
      break;
    case "save_social_profiles": {
      const formId = typeof input.block_id === "string" ? input.block_id : "";
      const match = socialFormPattern.exec(formId);
      if (!match) return structuredBlocks(settings, t, invalid);
      const targetId = match[1];
      selectedSocialUnitId = targetId;
      const mergedSameAs = mergeSocialProfiles(values);
      if (mergedSameAs === null) {
        socialOverrideValues = values;
        return structuredBlocks(settings, t, invalid, page, undefined, selectedSocialUnitId, socialOverrideValues);
      }
      if (targetId === "head") {
        const headName = settings.name || t.headOfficeLabel;
        change = (current) => normalizeSettings({ ...current, sameAs: mergedSameAs });
        success = `${t.socialSavedFor} ${headName}.`;
      } else {
        const targetBranch = settings.branches.find((b) => b.id === targetId);
        if (!targetBranch) return structuredBlocks(settings, t, t.branchUnavailable);
        change = (current) => {
          if (current.singleLocation) return null;
          const exists = current.branches.some((entry) => entry.id === targetId);
          if (!exists) return null;
          return {
            ...current,
            branches: current.branches.map((entry) => {
              if (entry.id !== targetId) return entry;
              return normalizeBranch({ ...entry, sameAs: mergedSameAs }) ?? entry;
            }),
          };
        };
        success = `${t.socialSavedFor} ${targetBranch.name}.`;
        invalid = t.branchUnavailable;
      }
      break;
    }
    case "save_schema_settings":
      change = (current) =>
        normalizeSettings({
          ...current,
          ...values,
          singleLocation: current.singleLocation,
          branches: current.branches,
        });
      break;
    case "add_branch":
      editor = {
        formId: `orclick_branch:new:${crypto.randomUUID()}`,
        values: {},
      };
      break;
    case "edit_branch":
      if (branch)
        editor = {
          formId: `orclick_branch:edit:${branch.id}`,
          id: branch.id,
          values: branch,
        };
      break;
    case "branch_previous":
    case "branch_next":
      if (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= 0
      )
        page = value;
      break;
    case "save_branch": {
      const formId = typeof input.block_id === "string" ? input.block_id : "";
      const form = branchFormPattern.exec(formId);
      if (!form) return structuredBlocks(settings, t, invalid);
      const [, mode, id] = form;
      const updated = normalizeBranch({ ...values, id });
      editor = { formId, values, ...(mode === "edit" && { id }) };
      if (!updated)
        return structuredBlocks(
          settings,
          t,
          typeof values.name !== "string" || !values.name.trim()
            ? t.branchNameRequired
            : invalid,
          page,
          editor,
        );
      change = (current) => {
        if (current.singleLocation) return null;
        const exists = current.branches.some((entry) => entry.id === id);
        if (mode === "edit" && !exists) return null;
        if (mode === "new" && exists) return current;
        return {
          ...current,
          branches: exists
            ? current.branches.map((entry) =>
                entry.id === id ? updated : entry,
              )
            : [...current.branches, updated],
        };
      };
      success = t.branchSaved;
      invalid = t.branchUnavailable;
      break;
    }
    case "remove_branch":
      if (branch)
        change = (current) =>
          current.singleLocation
            ? null
            : {
                ...current,
                branches: current.branches.filter(({ id }) => id !== value),
              };
      success = t.branchRemoved;
      invalid = t.branchUnavailable;
      break;
  }

  if (!change) return structuredBlocks(settings, t, undefined, page, editor, selectedSocialUnitId, socialOverrideValues);
  const result = await updateSettings(ctx, change);
  if (result.status !== "saved")
    return structuredBlocks(
      settings,
      t,
      result.status === "conflict" ? t.settingsConflict : invalid,
      page,
      editor,
      selectedSocialUnitId,
      socialOverrideValues,
    );
  if (action === "save_branch" && !editor?.id)
    page = Math.max(
      0,
      Math.ceil(result.settings.branches.length / branchPageSize) - 1,
    );
  return structuredBlocks(result.settings, t, success, page, undefined, selectedSocialUnitId);
}
