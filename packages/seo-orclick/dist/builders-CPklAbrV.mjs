//#region src/schema/emdash/pages/types.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const webPageTypes = [
	"WebPage",
	"AboutPage",
	"CheckoutPage",
	"CollectionPage",
	"ContactPage",
	"FAQPage",
	"ImageGallery",
	"ItemPage",
	"MediaGallery",
	"MedicalWebPage",
	"ProfilePage",
	"QAPage",
	"RealEstateListing",
	"SearchResultsPage",
	"VideoGallery"
];
function resolveWebPageType(value) {
	switch (value) {
		case "about": return "AboutPage";
		case "contact": return "ContactPage";
		case "collection": return "CollectionPage";
		default: return webPageTypes.find((type) => type === value) ?? "WebPage";
	}
}

//#endregion
//#region src/schema/emdash/article/types.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const articleTypes = [
	"BlogPosting",
	"APIReference",
	"AdvertiserContentArticle",
	"AnalysisNewsArticle",
	"Article",
	"AskPublicNewsArticle",
	"BackgroundNewsArticle",
	"DiscussionForumPosting",
	"LiveBlogPosting",
	"MedicalScholarlyArticle",
	"NewsArticle",
	"OpinionNewsArticle",
	"Report",
	"ReportageNewsArticle",
	"ReviewNewsArticle",
	"SatiricalArticle",
	"ScholarlyArticle",
	"SocialMediaPosting",
	"TechArticle"
];

//#endregion
//#region src/schema/schemas/page.ts
function buildWebPageSchema(input) {
	return {
		"@type": "WebPage",
		"@id": `${input.url}#webpage`,
		url: input.url,
		name: input.title,
		...input.description && { description: input.description },
		...input.image && { image: new URL(input.image, input.url).href },
		...input.publisher && { publisher: { "@id": `${input.websiteUrl.replace(/\/$/, "")}/#organization` } },
		...input.inLanguage && { inLanguage: input.inLanguage },
		...input.isPartOf && { isPartOf: input.isPartOf },
		...input.breadcrumb && { breadcrumb: input.breadcrumb },
		...input.mainEntity && { mainEntity: input.mainEntity },
		...input.datePublished && { datePublished: input.datePublished },
		...input.dateModified && { dateModified: input.dateModified }
	};
}

//#endregion
//#region src/schema/schemas/author.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function authorSchema(author) {
	return {
		"@type": "Person",
		name: author.name,
		...author.url && { url: author.url },
		...author.image && { image: author.image },
		...author.description && { description: author.description }
	};
}

//#endregion
//#region src/schema/schemas/post.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function postSchema(post, url, websiteUrl, publisher = false, options = {}) {
	const article = post.article;
	const author = options.author ?? (article?.author?.name ? {
		name: article.author.name,
		url: article.author.url
	} : null);
	const language = article?.inLanguage || options.inLanguage;
	const keywords = article?.keywords?.filter((word) => word?.trim());
	return {
		"@type": articleTypes.find((type) => type === article?.schemaType) ?? "BlogPosting",
		"@id": `${url}#article`,
		headline: post.title,
		url,
		mainEntityOfPage: { "@id": `${url}#webpage` },
		...author && { author: authorSchema(author) },
		...language && { inLanguage: language },
		...article?.articleSection && { articleSection: article.articleSection },
		...keywords?.length && { keywords },
		...post.description && { description: post.description },
		...post.heroImage && { image: new URL(post.heroImage, url).href },
		...post.pubDate && { datePublished: post.pubDate },
		...post.updatedDate && { dateModified: post.updatedDate },
		...publisher && { publisher: { "@id": `${websiteUrl}/#organization` } }
	};
}

//#endregion
//#region src/schema/schemas/website.ts
function buildWebsiteSchema(input) {
	const base = input.url.replace(/\/$/, "");
	return {
		"@type": "WebSite",
		"@id": `${base}/#website`,
		url: `${base}/`,
		name: input.name,
		...input.description && { description: input.description },
		...input.inLanguage && { inLanguage: input.inLanguage },
		...input.searchTemplate && { potentialAction: {
			"@type": "SearchAction",
			target: {
				"@type": "EntryPoint",
				urlTemplate: input.searchTemplate
			},
			"query-input": "required name=search_term_string"
		} },
		...input.publisher && { publisher: { "@id": `${base}/#organization` } }
	};
}

//#endregion
//#region src/schema/schemas/faq.ts
function buildFaqSchema(items, slug, websiteUrl) {
	if (!items.length) return null;
	const segments = (slug ?? "").split("/").filter(Boolean);
	const base = websiteUrl.replace(/\/+$/, "");
	const fullUrl = segments.length ? `${base}/${segments.join("/")}` : `${base}/`;
	return {
		"@type": "FAQPage",
		"@id": `${fullUrl}#faq`,
		url: fullUrl,
		mainEntity: items.map((q) => ({
			"@type": "Question",
			name: q.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: q.answer
			}
		}))
	};
}

