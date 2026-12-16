import type { Block, LinkElement } from "@emdash-cms/blocks";
import type { PluginContext } from "emdash/plugin";
import { checksBlocks, type Messages } from "./admin.js";
import { gradeForScore, type Check } from "../analysis/analyzer.js";
import {
  auditKey,
  runAudit,
  type AuditEntry,
  type AuditReport,
} from "../analysis/audit.js";
import { defaultLimits, type Limits } from "../core/settings.js";

const pageSize = 20;
const filters = [
  { id: "all", label: "auditAll", matches: () => true },
  {
    id: "needs-work",
    label: "auditNeedsWork",
    matches: (entry) => gradeForScore(entry.score) !== "good",
  },
  {
    id: "low",
    label: "auditLow",
    matches: (entry) => gradeForScore(entry.score) === "poor",
  },
  {
    id: "description",
    label: "auditMissing",
    matches: (entry) => entry.missingDescription,
  },
  { id: "images", label: "auditImages", matches: (entry) => entry.missingAlt },
  {
    id: "duplicate",
    label: "auditDuplicates",
    matches: (entry) => entry.duplicate,
  },
] as const satisfies readonly {
  id: string;
  label: keyof Messages;
  matches: (entry: AuditEntry) => boolean | undefined;
}[];

function auditHeader(t: Messages): Block[] {
  return [
    { type: "header", text: t.audit },
    {
      type: "section",
      text: t.auditIntro,
      accessory: {
        type: "button",
        action_id: "run_audit",
        label: t.auditRun,
        style: "primary",
      },
    },
  ];
}

function editorLink(entry: AuditEntry, label: string): LinkElement {
  return {
    type: "link",
    label,
    target: {
      kind: "content",
      collection: entry.collection,
      id: entry.id,
      ...(entry.locale ? { locale: entry.locale } : {}),
    },
  };
}

function issueLabel(check: Check, limits: Limits, t: Messages): string {
  const count = Number(check.detail);
  switch (check.id) {
    case "titleCheck":
      if (Number.isFinite(count))
        return `${count < limits.titleMin ? t.auditShortTitle : t.auditLongTitle} (${count})`;
      break;
    case "description":
      if (count === 0) return t.auditNoDescription;
      if (Number.isFinite(count))
        return `${count < limits.descriptionMin ? t.auditShortDescription : t.auditLongDescription} (${count})`;
      break;
    case "content":
      if (count === 0) return t.auditEmptyBody;
      if (Number.isFinite(count))
        return `${t.auditShortBody} (${count} ${t.words})`;
      break;
    case "link":
      return count === 0 ? t.auditNoLinks : t.auditInvalidLinks;
  }
  return t[check.id];
}

