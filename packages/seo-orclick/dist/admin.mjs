import { useCallback, useEffect, useState } from "react";
import { BlockRenderer } from "@emdash-cms/blocks";
import { jsx, jsxs } from "react/jsx-runtime";

//#region src/core/i18n.ts
const messages = {
	"pt-BR": {
		hierarchy: "Hierarquia de títulos",
		hierarchyHint: "Use um H1 e mantenha a ordem dos níveis de subtítulo.",
		good: "Boa",
		fair: "Regular",
		poor: "Precisa melhorar",
		details: "Ver verificações",
		back: "Voltar à auditoria",
		disabledCollection: "Esta coleção está fora do escopo da análise.",
		settings: "Configurações",
		schemaTitle: "Dados estruturados (JSON-LD) e redes sociais",
		schemaIntro: "Configure como buscadores e redes sociais identificam o site e exibem suas páginas.",
		browserTitle: "Título da aba do navegador",
		browserHelp: "O EmDash define o título da aba nas configurações do site e no painel SEO de cada página. O modelo de título social afeta apenas o compartilhamento.",
		searchTemplate: "URL de busca (opcional)",
		searchTemplateHint: "Ex.: https://site.com/busca?q={search_term_string}",
		homeLabel: "Nome da página inicial (opcional)",
		homeLabelHint: "Ex.: Início (caminho de navegação)",
		saveSchema: "Salvar configurações",
		structuredData: "Dados estruturados",
		singleLocationQuestion: "Esta empresa possui apenas uma filial/sede?",
		singleLocationYes: "Sim, unidade única",
		singleLocationNo: "Não, possui filiais",
		headOffice: "Dados da sede",
		branchAdd: "Adicionar filial",
		branchName: "Nome da filial",
		pageBranch: "Filial desta página",
		allBranches: "Todas as filiais (padrão)",
		gtmId: "ID do Google Tag Manager",
		rybbitSiteId: "ID do site no Rybbit",
		rybbitUrl: "URL do Rybbit",
		removedBranch: "Filial removida — selecione outra opção",
		branchLocation: "Localidade",
		branchSave: "Salvar filial",
		branchEdit: "Editar filial",
		branchCancel: "Cancelar",
		branchRemove: "Remover filial",
		branchRemoveConfirm: "Remover esta filial dos dados estruturados?",
		branchSaved: "Filial salva.",
		branchRemoved: "Filial removida.",
		branchNameRequired: "Informe o nome da filial.",
		branchUnavailable: "A filial ou o modo de cadastro mudou. Confira a lista e tente novamente.",
		settingsConflict: "As configurações foram alteradas durante o salvamento. Tente novamente.",
		guide: "Guia",
		save: "Salvar",
		settingsSaved: "Configurações salvas.",
		invalidSettings: "Confira as URLs HTTP(S), os limites e os valores informados.",
		adminOnly: "Apenas administradores podem alterar estas configurações.",
		organizationType: "Tipo de organização",
		name: "Nome da organização",
		url: "URL oficial",
		logo: "URL do logotipo",
		email: "E-mail de contato",
		telephone: "Telefone",
		contactsTitle: "Contatos",
		contactsIntro: "Adicione telefones, e-mails e números de WhatsApp desta unidade.",
		contactAdd: "+ Adicionar contato",
		contactType: "Tipo",
		contactTypeTelephone: "Telefone",
		contactTypeEmail: "E-mail",
		contactTypeWhatsapp: "WhatsApp",
		contactValue: "Número ou e-mail",
		contactLabel: "Setor ou rótulo (opcional)",
		contactLabelHint: "Ex.: Comercial, Atendimento",
		contactRemove: "Remover",
		contactsEmpty: "Nenhum contato adicionado. Clique no botão acima para adicionar telefone, e-mail ou WhatsApp.",
		streetAddress: "Endereço",
		addressLocality: "Cidade",
		addressRegion: "Estado ou região",
		postalCode: "CEP ou código postal",
		addressCountry: "País",
		sameAs: "URLs de perfis sociais, uma por linha",
		socialProfilesTitle: "Perfis sociais",
		socialProfilesIntro: "Adicione os perfis de redes sociais da matriz ou selecione uma filial no topo para configurar os links de cada unidade.",
		socialSelectUnit: "Selecionar unidade / filial",
		headOfficeLabel: "Sede (Matriz)",
		socialSave: "Salvar perfis sociais",
		socialSavedFor: "Perfis sociais salvos para",
		socialTwitter: "Twitter / X",
		socialTwitterHint: "Seu usuário do Twitter/X (ex.: @usuario) ou URL",
		socialGitHub: "GitHub",
		socialGitHubHint: "Seu nome de usuário do GitHub ou URL",
		socialFacebook: "Facebook",
		socialFacebookHint: "Seu nome de usuário de página ou perfil do Facebook ou URL",
		socialInstagram: "Instagram",
		socialInstagramHint: "Seu nome de usuário do Instagram ou URL",
		socialLinkedIn: "LinkedIn",
		socialLinkedInHint: "Seu perfil ou empresa no LinkedIn (ex.: company/nome) ou URL",
		socialYouTube: "YouTube",
		socialYouTubeHint: "Seu ID ou @usuário do canal do YouTube ou URL",
		otherSameAs: "Outras URLs sociais (opcional, uma por linha)",
		otherSameAsHint: "https://tiktok.com/@usuario",
		schemaEnabled: "Publicar dados estruturados",
		websiteEnabled: "Incluir o site (WebSite)",
		breadcrumbsEnabled: "Incluir caminho de navegação (BreadcrumbList)",
		faqEnabled: "Incluir perguntas frequentes (FAQPage)",
		dailyAudit: "Executar auditoria diária às 03:00 UTC",
		collections: "Slugs das coleções, separados por vírgulas. Vazio usa as coleções com SEO na auditoria.",
		titleMin: "Caracteres mínimos do título",
		titleMax: "Caracteres máximos do título",
		descriptionMin: "Caracteres mínimos da descrição",
		descriptionMax: "Caracteres máximos da descrição",
		wordsMin: "Palavras mínimas",
		slugMax: "Caracteres máximos do slug",
		titleTemplate: "Modelo de título social",
		titleTemplateHint: "Variáveis: {title}, {site} e {description}",
		twitterCard: "Cartão Twitter/X",
		twitterSite: "Perfil do site no Twitter/X (@usuário)",
		ogSiteName: "Nome do site para Open Graph",
		defaultRobots: "Diretivas robots padrão",
		defaultRobotsHint: "Aplicado quando o conteúdo não define um valor",
		defaultChoice: "Automático",
		disableArticle: "Sem schema de artigo",
		pageType: "Tipo de página no Schema.org",
		articleType: "Tipo de artigo no Schema.org",
		aioTitle: "Prontidão do conteúdo para citações",
		passedChecks: "Verificações aprovadas",
		recommendedRange: "Recomendado",
		characters: "caracteres",
		checkResults: "Resultados da análise",
		suggestedMetadata: "Metadados sugeridos",
		summary: "Inclua um resumo inicial com pelo menos 12 palavras.",
		structure: "Use pelo menos dois subtítulos em ordem hierárquica.",
		sources: "Identifique as fontes com links externos.",
		specifics: "Inclua dados concretos, como números com unidade.",
		draftAnalyze: "Analisar alterações não salvas",
		draftLoaded: "A análise usa os campos de conteúdo do formulário. Slug e painel SEO usam os dados salvos.",
		noReport: "Nenhuma auditoria disponível.",
		publishMinimum: "Pontuação mínima para publicar ou agendar. Use 0 para desativar.",
		publishBlocked: "A pontuação de SEO está abaixo do mínimo configurado.",
		title: "Analisador de SEO",
		audit: "Auditoria de SEO",
		auditIntro: "Verifique títulos, descrições, links e texto alternativo nas coleções com SEO.",
		auditRun: "Executar auditoria",
		auditSaved: "Inclui as versões salvas de rascunhos.",
		auditEmptyHelp: "Execute a auditoria para gerar o primeiro relatório.",
		auditDate: "Gerada em (UTC)",
		auditCount: "Conteúdos analisados",
		auditAverage: "Pontuação média",
		auditMissing: "Descrições SEO ausentes",
		auditDuplicates: "Conteúdos com título duplicado",
		auditImages: "Imagens sem texto alternativo",
		auditPartial: "Resultado parcial: limite de 10 coleções e 20 conteúdos por coleção.",
		auditDetailsLimit: "Este relatório antigo não contém detalhes de todos os conteúdos; execute novamente a auditoria.",
		auditEdit: "Abrir no editor",
		auditAll: "Todos",
		auditNeedsWork: "Abaixo de 80",
		auditLow: "Abaixo de 50",
		auditHealth: "Pontuação geral de SEO",
		auditCollection: "Coleção",
		auditScore: "Pontuação",
		auditGrade: "Classificação",
		auditIssues: "Motivos do desconto",
		auditDetails: "Detalhes",
		auditNoMatches: "Nenhum conteúdo corresponde a este filtro.",
		auditNoIssues: "Todas as verificações passaram",
		auditShortTitle: "Título curto",
		auditLongTitle: "Título longo",
		auditNoDescription: "Sem meta descrição",
		auditShortDescription: "Descrição curta",
		auditLongDescription: "Descrição longa",
		auditEmptyBody: "Conteúdo vazio",
		auditShortBody: "Conteúdo curto",
		auditNoLinks: "Sem links",
		auditInvalidLinks: "Links inválidos",
		auditMatches: "Resultados no filtro",
		auditPage: "Página",
		auditPrevious: "Anterior",
		auditNext: "Próxima",
		saved: "Análise da última versão salva.",
		noEntry: "Salve o conteúdo para analisá-lo.",
		score: "Pontuação de SEO",
		titleCheck: "Título",
		description: "Meta descrição",
		content: "Conteúdo",
		headings: "Subtítulos",
		images: "Texto alternativo das imagens",
		link: "Links",
		slug: "Slug",
		indexing: "Indexação",
		keywordTitle: "Palavra-chave no título",
		keywordLabel: "Palavra-chave principal (opcional)",
		metaKeywordsLabel: "Palavras-chave SEO, separadas por vírgula (opcional)",
		metaKeywordsInvalid: "Informe palavras-chave SEO com até 500 caracteres.",
		saveRecheck: "Salvar e reanalisar",
		issues: "Erros / Avisos",
		reading: "Tempo de leitura",
		keywordInvalid: "Informe uma palavra-chave com até 200 caracteres.",
		keywordDescription: "Palavra-chave na descrição",
		keywordContent: "Palavra-chave no conteúdo",
		suggestedTitle: "Título sugerido",
		suggestedDescription: "Descrição sugerida",
		pass: "OK",
		warn: "Precisa melhorar",
		words: "palavras",
		empty: "Nenhuma imagem encontrada",
		titleHint: "Use entre 25 e 60 caracteres.",
		descHint: "Use entre 70 e 160 caracteres.",
		contentHint: "Considere um conteúdo com pelo menos 300 palavras.",
		headingsHint: "Organize o conteúdo com subtítulos.",
		imagesHint: "Adicione texto alternativo às imagens informativas.",
		linksHint: "Inclua links relevantes e corrija URLs inválidas.",
		slugHint: "Use um slug curto, com palavras separadas por hífens.",
		indexingHint: "A página está marcada como noindex; confirme se isso é intencional.",
		keywordTitleHint: "Considere incluir a palavra-chave no título.",
		keywordDescriptionHint: "Considere incluir a palavra-chave na descrição.",
		keywordContentHint: "Considere incluir a palavra-chave no conteúdo.",
		insufficient: "O conteúdo não pôde ser carregado."
	},
	en: {
		hierarchy: "Heading hierarchy",
		hierarchyHint: "Use one H1 and keep heading levels in order.",
		good: "Good",
		fair: "Fair",
		poor: "Needs improvement",
		details: "View checks",
		back: "Back to audit",
		disabledCollection: "This collection is outside the analysis scope.",
		settings: "Settings",
		schemaTitle: "Structured data (JSON-LD) and social metadata",
		schemaIntro: "Configure how search engines and social networks identify your site and display its pages.",
		browserTitle: "Browser tab title",
		browserHelp: "EmDash manages the browser title in site settings and each page’s SEO panel. The social title template only affects sharing.",
		searchTemplate: "Search URL (optional)",
		searchTemplateHint: "E.g. https://example.com/search?q={search_term_string}",
		homeLabel: "Home label (optional)",
		homeLabelHint: "E.g. Home (used in breadcrumbs)",
		saveSchema: "Save settings",
		structuredData: "Structured Data",
		singleLocationQuestion: "Does this company have just one location?",
		singleLocationYes: "Yes, one location",
		singleLocationNo: "No, multiple branches",
		headOffice: "Head office details",
		branchAdd: "Add branch",
		branchName: "Branch name",
		pageBranch: "Branch for this page",
		allBranches: "All branches (default)",
		gtmId: "Google Tag Manager ID",
		rybbitSiteId: "Rybbit site ID",
		rybbitUrl: "Rybbit URL",
		removedBranch: "Branch removed — select another option",
		branchLocation: "Location",
		branchSave: "Save branch",
		branchEdit: "Edit branch",
		branchCancel: "Cancel",
		branchRemove: "Remove branch",
		branchRemoveConfirm: "Remove this branch from the structured data?",
		branchSaved: "Branch saved.",
		branchRemoved: "Branch removed.",
		branchNameRequired: "Enter the branch name.",
		branchUnavailable: "The branch or location mode changed. Check the list and try again.",
		settingsConflict: "Settings changed while saving. Try again.",
		guide: "Guide",
		save: "Save",
		settingsSaved: "Settings saved.",
		invalidSettings: "Check the HTTP(S) URLs, limits and field values.",
		adminOnly: "Only administrators can change these settings.",
		organizationType: "Organization type",
		name: "Organization name",
		url: "Official URL",
		logo: "Logo URL",
		email: "Contact email",
		telephone: "Phone",
		contactsTitle: "Contacts",
		contactsIntro: "Add phone numbers, emails, and WhatsApp numbers for this location.",
		contactAdd: "+ Add contact",
		contactType: "Type",
		contactTypeTelephone: "Phone",
		contactTypeEmail: "Email",
		contactTypeWhatsapp: "WhatsApp",
		contactValue: "Number or email",
		contactLabel: "Department or label (optional)",
		contactLabelHint: "E.g. Sales, Support",
		contactRemove: "Remove",
		contactsEmpty: "No contacts added. Click the button above to add a phone, email, or WhatsApp number.",
		streetAddress: "Street address",
		addressLocality: "City",
		addressRegion: "State or region",
		postalCode: "Postal code",
		addressCountry: "Country",
		sameAs: "Social profile URLs, one per line",
		socialProfilesTitle: "Social profiles",
		socialProfilesIntro: "Add social media profiles for the head office or select a branch above to configure links for each location.",
		socialSelectUnit: "Select location / branch",
		headOfficeLabel: "Head office",
		socialSave: "Save social profiles",
		socialSavedFor: "Social profiles saved for",
		socialTwitter: "Twitter / X",
		socialTwitterHint: "Your Twitter/X username (e.g. @username) or URL",
		socialGitHub: "GitHub",
		socialGitHubHint: "Your GitHub username or URL",
		socialFacebook: "Facebook",
		socialFacebookHint: "Your Facebook page or profile username or URL",
		socialInstagram: "Instagram",
		socialInstagramHint: "Your Instagram username or URL",
		socialLinkedIn: "LinkedIn",
		socialLinkedInHint: "Your LinkedIn profile or company (e.g. company/name) or URL",
		socialYouTube: "YouTube",
		socialYouTubeHint: "Your YouTube channel ID or @handle or URL",
		otherSameAs: "Other social URLs (optional, one per line)",
		otherSameAsHint: "https://tiktok.com/@username",
		schemaEnabled: "Publish structured data",
		websiteEnabled: "Include the website (WebSite)",
		breadcrumbsEnabled: "Include breadcrumbs (BreadcrumbList)",
		faqEnabled: "Include frequently asked questions (FAQPage)",
		dailyAudit: "Run a daily audit at 03:00 UTC",
		collections: "Comma-separated collection slugs. Leave empty to audit collections with SEO.",
		titleMin: "Minimum title characters",
		titleMax: "Maximum title characters",
		descriptionMin: "Minimum description characters",
		descriptionMax: "Maximum description characters",
		wordsMin: "Minimum words",
		slugMax: "Maximum slug characters",
		titleTemplate: "Social title template",
		titleTemplateHint: "Variables: {title}, {site}, and {description}",
		twitterCard: "Twitter/X card",
		twitterSite: "Twitter/X site profile (@username)",
		ogSiteName: "Open Graph site name",
		defaultRobots: "Default robots directives",
		defaultRobotsHint: "Used when an entry defines none",
		defaultChoice: "Automatic",
		disableArticle: "No article schema",
		pageType: "Schema.org page type",
		articleType: "Schema.org article type",
		aioTitle: "Content citation readiness",
		passedChecks: "Passed checks",
		recommendedRange: "Use",
		characters: "characters",
		checkResults: "Check results",
		suggestedMetadata: "Suggested SEO metadata",
		summary: "Include an opening summary of at least 12 words.",
		structure: "Use at least two headings in hierarchical order.",
		sources: "Identify sources with external links.",
		specifics: "Include concrete data, such as numbers with units.",
		draftAnalyze: "Analyze unsaved changes",
		draftLoaded: "Analysis uses content fields from the form. The slug and SEO panel use saved values.",
		noReport: "No audit report available.",
		publishMinimum: "Minimum score to publish or schedule. Use 0 to disable.",
		publishBlocked: "The SEO score is below the configured minimum.",
		title: "SEO analyzer",
		audit: "SEO audit",
		auditIntro: "Check titles, descriptions, links, and alternative text in SEO-enabled collections.",
		auditRun: "Run audit",
		auditSaved: "Includes saved draft versions.",
		auditEmptyHelp: "Run the audit to generate the first report.",
		auditDate: "Generated at (UTC)",
		auditCount: "Items analyzed",
		auditAverage: "Average score",
		auditMissing: "Missing SEO descriptions",
		auditDuplicates: "Items with duplicate titles",
		auditImages: "Images without alternative text",
		auditPartial: "Partial result: limited to 10 collections and 20 items per collection.",
		auditDetailsLimit: "This older report does not contain details for every item; run the audit again.",
		auditEdit: "Open in editor",
		auditAll: "All",
		auditNeedsWork: "Below 80",
		auditLow: "Below 50",
		auditHealth: "Overall SEO score",
		auditCollection: "Collection",
		auditScore: "Score",
		auditGrade: "Grade",
		auditIssues: "Reasons for deduction",
		auditDetails: "Details",
		auditNoMatches: "No items match this filter.",
		auditNoIssues: "All checks passed",
		auditShortTitle: "Short title",
		auditLongTitle: "Long title",
		auditNoDescription: "No meta description",
		auditShortDescription: "Short description",
		auditLongDescription: "Long description",
		auditEmptyBody: "Empty body",
		auditShortBody: "Thin content",
		auditNoLinks: "No links",
		auditInvalidLinks: "Invalid links",
		auditMatches: "Matching items",
		auditPage: "Page",
		auditPrevious: "Previous",
		auditNext: "Next",
		saved: "Analyzing the last saved version.",
		noEntry: "Save the content to analyze it.",
		score: "SEO score",
		titleCheck: "Title",
		description: "Meta description",
		content: "Content",
		headings: "Headings",
		images: "Image alternative text",
		link: "Links",
		slug: "Slug",
		indexing: "Indexing",
		keywordTitle: "Keyword in title",
		keywordLabel: "Focus keyword (optional)",
		metaKeywordsLabel: "SEO keywords, separated by commas (optional)",
		metaKeywordsInvalid: "Enter SEO keywords of at most 500 characters.",
		saveRecheck: "Save & re-check",
		issues: "Errors / Warnings",
		reading: "Reading time",
		keywordInvalid: "Enter a keyword of at most 200 characters.",
		keywordDescription: "Keyword in description",
		keywordContent: "Keyword in content",
		suggestedTitle: "Suggested title",
		suggestedDescription: "Suggested description",
		pass: "OK",
		warn: "Needs improvement",
		words: "words",
		empty: "No images found",
		titleHint: "Use 25 to 60 characters.",
		descHint: "Use 70 to 160 characters.",
		contentHint: "Consider content with at least 300 words.",
		headingsHint: "Organize content using headings.",
		imagesHint: "Add alternative text to informative images.",
		linksHint: "Include relevant links and correct invalid URLs.",
		slugHint: "Use a short slug with words separated by hyphens.",
		indexingHint: "This page is marked noindex; check whether this is intentional.",
		keywordTitleHint: "Consider including the keyword in the title.",
		keywordDescriptionHint: "Consider including the keyword in the description.",
		keywordContentHint: "Consider including the keyword in the content.",
		insufficient: "The content could not be loaded."
	}
};

