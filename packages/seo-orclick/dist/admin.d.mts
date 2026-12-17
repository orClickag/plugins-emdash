import * as react from "react";

//#region src/admin/react.d.ts
declare function SeoOrclickDashboardPage(): react.JSX.Element;
declare function AuditSummaryWidget(): react.JSX.Element;
declare function EditorSeoPanel({
  collection,
  entry,
  locale,
  editorDraft
}: {
  collection: string;
  entry: {
    id: string;
  };
  locale?: string;
  editorDraft?: {
    get?: () => {
      fields?: Record<string, unknown>;
    };
    fields?: Record<string, unknown>;
  };
}): react.JSX.Element;
declare const pages: {
  "/dashboard": typeof SeoOrclickDashboardPage;
};
declare const widgets: {
  "audit-summary": typeof AuditSummaryWidget;
};
declare const contentEditorPanels: {
  id: string;
  title: string;
  collections: string[];
  order: number;
  component: typeof EditorSeoPanel;
}[];
//#endregion
export { contentEditorPanels, pages, widgets };