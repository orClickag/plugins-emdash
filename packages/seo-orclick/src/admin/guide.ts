import type { Block } from "@emdash-cms/blocks";
import { baseCheckIds, keywordCheckIds, type Check } from "../analysis/analyzer.js";
import { messages, type Language } from "../core/i18n.js";
import type { Limits } from "../core/settings.js";

const copy = {
  "pt-BR": {
    title: "Guia do SEO Orclick",
    start: "Primeiros passos",
    steps:
      "1. Execute a auditoria de SEO. 2. Abra Detalhes e priorize os conteúdos com menor nota. 3. Cadastre a organização e suas filiais em Dados estruturados.",
    whereTitle: "Onde configurar cada item",
    whereColumns: ["O que você quer configurar", "Recurso", "Onde encontrar"],
    rows: [
      [
        "Título da aba do navegador",
        "EmDash",
        "Use o título do site na página inicial ou o título do painel SEO no editor.",
      ],
      [
        "Meta descrição, imagem social, URL canônica e noindex",
        "EmDash",
        "Use o painel SEO de cada conteúdo no editor.",
      ],
      [
        "Sitemap, robots.txt e redirecionamentos",
        "EmDash",
        "Use os recursos nativos do EmDash e a tela Redirecionamentos.",
      ],
      [
        "Auditoria, descontos e títulos duplicados",
        "SEO Orclick",
        "Use a aba Auditoria de SEO e abra Detalhes para ver as verificações.",
      ],
      [
        "Organização, sede, filiais e JSON-LD",
        "SEO Orclick",
        "Use a aba Dados estruturados.",
      ],
      [
        "Palavra-chave, tipos Schema.org e sugestões",
        "SEO Orclick",
        "Abra o painel SEO Orclick no editor de um conteúdo salvo.",
      ],
      [
        "Limites, coleções, agendamento e nota mínima de publicação",
        "SEO Orclick",
        "Use a aba Configurações.",
      ],
      [
        "Títulos sociais e cartões Twitter/X",
        "SEO Orclick",
        "Use a aba Dados estruturados. Os dados do painel SEO de cada conteúdo têm precedência.",
      ],
    ],
    scoreTitle: "Como a pontuação de SEO é calculada",
    scoreSummary:
      "A nota é a porcentagem de verificações aprovadas, arredondada ao inteiro mais próximo. Todas as verificações aplicáveis têm o mesmo peso. Os valores em pontos abaixo são aproximados.",
    scoreColumns: [
      "Verificação",
      "Sem palavra-chave",
      "Com palavra-chave",
      "Critério de aprovação",
    ],
    faq: "Perguntas frequentes",
    questions: [
      [
        "Por que o painel SEO não aparece no editor?",
        "Ative SEO nas configurações da coleção para disponibilizar o painel nativo. O painel SEO Orclick fica no editor de páginas e posts salvos e segue o escopo definido em Configurações.",
      ],
      [
        "Onde altero o título da aba do navegador?",
        "Edite o título no painel SEO do conteúdo. Na página inicial, o título do site é usado quando o painel SEO está vazio. O modelo de título do Orclick é usado no compartilhamento social.",
      ],
      [
        "Como cadastrar uma filial?",
        "Em Dados estruturados, selecione Não, possui filiais. Clique em Adicionar filial, preencha os dados da unidade e salve. A seção Dados da sede guarda os dados da organização principal.",
      ],
      [
        "Como confiro o JSON-LD gerado?",
        "Abra uma página publicada, visualize seu código-fonte e procure por application/ld+json. Confira se as entidades do grafo correspondem aos dados salvos. O Orclick contribui com o grafo nas páginas públicas elegíveis.",
      ],
    ],
    docs: "Documentação de SEO do EmDash",
  },
  en: {
    title: "SEO Orclick Guide",
    start: "Quick start",
    steps:
      "1. Run the SEO audit. 2. Open Details and prioritize entries with lower scores. 3. Set up your organization and its branches in Structured Data.",
    whereTitle: "Where to configure each item",
    whereColumns: ["What you want to configure", "Feature", "Where to find it"],
    rows: [
      [
        "Browser tab title",
        "EmDash",
        "Use the site title for the homepage or set a title in the editor’s SEO panel.",
      ],
      [
        "Meta description, social image, canonical URL, and noindex",
        "EmDash",
        "Use the SEO panel in each entry’s editor.",
      ],
      [
        "Sitemap, robots.txt, and redirects",
        "EmDash",
        "Use EmDash’s built-in SEO features and the Redirects screen.",
      ],
      [
        "Audit, deductions, and duplicate titles",
        "SEO Orclick",
        "Use the SEO audit tab and open Details to see the individual checks.",
      ],
      [
        "Organization, head office, branches, and JSON-LD",
        "SEO Orclick",
        "Use the Structured Data tab.",
      ],
      [
        "Focus keyword, Schema.org types, and suggestions",
        "SEO Orclick",
        "Open the SEO Orclick panel in a saved entry’s editor.",
      ],
      [
        "Limits, collections, scheduling, and minimum publish score",
        "SEO Orclick",
        "Use the Settings tab.",
      ],
      [
        "Social titles and Twitter/X cards",
        "SEO Orclick",
        "Use the Structured data tab. Values in each entry’s SEO panel take precedence.",
      ],
    ],
    scoreTitle: "How the SEO score is calculated",
    scoreSummary:
      "The score is the percentage of passed checks, rounded to the nearest whole number. Each applicable check has equal weight. The point values below are approximate.",
    scoreColumns: ["Check", "Without keyword", "With keyword", "Pass criteria"],
    faq: "Frequently asked questions",
    questions: [
      [
        "Why is the SEO panel missing in the editor?",
        "Enable SEO in the collection settings to add the built-in panel. The SEO Orclick panel appears in the editor for saved pages and posts within the scope selected in Settings.",
      ],
      [
        "Where do I change the browser tab title?",
        "Edit the title in the entry’s SEO panel. The homepage uses the site title when its SEO panel is empty. Orclick’s title template is used for social sharing.",
      ],
      [
        "How do I add a branch?",
        "In Structured Data, choose No, multiple branches. Select Add branch, enter the details, and save. Use Head office details for the parent organization.",
      ],
      [
        "How do I check the generated JSON-LD?",
        "Open a published page, view its source, and search for application/ld+json. Check that the entities in the graph match the saved details. Orclick contributes the graph on eligible public pages.",
      ],
    ],
    docs: "EmDash SEO documentation",
  },
} as const;