//#endregion
//#region src/core/contacts.ts
function extractContacts(details) {
	if (Array.isArray(details.contacts) && details.contacts.length > 0) return details.contacts;
	const entries = [];
	if (details.telephone?.trim()) entries.push({
		id: "legacy-telephone",
		type: "telephone",
		value: details.telephone.trim()
	});
	if (details.email?.trim()) entries.push({
		id: "legacy-email",
		type: "email",
		value: details.email.trim()
	});
	return entries;
}

//#endregion
//#region src/core/urls.ts
function httpUrl(value, base) {
	if (!value || /[\u0000-\u0020\\]/u.test(value)) return void 0;
	try {
		const url = new URL(value, base);
		if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url;
	} catch {
		return;
	}
}

//#endregion
//#region src/core/social.ts
function classifyUrl(href) {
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
function extractSocialProfiles(sameAs) {
	const profiles = {
		socialTwitter: "",
		socialGitHub: "",
		socialFacebook: "",
		socialInstagram: "",
		socialLinkedIn: "",
		socialYouTube: "",
		otherSameAs: ""
	};
	const extras = [];
	for (const token of (sameAs || "").split(/\s+/).filter(Boolean)) {
		const parsed = httpUrl(token)?.href;
		if (!parsed) continue;
		const network = classifyUrl(parsed);
		if (network && !profiles[network]) profiles[network] = parsed;
		else extras.push(parsed);
	}
	profiles.otherSameAs = extras.join("\n");
	return profiles;
}

//#endregion
//#region src/admin/react.tsx
function detectAdminBasePath() {
	if (typeof window === "undefined") return "";
	const idx = window.location.pathname.indexOf("/_emdash/admin");
	return idx > 0 ? window.location.pathname.slice(0, idx) : "";
}
function detectLocale() {
	if (typeof document === "undefined") return "pt-BR";
	return (document.documentElement.lang || navigator.language || "pt-BR").toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}
async function postJson(url, body) {
	const res = await fetch(url, {
		method: "POST",
		credentials: "include",
		headers: {
			"Content-Type": "application/json",
			"X-EmDash-Request": "1"
		},
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const parsed = await res.json();
	if (parsed && typeof parsed === "object" && "data" in parsed && parsed.data !== void 0) return parsed.data;
	return parsed;
}
function resolvePluginLinkTarget(target) {
	const base = detectAdminBasePath();
	if (target.kind === "plugin-page") return `${base}/_emdash/admin/plugins/seo-orclick${target.path.startsWith("/") ? target.path : `/${target.path}`}`;
	if (target.kind === "content") {
		const url = `${base}/_emdash/admin/content/${encodeURIComponent(target.collection)}/${encodeURIComponent(target.id)}`;
		return target.locale ? `${url}?locale=${encodeURIComponent(target.locale)}` : url;
	}
	if (target.kind === "plugin-settings") return `${base}/_emdash/admin/plugins-manager/seo-orclick/settings`;
	if (target.kind === "external") return target.url;
	return `${base}/_emdash/admin`;
}
const cardStyle = {
	background: "var(--color-kumo-base)",
	border: "1px solid var(--color-kumo-line)",
	borderRadius: "12px",
	padding: "20px"
};
const inputStyle = {
	width: "100%",
	background: "var(--color-kumo-control, var(--color-kumo-elevated))",
	border: "1px solid var(--color-kumo-line)",
	borderRadius: "8px",
	padding: "8px 12px",
	fontSize: "14px",
	color: "var(--text-color-kumo-default, inherit)",
	outline: "none"
};
const grid2Style = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
	gap: "16px"
};
const grid3Style = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
	gap: "16px"
};
const primaryBtnStyle = {
	background: "var(--color-kumo-brand)",
	color: "#ffffff",
	border: "none",
	borderRadius: "8px",
	padding: "8px 16px",
	fontSize: "14px",
	fontWeight: 500,
	cursor: "pointer"
};
const secondaryBtnStyle = {
	background: "var(--color-kumo-control, var(--color-kumo-elevated))",
	color: "var(--text-color-kumo-default, inherit)",
	border: "1px solid var(--color-kumo-line)",
	borderRadius: "8px",
	padding: "8px 14px",
	fontSize: "14px",
	fontWeight: 500,
	cursor: "pointer"
};
const dangerBtnStyle = {
	background: "var(--color-kumo-danger-tint, rgba(220, 38, 38, 0.14))",
	color: "var(--color-kumo-danger, #ef4444)",
	border: "1px solid var(--color-kumo-danger, rgba(220, 38, 38, 0.35))",
	borderRadius: "8px",
	padding: "8px 14px",
	fontSize: "14px",
	fontWeight: 500,
	cursor: "pointer"
};
function Field({ label, hint, fullWidth, children }) {
	return /* @__PURE__ */ jsxs("label", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "6px",
			...fullWidth ? { gridColumn: "1 / -1" } : {}
		},
		children: [
			/* @__PURE__ */ jsx("span", {
				style: {
					fontSize: "13px",
					fontWeight: 500
				},
				children: label
			}),
			children,
			hint ? /* @__PURE__ */ jsx("span", {
				style: {
					fontSize: "12px",
					color: "var(--text-color-kumo-subtle, #888)"
				},
				children: hint
			}) : null
		]
	});
}
function ToggleField({ label, checked, onChange }) {
	return /* @__PURE__ */ jsxs("label", {
		style: {
			display: "flex",
			alignItems: "center",
			gap: "10px",
			cursor: "pointer",
			fontSize: "14px"
		},
		children: [/* @__PURE__ */ jsx("input", {
			type: "checkbox",
			checked,
			onChange: (e) => onChange(e.target.checked),
			style: {
				width: "16px",
				height: "16px",
				accentColor: "var(--color-kumo-brand)"
			}
		}), /* @__PURE__ */ jsx("span", { children: label })]
	});
}
function SocialGridFields({ values, onChange, t }) {
	return /* @__PURE__ */ jsxs("div", {
		style: grid2Style,
		children: [[
			{
				key: "socialTwitter",
				label: t.socialTwitter,
				hint: t.socialTwitterHint
			},
			{
				key: "socialGitHub",
				label: t.socialGitHub,
				hint: t.socialGitHubHint
			},
			{
				key: "socialFacebook",
				label: t.socialFacebook,
				hint: t.socialFacebookHint
			},
			{
				key: "socialInstagram",
				label: t.socialInstagram,
				hint: t.socialInstagramHint
			},
			{
				key: "socialLinkedIn",
				label: t.socialLinkedIn,
				hint: t.socialLinkedInHint
			},
			{
				key: "socialYouTube",
				label: t.socialYouTube,
				hint: t.socialYouTubeHint
			}
		].map((item) => /* @__PURE__ */ jsx(Field, {
			label: item.label,
			hint: item.hint,
			children: /* @__PURE__ */ jsx("input", {
				type: "text",
				dir: "ltr",
				style: inputStyle,
				value: values[item.key],
				onChange: (e) => onChange(item.key, e.target.value)
			})
		}, item.key)), /* @__PURE__ */ jsx(Field, {
			label: t.otherSameAs,
			hint: t.otherSameAsHint,
			fullWidth: true,
			children: /* @__PURE__ */ jsx("textarea", {
				rows: 2,
				dir: "ltr",
				style: {
					...inputStyle,
					resize: "vertical"
				},
				value: values.otherSameAs,
				onChange: (e) => onChange("otherSameAs", e.target.value)
			})
		})]
	});
}
function newContactId() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `contact_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
function ContactsListEditor({ contacts, onChange, t }) {
	const addContact = (type = "telephone") => {
		onChange([...contacts, {
			id: newContactId(),
			type,
			value: "",
			label: ""
		}]);
	};
	const updateRow = (index, patch) => {
		onChange(contacts.map((row, idx) => idx === index ? {
			...row,
			...patch
		} : row));
	};
	const removeRow = (index) => {
		onChange(contacts.filter((_, idx) => idx !== index));
	};
	return /* @__PURE__ */ jsxs("div", {
		style: {
			borderTop: "1px solid var(--color-kumo-line)",
			paddingTop: "16px",
			display: "flex",
			flexDirection: "column",
			gap: "12px"
		},
		children: [/* @__PURE__ */ jsxs("div", {
			style: {
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "12px"
			},
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				style: {
					fontSize: "14px",
					fontWeight: 600,
					margin: 0
				},
				children: t.contactsTitle
			}), /* @__PURE__ */ jsx("p", {
				style: {
					fontSize: "12px",
					color: "var(--text-color-kumo-subtle, #888)",
					margin: "2px 0 0"
				},
				children: t.contactsIntro
			})] }), /* @__PURE__ */ jsx("button", {
				type: "button",
				style: secondaryBtnStyle,
				onClick: () => addContact("telephone"),
				children: t.contactAdd
			})]
		}), contacts.length === 0 ? /* @__PURE__ */ jsx("div", {
			style: {
				fontSize: "13px",
				color: "var(--text-color-kumo-subtle, #888)",
				border: "1px dashed var(--color-kumo-line)",
				borderRadius: "8px",
				padding: "12px"
			},
			children: t.contactsEmpty
		}) : /* @__PURE__ */ jsx("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: "10px"
			},
			children: contacts.map((contact, index) => /* @__PURE__ */ jsxs("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "minmax(140px, 160px) minmax(200px, 1fr) minmax(160px, 220px) auto",
					gap: "10px",
					alignItems: "end",
					border: "1px solid var(--color-kumo-line)",
					borderRadius: "10px",
					padding: "12px"
				},
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: t.contactType,
						children: /* @__PURE__ */ jsxs("select", {
							style: inputStyle,
							value: contact.type,
							onChange: (e) => updateRow(index, { type: e.target.value }),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "telephone",
									children: t.contactTypeTelephone
								}),
								/* @__PURE__ */ jsx("option", {
									value: "email",
									children: t.contactTypeEmail
								}),
								/* @__PURE__ */ jsx("option", {
									value: "whatsapp",
									children: t.contactTypeWhatsapp
								})
							]
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.contactValue,
						children: /* @__PURE__ */ jsx("input", {
							type: contact.type === "email" ? "email" : "text",
							dir: "ltr",
							style: inputStyle,
							value: contact.value,
							placeholder: contact.type === "email" ? "contato@empresa.com" : contact.type === "whatsapp" ? "+55 41 99999-0000" : "+55 41 3333-0000",
							onChange: (e) => updateRow(index, { value: e.target.value })
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.contactLabel,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: contact.label ?? "",
							placeholder: t.contactLabelHint,
							onChange: (e) => updateRow(index, { label: e.target.value })
						})
					}),
					/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("button", {
						type: "button",
						style: dangerBtnStyle,
						onClick: () => removeRow(index),
						children: t.contactRemove
					}) })
				]
			}, contact.id))
		})]
	});
}
function toOrgFormState(org, defaultType) {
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
		...social
	};
}
function OrganizationFieldsGrid({ state, onChange, orgTypes, isBranch, t }) {
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "20px"
		},
		children: [
			/* @__PURE__ */ jsxs("div", {
				style: grid3Style,
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: isBranch ? t.branchName : t.name,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: state.name,
							onChange: (e) => onChange("name", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.organizationType,
						children: /* @__PURE__ */ jsx("select", {
							style: inputStyle,
							value: state.organizationType,
							onChange: (e) => onChange("organizationType", e.target.value),
							children: orgTypes.map((type) => /* @__PURE__ */ jsx("option", {
								value: type,
								children: type
							}, type))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.url,
						children: /* @__PURE__ */ jsx("input", {
							type: "url",
							dir: "ltr",
							style: inputStyle,
							value: state.url,
							onChange: (e) => onChange("url", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.logo,
						children: /* @__PURE__ */ jsx("input", {
							type: "url",
							dir: "ltr",
							style: inputStyle,
							value: state.logo,
							onChange: (e) => onChange("logo", e.target.value)
						})
					})
				]
			}),
			/* @__PURE__ */ jsx(ContactsListEditor, {
				contacts: state.contacts,
				onChange: (next) => onChange("contacts", next),
				t
			}),
			/* @__PURE__ */ jsxs("div", {
				style: grid3Style,
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: t.streetAddress,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: state.streetAddress,
							onChange: (e) => onChange("streetAddress", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.addressLocality,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: state.addressLocality,
							onChange: (e) => onChange("addressLocality", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.addressRegion,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: state.addressRegion,
							onChange: (e) => onChange("addressRegion", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.postalCode,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							dir: "ltr",
							style: inputStyle,
							value: state.postalCode,
							onChange: (e) => onChange("postalCode", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: t.addressCountry,
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							style: inputStyle,
							value: state.addressCountry,
							onChange: (e) => onChange("addressCountry", e.target.value)
						})
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					borderTop: "1px solid var(--color-kumo-line)",
					paddingTop: "16px",
					display: "flex",
					flexDirection: "column",
					gap: "12px"
				},
				children: [/* @__PURE__ */ jsx("h3", {
					style: {
						fontSize: "14px",
						fontWeight: 600,
						margin: 0
					},
					children: t.socialProfilesTitle
				}), /* @__PURE__ */ jsx(SocialGridFields, {
					values: state,
					onChange: (key, value) => onChange(key, value),
					t
				})]
			})
		]
	});
}
function BlockTabView({ pageAction }) {
	const base = detectAdminBasePath();
	const [blocks, setBlocks] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const sendInteraction = useCallback(async (interaction) => {
		try {
			setError(null);
			const payload = await postJson(`${base}/_emdash/api/plugins/seo-orclick/admin`, {
				...interaction,
				page: "/dashboard"
			});
			const tabs = payload.blocks?.[0];
			if (tabs && tabs.type === "tab") {
				const panelIdx = pageAction === "nav_audit" ? 0 : 3;
				setBlocks(tabs.panels[panelIdx]?.blocks ?? []);
			} else if (Array.isArray(payload.blocks)) setBlocks(payload.blocks);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Erro ao carregar painel");
		} finally {
			setLoading(false);
		}
	}, [base, pageAction]);
	useEffect(() => {
		setLoading(true);
		sendInteraction({
			type: "block_action",
			action_id: pageAction
		});
	}, [pageAction, sendInteraction]);
	if (loading) return /* @__PURE__ */ jsx("div", {
		style: {
			...cardStyle,
			fontSize: "14px",
			color: "var(--text-color-kumo-subtle, #888)"
		},
		children: "Carregando..."
	});
	if (error) return /* @__PURE__ */ jsx("div", {
		style: {
			...cardStyle,
			color: "var(--color-kumo-danger, #ef4444)"
		},
		children: error
	});
	return /* @__PURE__ */ jsx(BlockRenderer, {
		blocks,
		onAction: (interaction) => void sendInteraction(interaction),
		resolveLinkTarget: resolvePluginLinkTarget
	});
}
function StructuredAndSocialView({ settings, options, t, onSaveAction, saving }) {
	const branches = settings.singleLocation ? [] : settings.branches;
	const [editingBranchId, setEditingBranchId] = useState(null);
	const [branchState, setBranchState] = useState(() => toOrgFormState({}, options.branchOrganizationTypes[0] ?? "LocalBusiness"));
	const [headState, setHeadState] = useState(() => toOrgFormState(settings, options.globalOrganizationTypes[0] ?? "Organization"));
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
		defaultRobots: settings.defaultRobots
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
			defaultRobots: settings.defaultRobots
		});
	}, [settings, options.globalOrganizationTypes]);
	const openBranchEditor = (branch) => {
		if (branch) {
			setEditingBranchId(branch.id);
			setBranchState(toOrgFormState(branch, options.branchOrganizationTypes[0] ?? "LocalBusiness"));
		} else {
			setEditingBranchId("new");
			setBranchState(toOrgFormState({}, options.branchOrganizationTypes[0] ?? "LocalBusiness"));
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "20px"
		},
		children: [/* @__PURE__ */ jsxs("div", {
			style: cardStyle,
			children: [/* @__PURE__ */ jsxs("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px"
				},
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					style: {
						fontSize: "16px",
						fontWeight: 600,
						margin: 0
					},
					children: t.singleLocationQuestion
				}), /* @__PURE__ */ jsx("p", {
					style: {
						fontSize: "13px",
						color: "var(--text-color-kumo-subtle, #888)",
						margin: "4px 0 0"
					},
					children: t.schemaIntro
				})] }), /* @__PURE__ */ jsxs("div", {
					style: {
						display: "flex",
						gap: "8px",
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: saving,
						style: settings.singleLocation ? primaryBtnStyle : secondaryBtnStyle,
						onClick: () => {
							setEditingBranchId(null);
							onSaveAction("use_single_location", {});
						},
						children: t.singleLocationYes
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: saving,
						style: !settings.singleLocation ? primaryBtnStyle : secondaryBtnStyle,
						onClick: () => void onSaveAction("use_multiple_locations", {}),
						children: t.singleLocationNo
					})]
				})]
			}), !settings.singleLocation ? /* @__PURE__ */ jsxs("div", {
				style: {
					marginTop: "20px",
					display: "flex",
					flexDirection: "column",
					gap: "16px"
				},
				children: [
					/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center"
						},
						children: [/* @__PURE__ */ jsxs("strong", {
							style: { fontSize: "14px" },
							children: [
								t.branchLocation,
								" (",
								branches.length,
								")"
							]
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							style: primaryBtnStyle,
							onClick: () => openBranchEditor(),
							children: t.branchAdd
						})]
					}),
					branches.length > 0 ? /* @__PURE__ */ jsx("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
							gap: "12px"
						},
						children: branches.map((branch) => /* @__PURE__ */ jsxs("div", {
							style: {
								border: "1px solid var(--color-kumo-line)",
								borderRadius: "10px",
								padding: "14px",
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								gap: "12px"
							},
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
								style: {
									fontWeight: 600,
									fontSize: "14px"
								},
								children: branch.name
							}), /* @__PURE__ */ jsx("div", {
								style: {
									fontSize: "12px",
									color: "var(--text-color-kumo-subtle, #888)"
								},
								children: [branch.addressLocality, branch.addressRegion].filter(Boolean).join(", ") || branch.organizationType
							})] }), /* @__PURE__ */ jsx("div", {
								style: {
									display: "flex",
									gap: "8px"
								},
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									style: secondaryBtnStyle,
									onClick: () => openBranchEditor(branch),
									children: t.branchEdit
								})
							})]
						}, branch.id))
					}) : null,
					editingBranchId ? /* @__PURE__ */ jsxs("form", {
						onSubmit: async (e) => {
							e.preventDefault();
							await onSaveAction("save_branch", {
								branchId: editingBranchId === "new" ? void 0 : editingBranchId,
								values: branchState
							});
							setEditingBranchId(null);
						},
						style: {
							borderTop: "1px solid var(--color-kumo-line)",
							paddingTop: "16px",
							display: "flex",
							flexDirection: "column",
							gap: "16px"
						},
						children: [
							/* @__PURE__ */ jsx("h3", {
								style: {
									fontSize: "15px",
									fontWeight: 600,
									margin: 0
								},
								children: editingBranchId === "new" ? t.branchAdd : t.branchEdit
							}),
							/* @__PURE__ */ jsx(OrganizationFieldsGrid, {
								state: branchState,
								onChange: (key, value) => setBranchState((prev) => ({
									...prev,
									[key]: value
								})),
								orgTypes: options.branchOrganizationTypes,
								isBranch: true,
								t
							}),
							/* @__PURE__ */ jsxs("div", {
								style: {
									display: "flex",
									gap: "8px",
									flexWrap: "wrap"
								},
								children: [
									/* @__PURE__ */ jsx("button", {
										type: "submit",
										disabled: saving,
										style: primaryBtnStyle,
										children: t.branchSave
									}),
									/* @__PURE__ */ jsx("button", {
										type: "button",
										style: secondaryBtnStyle,
										onClick: () => setEditingBranchId(null),
										children: t.branchCancel
									}),
									editingBranchId !== "new" ? /* @__PURE__ */ jsx("button", {
										type: "button",
										disabled: saving,
										style: dangerBtnStyle,
										onClick: async () => {
											if (typeof window !== "undefined" && !window.confirm(t.branchRemoveConfirm)) return;
											const targetId = editingBranchId;
											setEditingBranchId(null);
											await onSaveAction("remove_branch", { branchId: targetId });
										},
										children: t.branchRemove
									}) : null
								]
							})
						]
					}) : null
				]
			}) : null]
		}), /* @__PURE__ */ jsx("div", {
			style: cardStyle,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					onSaveAction("save_schema_settings", { values: {
						...headState,
						...schemaMeta
					} });
				},
				style: {
					display: "flex",
					flexDirection: "column",
					gap: "20px"
				},
				children: [
					/* @__PURE__ */ jsx("h2", {
						style: {
							fontSize: "16px",
							fontWeight: 600,
							margin: 0
						},
						children: t.headOffice
					}),
					/* @__PURE__ */ jsx(OrganizationFieldsGrid, {
						state: headState,
						onChange: (key, value) => setHeadState((prev) => ({
							...prev,
							[key]: value
						})),
						orgTypes: options.globalOrganizationTypes,
						t
					}),
					/* @__PURE__ */ jsxs("div", {
						style: {
							borderTop: "1px solid var(--color-kumo-line)",
							paddingTop: "16px",
							display: "flex",
							flexDirection: "column",
							gap: "16px"
						},
						children: [/* @__PURE__ */ jsxs("div", {
							style: grid2Style,
							children: [
								/* @__PURE__ */ jsx(ToggleField, {
									label: t.schemaEnabled,
									checked: schemaMeta.schemaEnabled,
									onChange: (v) => setSchemaMeta((p) => ({
										...p,
										schemaEnabled: v
									}))
								}),
								/* @__PURE__ */ jsx(ToggleField, {
									label: t.websiteEnabled,
									checked: schemaMeta.websiteEnabled,
									onChange: (v) => setSchemaMeta((p) => ({
										...p,
										websiteEnabled: v
									}))
								}),
								/* @__PURE__ */ jsx(ToggleField, {
									label: t.breadcrumbsEnabled,
									checked: schemaMeta.breadcrumbsEnabled,
									onChange: (v) => setSchemaMeta((p) => ({
										...p,
										breadcrumbsEnabled: v
									}))
								}),
								/* @__PURE__ */ jsx(ToggleField, {
									label: t.faqEnabled,
									checked: schemaMeta.faqEnabled,
									onChange: (v) => setSchemaMeta((p) => ({
										...p,
										faqEnabled: v
									}))
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							style: grid2Style,
							children: [
								/* @__PURE__ */ jsx(Field, {
									label: t.searchTemplate,
									hint: t.searchTemplateHint,
									children: /* @__PURE__ */ jsx("input", {
										type: "url",
										dir: "ltr",
										style: inputStyle,
										value: schemaMeta.searchTemplate,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											searchTemplate: e.target.value
										}))
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.homeLabel,
									hint: t.homeLabelHint,
									children: /* @__PURE__ */ jsx("input", {
										type: "text",
										style: inputStyle,
										value: schemaMeta.homeLabel,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											homeLabel: e.target.value
										}))
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.titleTemplate,
									hint: t.titleTemplateHint,
									children: /* @__PURE__ */ jsx("input", {
										type: "text",
										style: inputStyle,
										value: schemaMeta.titleTemplate,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											titleTemplate: e.target.value
										}))
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.ogSiteName,
									children: /* @__PURE__ */ jsx("input", {
										type: "text",
										style: inputStyle,
										value: schemaMeta.ogSiteName,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											ogSiteName: e.target.value
										}))
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.twitterCard,
									children: /* @__PURE__ */ jsxs("select", {
										style: inputStyle,
										value: schemaMeta.twitterCard,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											twitterCard: e.target.value
										})),
										children: [
											/* @__PURE__ */ jsx("option", {
												value: "auto",
												children: t.defaultChoice
											}),
											/* @__PURE__ */ jsx("option", {
												value: "summary",
												children: "summary"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "summary_large_image",
												children: "summary_large_image"
											})
										]
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.twitterSite,
									children: /* @__PURE__ */ jsx("input", {
										type: "text",
										dir: "ltr",
										style: inputStyle,
										value: schemaMeta.twitterSite,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											twitterSite: e.target.value
										}))
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: t.defaultRobots,
									hint: t.defaultRobotsHint,
									fullWidth: true,
									children: /* @__PURE__ */ jsx("input", {
										type: "text",
										dir: "ltr",
										style: inputStyle,
										value: schemaMeta.defaultRobots,
										onChange: (e) => setSchemaMeta((p) => ({
											...p,
											defaultRobots: e.target.value
										}))
									})
								})
							]
						})]
					}),
					/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("button", {
						type: "submit",
						disabled: saving,
						style: primaryBtnStyle,
						children: t.saveSchema
					}) })
				]
			})
		})]
	});
}
function SettingsLimitsView({ settings, t, onSaveAction, saving }) {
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
		rybbitUrl: settings.rybbitUrl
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
			rybbitUrl: settings.rybbitUrl
		});
	}, [settings]);
	return /* @__PURE__ */ jsx("div", {
		style: cardStyle,
		children: /* @__PURE__ */ jsxs("form", {
			onSubmit: (e) => {
				e.preventDefault();
				onSaveAction("save_settings", { values: form });
			},
			style: {
				display: "flex",
				flexDirection: "column",
				gap: "18px"
			},
			children: [
				/* @__PURE__ */ jsx("h2", {
					style: {
						fontSize: "16px",
						fontWeight: 600,
						margin: 0
					},
					children: t.settings
				}),
				/* @__PURE__ */ jsx("div", {
					style: grid2Style,
					children: [
						"gtmId",
						"rybbitSiteId",
						"rybbitUrl"
					].map((key) => /* @__PURE__ */ jsx(Field, {
						label: t[key],
						children: /* @__PURE__ */ jsx("input", {
							type: "text",
							dir: "ltr",
							style: inputStyle,
							value: form[key],
							onChange: (e) => setForm((p) => ({
								...p,
								[key]: e.target.value
							}))
						})
					}, key))
				}),
				/* @__PURE__ */ jsx(ToggleField, {
					label: t.dailyAudit,
					checked: form.dailyAudit,
					onChange: (v) => setForm((p) => ({
						...p,
						dailyAudit: v
					}))
				}),
				/* @__PURE__ */ jsxs("div", {
					style: grid2Style,
					children: [
						/* @__PURE__ */ jsx(Field, {
							label: t.titleMin,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.titleMin,
								onChange: (e) => setForm((p) => ({
									...p,
									titleMin: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.titleMax,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.titleMax,
								onChange: (e) => setForm((p) => ({
									...p,
									titleMax: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.descriptionMin,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.descriptionMin,
								onChange: (e) => setForm((p) => ({
									...p,
									descriptionMin: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.descriptionMax,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.descriptionMax,
								onChange: (e) => setForm((p) => ({
									...p,
									descriptionMax: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.wordsMin,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.wordsMin,
								onChange: (e) => setForm((p) => ({
									...p,
									wordsMin: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.slugMax,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 1,
								max: 5e3,
								style: inputStyle,
								value: form.slugMax,
								onChange: (e) => setForm((p) => ({
									...p,
									slugMax: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.publishMinimum,
							children: /* @__PURE__ */ jsx("input", {
								type: "number",
								min: 0,
								max: 100,
								style: inputStyle,
								value: form.publishMinimum,
								onChange: (e) => setForm((p) => ({
									...p,
									publishMinimum: Number(e.target.value)
								}))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							label: t.collections,
							children: /* @__PURE__ */ jsx("input", {
								type: "text",
								dir: "ltr",
								style: inputStyle,
								value: form.collections,
								onChange: (e) => setForm((p) => ({
									...p,
									collections: e.target.value
								}))
							})
						})
					]
				}),
				/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("button", {
					type: "submit",
					disabled: saving,
					style: primaryBtnStyle,
					children: t.save
				}) })
			]
		})
	});
}
function SeoOrclickDashboardPage() {
	const base = detectAdminBasePath();
	const [activeTab, setActiveTab] = useState("structured");
	const [data, setData] = useState(null);
	const [saving, setSaving] = useState(false);
	const [feedback, setFeedback] = useState(null);
	const t = messages[data?.locale ?? detectLocale()];
	const loadSettings = useCallback(async () => {
		setData(await postJson(`${base}/_emdash/api/plugins/seo-orclick/api/settings/read`, { locale: detectLocale() }));
	}, [base]);
	useEffect(() => {
		loadSettings();
	}, [loadSettings]);
	const handleSaveAction = useCallback(async (action, payload) => {
		setSaving(true);
		setFeedback(null);
		try {
			const res = await postJson(`${base}/_emdash/api/plugins/seo-orclick/api/settings/save`, {
				action,
				locale: detectLocale(),
				...payload
			});
			if (!res.ok) {
				setFeedback({
					kind: "err",
					text: res.error || t.invalidSettings
				});
				return;
			}
			if (res.settings) setData((prev) => prev ? {
				...prev,
				settings: res.settings
			} : prev);
			setFeedback({
				kind: "ok",
				text: res.message || t.settingsSaved
			});
		} catch (err) {
			setFeedback({
				kind: "err",
				text: err instanceof Error ? err.message : t.invalidSettings
			});
		} finally {
			setSaving(false);
		}
	}, [
		base,
		t.invalidSettings,
		t.settingsSaved
	]);
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "16px",
			maxWidth: "1100px"
		},
		children: [
			/* @__PURE__ */ jsx("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					gap: "8px",
					borderBottom: "1px solid var(--color-kumo-line)",
					paddingBottom: "10px"
				},
				children: [
					{
						id: "audit",
						label: t.audit
					},
					{
						id: "structured",
						label: t.structuredData
					},
					{
						id: "settings",
						label: t.settings
					},
					{
						id: "guide",
						label: t.guide
					}
				].map((tab) => /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => {
						setFeedback(null);
						setActiveTab(tab.id);
					},
					style: activeTab === tab.id ? primaryBtnStyle : secondaryBtnStyle,
					children: tab.label
				}, tab.id))
			}),
			feedback ? /* @__PURE__ */ jsx("div", {
				role: "status",
				style: {
					...cardStyle,
					padding: "12px 16px",
					borderColor: feedback.kind === "err" ? "var(--color-kumo-danger, #ef4444)" : "var(--color-kumo-brand)",
					color: feedback.kind === "err" ? "var(--color-kumo-danger, #ef4444)" : "var(--text-color-kumo-default, inherit)",
					fontSize: "14px"
				},
				children: feedback.text
			}) : null,
			activeTab === "audit" ? /* @__PURE__ */ jsx(BlockTabView, { pageAction: "nav_audit" }) : null,
			activeTab === "guide" ? /* @__PURE__ */ jsx(BlockTabView, { pageAction: "nav_guide" }) : null,
			activeTab === "structured" ? !data ? /* @__PURE__ */ jsx("div", {
				style: cardStyle,
				children: "..."
			}) : !data.canConfigure ? /* @__PURE__ */ jsx("div", {
				style: cardStyle,
				children: t.adminOnly
			}) : /* @__PURE__ */ jsx(StructuredAndSocialView, {
				settings: data.settings,
				options: data.options,
				t,
				onSaveAction: handleSaveAction,
				saving
			}) : null,
			activeTab === "settings" ? !data ? /* @__PURE__ */ jsx("div", {
				style: cardStyle,
				children: "..."
			}) : !data.canConfigure ? /* @__PURE__ */ jsx("div", {
				style: cardStyle,
				children: t.adminOnly
			}) : /* @__PURE__ */ jsx(SettingsLimitsView, {
				settings: data.settings,
				t,
				onSaveAction: handleSaveAction,
				saving
			}) : null
		]
	});
}
function AuditSummaryWidget() {
	const base = detectAdminBasePath();
	const [blocks, setBlocks] = useState([]);
	useEffect(() => {
		postJson(`${base}/_emdash/api/plugins/seo-orclick/admin`, {
			type: "widget_load",
			page: "widget:audit-summary"
		}).then((res) => setBlocks(res.blocks ?? [])).catch(() => setBlocks([]));
	}, [base]);
	return /* @__PURE__ */ jsx(BlockRenderer, {
		blocks,
		onAction: () => {},
		resolveLinkTarget: resolvePluginLinkTarget
	});
}
function EditorSeoPanel({ collection, entry, locale, editorDraft }) {
	const base = detectAdminBasePath();
	const [blocks, setBlocks] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const url = `${base}/_emdash/api/plugins/seo-orclick/api/editor/analyze`;
	const sendInteraction = useCallback(async (interaction) => {
		try {
			setError(null);
			const draftSnapshot = interaction.type === "block_action" && interaction.action_id === "analyze_draft" ? editorDraft?.get?.()?.fields ?? editorDraft?.fields ?? {} : void 0;
			const mapped = interaction.type === "block_action" && interaction.action_id === "analyze_draft" ? {
				type: "block_action",
				action_id: "analyze_live_draft",
				value: draftSnapshot
			} : interaction;
			setBlocks((await postJson(url, {
				collection,
				id: entry.id,
				locale: locale ?? detectLocale(),
				interaction: mapped
			})).blocks ?? []);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Erro ao analisar SEO");
		} finally {
			setLoading(false);
		}
	}, [
		collection,
		editorDraft,
		entry.id,
		locale,
		url
	]);
	useEffect(() => {
		setLoading(true);
		sendInteraction({ type: "panel_load" });
	}, [sendInteraction]);
	if (loading) return /* @__PURE__ */ jsx("div", {
		style: {
			fontSize: "13px",
			color: "var(--text-color-kumo-subtle, #888)"
		},
		children: "..."
	});
	if (error) return /* @__PURE__ */ jsx("div", {
		style: {
			fontSize: "13px",
			color: "var(--color-kumo-danger, #ef4444)"
		},
		children: error
	});
	return /* @__PURE__ */ jsx(BlockRenderer, {
		blocks,
		onAction: (interaction) => void sendInteraction(interaction),
		resolveLinkTarget: resolvePluginLinkTarget
	});
}
const pages = { "/dashboard": SeoOrclickDashboardPage };
const widgets = { "audit-summary": AuditSummaryWidget };
const contentEditorPanels = [{
	id: "seo-analyzer",
	title: "SEO Orclick",
	collections: ["pages", "posts"],
	order: 10,
	component: EditorSeoPanel
}];

//#endregion
export { contentEditorPanels, pages, widgets };