function auditBlocks(
  report: AuditReport,
  t: Messages,
  filterId?: string,
  page = 0,
): Block[] {
  const filter = filters.find(({ id }) => id === filterId) ?? filters[0];
  const filtered = report.entries
    .filter(filter.matches)
    .sort((a, b) => a.score - b.score);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.max(0, Math.min(page, pages - 1));
  const grades = { good: 0, fair: 0, poor: 0 };
  for (const entry of report.entries) grades[gradeForScore(entry.score)]++;
  const limits = report.limits ?? defaultLimits;

  return [
    ...auditHeader(t),
    {
      type: "stats",
      items: [
        {
          label: t.auditAverage,
          value: report.count ? `${report.score} / 100` : "—",
        },
        {
          label: t.auditCount,
          value: report.count,
          ...(report.count === report.entries.length && {
            description: `${t.good} ${grades.good} · ${t.fair} ${grades.fair} · ${t.poor} ${grades.poor}`,
          }),
        },
        { label: t.auditMissing, value: report.missingDescriptions },
        { label: t.auditDuplicates, value: report.duplicates },
      ],
    },
    ...(report.count
      ? [
          {
            type: "meter" as const,
            label: t.auditHealth,
            value: report.score,
            custom_value: `${report.score}%`,
          },
        ]
      : []),
    {
      type: "actions",
      elements: filters.map(({ id, label }) => ({
        type: "button",
        action_id: `audit_filter:${id}`,
        label: t[label],
        style: id === filter.id ? "primary" : "secondary",
      })),
    },
    {
      type: "table",
      block_id: "audit_results",
      page_action_id: "audit_table_page",
      empty_text: t.auditNoMatches,
      columns: [
        { key: "title", label: t.titleCheck },
        { key: "collection", label: t.auditCollection, format: "badge" },
        { key: "score", label: t.auditScore, format: "number" },
        { key: "grade", label: t.auditGrade, format: "badge" },
        { key: "issues", label: t.auditIssues },
        { key: "details", label: t.auditDetails, format: "element" },
      ],
      rows: filtered
        .slice(currentPage * pageSize, (currentPage + 1) * pageSize)
        .map((entry) => {
          const issues = entry.checks
            ?.filter(({ passed }) => !passed)
            .map((check) => issueLabel(check, limits, t));
          const summary = issues?.length
            ? [
                ...issues.slice(0, 3),
                ...(issues.length > 3 ? [`+${issues.length - 3}`] : []),
              ].join(" · ")
            : issues
              ? t.auditNoIssues
              : "—";
          return {
            title: entry.title,
            collection: entry.label,
            score: entry.score,
            grade: t[gradeForScore(entry.score)],
            issues: summary,
            details: {
              type: "button",
              label: t.auditDetails,
              style: "secondary",
              action_id: `audit_detail:${filter.id}:${currentPage}`,
              value: `${entry.collection}:${entry.id}`,
            },
          };
        }),
    },
    {
      type: "context",
      text: `${t.auditMatches}: ${filtered.length}${pages > 1 ? ` · ${t.auditPage}: ${currentPage + 1} / ${pages}` : ""}`,
    },
    ...(pages > 1
      ? [
          {
            type: "actions" as const,
            elements: [
              ...(currentPage > 0
                ? [
                    {
                      type: "button" as const,
                      label: t.auditPrevious,
                      action_id: `audit_page:${filter.id}:${currentPage - 1}`,
                    },
                  ]
                : []),
              ...(currentPage + 1 < pages
                ? [
                    {
                      type: "button" as const,
                      label: t.auditNext,
                      action_id: `audit_page:${filter.id}:${currentPage + 1}`,
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
    ...(report.partial
      ? [{ type: "context" as const, text: t.auditPartial }]
      : []),
    {
      type: "context",
      text: `${t.auditDate}: ${report.generatedAt} · ${t.auditImages}: ${report.missingAlt}. ${t.auditSaved}`,
    },
  ];
}

export async function auditView(
  input: Record<string, unknown>,
  ctx: PluginContext,
  t: Messages,
): Promise<Block[]> {
  const action =
    input.type === "block_action" && typeof input.action_id === "string"
      ? input.action_id
      : "";
  const refreshed = action === "run_audit" ? await runAudit(ctx) : null;
  const report = refreshed ?? (await ctx.kv.get<AuditReport>(auditKey));
  if (!report)
    return [
      ...auditHeader(t),
      { type: "empty", title: t.noReport, description: t.auditEmptyHelp },
    ];

  const details = /^audit_detail:([a-z-]+):(\d{1,3})$/.exec(action);
  if (details) {
    const entry = report.entries.find(
      ({ collection, id }) => `${collection}:${id}` === input.value,
    );
    if (entry)
      return [
        {
          type: "actions",
          elements: [
            {
              type: "button",
              action_id: `audit_page:${details[1]}:${details[2]}`,
              label: t.back,
            },
            editorLink(entry, t.auditEdit),
          ],
        },
        { type: "header", text: entry.title },
        {
          type: "context",
          text: `${entry.label} · ${entry.score}/100 · ${t[gradeForScore(entry.score)]}`,
        },
        ...(entry.checks
          ? checksBlocks(entry.checks, t, report.limits ?? defaultLimits)
          : [{ type: "section" as const, text: t.auditDetailsLimit }]),
      ];
  }
  const page = /^audit_page:([a-z-]+):(\d{1,3})$/.exec(action);
  if (page) return auditBlocks(report, t, page[1], Number(page[2]));
  return auditBlocks(report, t, /^audit_filter:([a-z-]+)$/.exec(action)?.[1]);
}