function criteria(
  locale: Language,
  limits: Limits,
): Record<Check["id"], string> {
  const {
    titleMin,
    titleMax,
    descriptionMin,
    descriptionMax,
    wordsMin,
    slugMax,
  } = limits;
  return locale === "pt-BR"
    ? {
        titleCheck: `${titleMin} a ${titleMax} caracteres.`,
        description: `${descriptionMin} a ${descriptionMax} caracteres.`,
        content: `Pelo menos ${wordsMin} palavras no conteúdo.`,
        headings: "Inclua pelo menos um subtítulo.",
        hierarchy: "Evite H1 duplicado e saltos na hierarquia de títulos.",
        images: "Adicione texto alternativo às imagens informativas.",
        link: "Inclua pelo menos um link válido e corrija os links inválidos.",
        slug: `Use até ${slugMax} caracteres, com palavras separadas por hífens.`,
        indexing: "Permita a indexação com as diretivas robots da página.",
        keywordTitle: "Inclua a palavra-chave no título.",
        keywordDescription: "Inclua a palavra-chave na descrição.",
        keywordContent: "Inclua a palavra-chave no conteúdo.",
      }
    : {
        titleCheck: `${titleMin}–${titleMax} characters.`,
        description: `${descriptionMin}–${descriptionMax} characters.`,
        content: `At least ${wordsMin} words in the content.`,
        headings: "Include at least one subheading.",
        hierarchy: "Avoid duplicate H1 headings and skipped heading levels.",
        images: "Add alternative text to informative images.",
        link: "Include at least one valid link and fix invalid links.",
        slug: `Use up to ${slugMax} characters with words separated by hyphens.`,
        indexing: "Allow indexing in the page’s robots directives.",
        keywordTitle: "Include the keyword in the title.",
        keywordDescription: "Include the keyword in the description.",
        keywordContent: "Include the keyword in the content.",
      };
}

export function guideBlocks(locale: Language, limits: Limits): Block[] {
  const t = copy[locale];
  const labels = messages[locale];
  const targets = criteria(locale, limits);
  const checkIds = [...baseCheckIds, ...keywordCheckIds];
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const baseWeight = `${format.format(100 / baseCheckIds.length)} pts`;
  const keywordWeight = `${format.format(100 / checkIds.length)} pts`;

  return [
    { type: "header", text: t.title },
    {
      type: "banner",
      variant: "default",
      title: t.start,
      description: t.steps,
    },
    { type: "header", text: t.whereTitle },
    {
      type: "table",
      page_action_id: "guide_settings",
      columns: [
        { key: "item", label: t.whereColumns[0] },
        { key: "feature", label: t.whereColumns[1], format: "badge" },
        { key: "where", label: t.whereColumns[2] },
      ],
      rows: t.rows.map(([item, feature, where]) => ({ item, feature, where })),
    },
    { type: "header", text: t.scoreTitle },
    { type: "context", text: t.scoreSummary },
    {
      type: "table",
      page_action_id: "guide_score",
      columns: [
        { key: "check", label: t.scoreColumns[0] },
        { key: "baseWeight", label: t.scoreColumns[1] },
        { key: "keywordWeight", label: t.scoreColumns[2], format: "badge" },
        { key: "target", label: t.scoreColumns[3] },
      ],
      rows: checkIds.map((id, index) => ({
        check: labels[id],
        baseWeight: index < baseCheckIds.length ? baseWeight : "—",
        keywordWeight,
        target: targets[id],
      })),
    },
    { type: "header", text: t.faq },
    ...t.questions.map(([question, answer]) => ({
      type: "accordion" as const,
      label: question,
      blocks: [{ type: "section" as const, text: answer }],
    })),
    { type: "divider" },
    {
      type: "actions",
      elements: [
        {
          type: "link",
          label: t.docs,
          target: {
            kind: "external",
            url: "https://docs.emdashcms.com/guides/seo/",
          },
        },
      ],
    },
  ];
}