//#endregion
//#region src/schema/jsonld.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Serialize JSON-LD safely for inclusion in an HTML script element.
* Unicode escapes preserve the original values when JSON is parsed.
*/
function JsonLd(item, space) {
	return JSON.stringify(item, null, space).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

//#endregion
//#region src/schema/builders.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const CONTEXT = "https://schema.org";
/** Add @context to a schema object */
function withContext(schema) {
	return {
		"@context": CONTEXT,
		...schema
	};
}
/** Recursively strip `undefined` values from an object or array */
function cleanValue(value) {
	if (Array.isArray(value)) return value.map((item) => cleanValue(item));
	if (value !== null && typeof value === "object") {
		const result = {};
		for (const [key, val] of Object.entries(value)) if (val !== void 0) result[key] = cleanValue(val);
		return result;
	}
	return value;
}
/** Remove undefined values from an object (deep) */
function clean(obj) {
	return cleanValue(obj);
}
function article(props) {
	const { type = "Article", ...rest } = props;
	return withContext(clean({
		"@type": type,
		...rest
	}));
}
function blogPosting(props) {
	return article({
		...props,
		type: "BlogPosting"
	});
}
function newsArticle(props) {
	return article({
		...props,
		type: "NewsArticle"
	});
}
function product(props) {
	return withContext(clean({
		"@type": "Product",
		...props
	}));
}
function faqPage(questions) {
	const mainEntity = questions.map((q) => ({
		"@type": "Question",
		name: q.question,
		acceptedAnswer: {
			"@type": "Answer",
			text: q.answer
		}
	}));
	return withContext({
		"@type": "FAQPage",
		mainEntity
	});
}
function breadcrumbList(items) {
	return withContext({
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => clean({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: item.url
		}))
	});
}
function localBusiness(props) {
	const { type = "LocalBusiness", ...rest } = props;
	return withContext(clean({
		"@type": type,
		...rest
	}));
}
function organization(props) {
	return withContext(clean({
		"@type": "Organization",
		...props
	}));
}
function person(props) {
	return withContext(clean({
		"@type": "Person",
		...props
	}));
}
function event(props) {
	const { type = "Event", ...rest } = props;
	return withContext(clean({
		"@type": type,
		...rest
	}));
}
function recipe(props) {
	return withContext(clean({
		"@type": "Recipe",
		...props
	}));
}
function howTo(props) {
	return withContext(clean({
		"@type": "HowTo",
		...props
	}));
}
function videoObject(props) {
	return withContext(clean({
		"@type": "VideoObject",
		...props
	}));
}
function course(props) {
	return withContext(clean({
		"@type": "Course",
		...props
	}));
}
function jobPosting(props) {
	return withContext(clean({
		"@type": "JobPosting",
		...props
	}));
}
function softwareApp(props) {
	const { type = "SoftwareApplication", ...rest } = props;
	return withContext(clean({
		"@type": type,
		...rest
	}));
}
function webSite(props) {
	return withContext(clean({
		"@type": "WebSite",
		...props
	}));
}
function itemList(props) {
	return withContext(clean({
		"@type": "ItemList",
		...props
	}));
}
function review(props) {
	return withContext(clean({
		"@type": "Review",
		...props
	}));
}
function service(props) {
	return withContext(clean({
		"@type": "Service",
		...props
	}));
}
function brand(props) {
	return withContext(clean({
		"@type": "Brand",
		...props
	}));
}
function siteNavigationElement(props) {
	return withContext(clean({
		"@type": "SiteNavigationElement",
		...props
	}));
}
function imageObject(props) {
	return withContext(clean({
		"@type": "ImageObject",
		...props
	}));
}
/**
* Build a connected schema graph with multiple types.
*
* @example
* ```ts
* const graph = schemaGraph([
*   { '@type': 'WebSite', name: 'My Site', url: 'https://example.com' },
*   { '@type': 'Organization', name: 'My Org', url: 'https://example.com' },
* ]);
* ```
*/
function schemaGraph(schemas) {
	return {
		"@context": CONTEXT,
		"@graph": schemas
	};
}
/**
* Serialize a schema object to a JSON-LD string safe for use with
* `dangerouslySetInnerHTML` inside a `<script>` tag.
*
* HTML special characters (`<`, `>`, `&`) are escaped to their Unicode
* escape sequences so that a string value like `"<\/script>"` cannot
* prematurely close the script tag (XSS vector). The line-separator
* (U+2028) and paragraph-separator (U+2029) code points are also escaped,
* since they are valid inside JSON strings but are invalid raw in a script
* context and can break parsers that treat the content as JavaScript.
*/
function toJsonLdString(schema, pretty = false) {
	return JsonLd(schema, pretty ? 2 : void 0);
}

//#endregion
export { authorSchema as A, toJsonLdString as C, buildFaqSchema as D, JsonLd as E, articleTypes as M, resolveWebPageType as N, buildWebsiteSchema as O, webPageTypes as P, softwareApp as S, webSite as T, recipe as _, course as a, service as b, howTo as c, jobPosting as d, localBusiness as f, product as g, person as h, breadcrumbList as i, buildWebPageSchema as j, postSchema as k, imageObject as l, organization as m, blogPosting as n, event as o, newsArticle as p, brand as r, faqPage as s, article as t, itemList as u, review as v, videoObject as w, siteNavigationElement as x, schemaGraph as y };