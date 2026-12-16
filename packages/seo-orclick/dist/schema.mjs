import { A as authorSchema, C as toJsonLdString, D as buildFaqSchema, E as JsonLd, M as articleTypes, N as resolveWebPageType, O as buildWebsiteSchema, P as webPageTypes, S as softwareApp, T as webSite, _ as recipe, a as course, b as service, c as howTo, d as jobPosting, f as localBusiness, g as product, h as person, i as breadcrumbList, j as buildWebPageSchema, k as postSchema, l as imageObject, m as organization, n as blogPosting, o as event, p as newsArticle, r as brand, s as faqPage, t as article, u as itemList, v as review, w as videoObject, x as siteNavigationElement, y as schemaGraph } from "./builders-CPklAbrV.mjs";

//#region src/schema/validation.ts
/**
* Validate one or more schema objects against Google Rich Results requirements.
* When an array is passed, each object is validated and all issues are merged.
*/
function validateSchema(schema) {
	if (Array.isArray(schema)) {
		const allIssues = [];
		for (const s of schema) {
			const result = validateSchema(s);
			allIssues.push(...result.issues);
		}
		return {
			valid: allIssues.filter((i) => i.severity === "error").length === 0,
			issues: allIssues
		};
	}
	const issues = [];
	const obj = schema;
	switch (obj["@type"]) {
		case "Article":
		case "BlogPosting":
		case "NewsArticle":
		case "TechArticle":
			validateArticle(obj, issues);
			break;
		case "Product":
			validateProduct(obj, issues);
			break;
		case "FAQPage":
			validateFAQPage(obj, issues);
			break;
		case "BreadcrumbList":
			validateBreadcrumbList(obj, issues);
			break;
		case "Event":
		case "MusicEvent":
		case "BusinessEvent":
		case "EducationEvent":
			validateEvent(obj, issues);
			break;
		case "Recipe":
			validateRecipe(obj, issues);
			break;
		case "VideoObject":
			validateVideoObject(obj, issues);
			break;
		case "JobPosting":
			validateJobPosting(obj, issues);
			break;
		case "LocalBusiness":
		case "Restaurant":
		case "Store":
			validateLocalBusiness(obj, issues);
			break;
		case "MedicalBusiness":
		case "MedicalOrganization":
			recommendField(obj, "name", issues);
			recommendField(obj, "url", issues);
			break;
		case "Course":
			validateCourse(obj, issues);
			break;
	}
	return {
		valid: issues.filter((i) => i.severity === "error").length === 0,
		issues
	};
}
/** Check Google's LocalBusiness rich-result fields when that feature is intended.
* A virtual medical business or an organization need not qualify for this feature.
*/
function validateLocalBusinessRichResult(schema) {
	const issues = [];
	validateLocalBusiness(schema, issues);
	return {
		valid: !issues.some((issue) => issue.severity === "error"),
		issues
	};
}
function requireField(obj, field, issues) {
	if (obj[field] === void 0 || obj[field] === null || obj[field] === "") issues.push({
		severity: "error",
		field,
		message: `Required field "${field}" is missing.`
	});
}
function recommendField(obj, field, issues) {
	if (obj[field] === void 0 || obj[field] === null || obj[field] === "") issues.push({
		severity: "warning",
		field,
		message: `Recommended field "${field}" is missing.`
	});
}
function validateArticle(schema, issues) {
	requireField(schema, "headline", issues);
	requireField(schema, "author", issues);
	requireField(schema, "datePublished", issues);
	recommendField(schema, "image", issues);
	recommendField(schema, "dateModified", issues);
	recommendField(schema, "publisher", issues);
	recommendField(schema, "mainEntityOfPage", issues);
	if (typeof schema.headline === "string" && schema.headline.length > 110) issues.push({
		severity: "warning",
		field: "headline",
		message: "Headline should be under 110 characters for Google Rich Results."
	});
}
function validateProduct(schema, issues) {
	requireField(schema, "name", issues);
	recommendField(schema, "image", issues);
	recommendField(schema, "description", issues);
	recommendField(schema, "offers", issues);
	recommendField(schema, "aggregateRating", issues);
	recommendField(schema, "brand", issues);
	recommendField(schema, "sku", issues);
}
function validateFAQPage(schema, issues) {
	const mainEntity = schema.mainEntity;
	if (!mainEntity || !Array.isArray(mainEntity) || mainEntity.length === 0) {
		issues.push({
			severity: "error",
			field: "mainEntity",
			message: "FAQPage requires at least one Question in mainEntity."
		});
		return;
	}
	for (let i = 0; i < mainEntity.length; i++) {
		const q = mainEntity[i];
		if (!q.name) issues.push({
			severity: "error",
			field: `mainEntity[${i}].name`,
			message: `Question ${i + 1} is missing "name" (the question text).`
		});
		if (!q.acceptedAnswer?.text) issues.push({
			severity: "error",
			field: `mainEntity[${i}].acceptedAnswer.text`,
			message: `Question ${i + 1} is missing an answer text.`
		});
	}
}
function validateBreadcrumbList(schema, issues) {
	const items = schema.itemListElement;
	if (!items || !Array.isArray(items) || items.length === 0) issues.push({
		severity: "error",
		field: "itemListElement",
		message: "BreadcrumbList requires at least one ListItem."
	});
}
function validateEvent(schema, issues) {
	requireField(schema, "name", issues);
	requireField(schema, "startDate", issues);
	requireField(schema, "location", issues);
	recommendField(schema, "description", issues);
	recommendField(schema, "image", issues);
	recommendField(schema, "offers", issues);
	recommendField(schema, "organizer", issues);
}
function validateRecipe(schema, issues) {
	requireField(schema, "name", issues);
	requireField(schema, "image", issues);
	requireField(schema, "recipeIngredient", issues);
	requireField(schema, "recipeInstructions", issues);
	recommendField(schema, "author", issues);
	recommendField(schema, "datePublished", issues);
	recommendField(schema, "description", issues);
	recommendField(schema, "prepTime", issues);
	recommendField(schema, "totalTime", issues);
}
function validateVideoObject(schema, issues) {
	requireField(schema, "name", issues);
	requireField(schema, "description", issues);
	requireField(schema, "thumbnailUrl", issues);
	requireField(schema, "uploadDate", issues);
	recommendField(schema, "contentUrl", issues);
	recommendField(schema, "duration", issues);
}
function validateJobPosting(schema, issues) {
	requireField(schema, "title", issues);
	requireField(schema, "description", issues);
	requireField(schema, "datePosted", issues);
	requireField(schema, "hiringOrganization", issues);
	recommendField(schema, "validThrough", issues);
	recommendField(schema, "employmentType", issues);
	recommendField(schema, "baseSalary", issues);
}
function validateLocalBusiness(schema, issues) {
	requireField(schema, "name", issues);
	requireField(schema, "address", issues);
	recommendField(schema, "telephone", issues);
	recommendField(schema, "openingHoursSpecification", issues);
	recommendField(schema, "image", issues);
	recommendField(schema, "url", issues);
	recommendField(schema, "geo", issues);
}
function validateCourse(schema, issues) {
	requireField(schema, "name", issues);
	requireField(schema, "description", issues);
	recommendField(schema, "provider", issues);
	recommendField(schema, "offers", issues);
}

//#endregion
//#region src/schema/schemas/about-page.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function buildAboutPageSchema(input) {
	return {
		...buildWebPageSchema(input),
		"@type": "AboutPage"
	};
}

//#endregion
//#region src/schema/schemas/aggregate-rating.ts
function buildAggregateRatingSchema(input) {
	return {
		"@type": "AggregateRating",
		ratingValue: input.ratingValue,
		reviewCount: input.reviewCount,
		...input.bestRating != null && { bestRating: input.bestRating },
		...input.worstRating != null && { worstRating: input.worstRating }
	};
}

//#endregion
//#region src/schema/schemas/blog.ts
function buildBlogSchema(input) {
	return {
		"@type": "Blog",
		"@id": `${input.url.replace(/\/$/, "")}#blog`,
		name: input.name,
		url: input.url,
		...input.description && { description: input.description },
		...input.publisher && { publisher: input.publisher },
		...input.inLanguage && { inLanguage: input.inLanguage }
	};
}

//#endregion
//#region src/schema/schemas/breadcrumbs.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function buildBreadcrumbSchema(slug, websiteUrl, names = []) {
	const base = websiteUrl.replace(/\/+$/, "");
	const segments = (slug ?? "").split("/").filter(Boolean);
	const pageUrl = segments.length ? `${base}/${segments.join("/")}` : `${base}/`;
	return {
		"@type": "BreadcrumbList",
		"@id": `${pageUrl}#breadcrumb`,
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: names[0] || "Home",
			item: `${base}/`
		}, ...segments.map((segment, index) => ({
			"@type": "ListItem",
			position: index + 2,
			name: names[index + 1] || segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
			item: `${base}/${segments.slice(0, index + 1).join("/")}`
		}))]
	};
}

//#endregion
//#region src/schema/schemas/collection-page.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function buildCollectionPageSchema(input) {
	return {
		...buildWebPageSchema(input),
		"@type": "CollectionPage"
	};
}

//#endregion
//#region src/schema/schemas/contact-page.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
function buildContactPageSchema(input) {
	return {
		...buildWebPageSchema(input),
		"@type": "ContactPage"
	};
}

//#endregion
//#region src/schema/schemas/image.ts
function buildImageSchema(input) {
	return {
		"@type": "ImageObject",
		contentUrl: input.url,
		...input.name && { name: input.name },
		...input.caption && { caption: input.caption },
		...input.width != null && { width: input.width },
		...input.height != null && { height: input.height }
	};
}

//#endregion
//#region src/schema/schemas/item-list.ts
function buildItemListSchema(input) {
	return {
		"@type": "ItemList",
		...input.id && { "@id": input.id },
		...input.name && { name: input.name },
		itemListElement: input.items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: item.url
		}))
	};
}

//#endregion
//#region src/schema/schemas/local-business.ts
function buildLocalBusinessSchema(input, type = "LocalBusiness") {
	const address = input.address && Object.fromEntries(Object.entries(input.address).filter(([, value]) => value != null && value !== ""));
	const profiles = (input.socialProfiles ?? []).flatMap((value) => {
		if (!value) return [];
		try {
			const url = new URL(value.trim());
			return ["http:", "https:"].includes(url.protocol) ? [url.href] : [];
		} catch {
			return [];
		}
	});
	const whatsappDigits = input.whatsapp?.replace(/\D/g, "") ?? "";
	return {
		"@type": type,
		"@id": input.id,
		name: input.name,
		url: input.url,
		...input.description && { description: input.description },
		...input.telephone && { telephone: input.telephone },
		...input.whatsapp && { contactPoint: {
			"@type": "ContactPoint",
			contactType: "customer service",
			telephone: input.whatsapp,
			...whatsappDigits.length >= 10 && whatsappDigits.length <= 15 && { url: `https://wa.me/${whatsappDigits}` }
		} },
		...input.email && { email: input.email },
		...input.image && { image: new URL(input.image, input.url).href },
		...address && Object.keys(address).length > 0 && { address: {
			"@type": "PostalAddress",
			...address
		} },
		...profiles.length && { sameAs: profiles },
		...input.parentOrganization && { parentOrganization: input.parentOrganization }
	};
}

//#endregion
//#region src/schema/schemas/nursing-home.ts
function buildNursingHomeSchema(input) {
	return buildLocalBusinessSchema(input, "NursingHome");
}

//#endregion
//#region src/schema/schemas/offer-catalog.ts
function buildOfferCatalogSchema(input) {
	return {
		"@type": "OfferCatalog",
		...input.id && { "@id": input.id },
		name: input.name,
		itemListElement: input.items.map((item) => ({
			"@type": "Offer",
			name: item.name,
			...item.url && { url: item.url },
			...item.itemOffered && { itemOffered: item.itemOffered }
		}))
	};
}

//#endregion
//#region src/schema/schemas/product.ts
function buildProductSchema(product) {
	const hasRange = product.priceMin != null && product.priceMax != null;
	return {
		"@type": "Product",
		name: product.name,
		url: product.url,
		...product.description && { description: product.description },
		...product.image && { image: product.image },
		...product.brand && { brand: {
			"@type": "Brand",
			name: product.brand
		} },
		...product.currency && (product.price != null || hasRange) && { offers: hasRange ? {
			"@type": "AggregateOffer",
			url: product.url,
			priceCurrency: product.currency,
			lowPrice: product.priceMin,
			highPrice: product.priceMax
		} : {
			"@type": "Offer",
			url: product.url,
			price: product.price,
			priceCurrency: product.currency
		} },
		...product.ratingValue != null && product.reviewCount != null && { aggregateRating: {
			"@type": "AggregateRating",
			ratingValue: product.ratingValue,
			reviewCount: product.reviewCount
		} }
	};
}

//#endregion
//#region src/schema/schemas/review.ts
function buildReviewSchema(input) {
	return {
		"@type": "Review",
		author: {
			"@type": "Person",
			name: input.author
		},
		reviewBody: input.reviewBody,
		reviewRating: {
			"@type": "Rating",
			ratingValue: input.ratingValue,
			...input.bestRating != null && { bestRating: input.bestRating },
			...input.worstRating != null && { worstRating: input.worstRating }
		},
		...input.itemReviewed && { itemReviewed: input.itemReviewed },
		...input.datePublished && { datePublished: input.datePublished }
	};
}

//#endregion
//#region src/schema/schemas/service.ts
function buildServiceSchema(service) {
	const hasRange = service.priceMin != null && service.priceMax != null;
	return {
		"@type": "Service",
		name: service.name,
		url: service.url,
		...service.id && { "@id": service.id },
		...service.serviceType && { serviceType: service.serviceType },
		...service.areaServed && { areaServed: {
			"@type": "Place",
			name: service.areaServed
		} },
		...service.availableChannel && { availableChannel: {
			"@type": "ServiceChannel",
			...service.availableChannel.serviceUrl && { serviceUrl: service.availableChannel.serviceUrl },
			...service.availableChannel.servicePhone && { servicePhone: {
				"@type": "ContactPoint",
				telephone: service.availableChannel.servicePhone
			} }
		} },
		...service.description && { description: service.description },
		...service.image && { image: service.image },
		...service.providerUrl && { provider: { "@id": service.providerUrl } },
		...service.currency && (service.price != null || hasRange) && { offers: hasRange ? {
			"@type": "AggregateOffer",
			url: service.url,
			priceCurrency: service.currency,
			lowPrice: service.priceMin,
			highPrice: service.priceMax
		} : {
			"@type": "Offer",
			url: service.url,
			price: service.price,
			priceCurrency: service.currency
		} }
	};
}

//#endregion
//#region src/schema/organizations/organization-types.ts
/** Organization types supported by this builder. */
const organizationTypes = [
	"Organization",
	"Airline",
	"Consortium",
	"Cooperative",
	"Corporation",
	"EducationalOrganization",
	"CollegeOrUniversity",
	"ElementarySchool",
	"HighSchool",
	"MiddleSchool",
	"Preschool",
	"School",
	"FundingScheme",
	"GovernmentOrganization",
	"LibrarySystem",
	"LocalBusiness",
	"AnimalShelter",
	"ArchiveOrganization",
	"AutomotiveBusiness",
	"ChildCare",
	"Dentist",
	"DryCleaningOrLaundry",
	"EmergencyService",
	"EmploymentAgency",
	"EntertainmentBusiness",
	"FinancialService",
	"FoodEstablishment",
	"GovernmentOffice",
	"HealthAndBeautyBusiness",
	"HomeAndConstructionBusiness",
	"InternetCafe",
	"LegalService",
	"Library",
	"LodgingBusiness",
	"MedicalBusiness",
	"ProfessionalService",
	"RadioStation",
	"RealEstateAgent",
	"RecyclingCenter",
	"SelfStorage",
	"ShoppingCenter",
	"SportsActivityLocation",
	"Store",
	"TelevisionStation",
	"TouristInformationCenter",
	"TravelAgency",
	"MedicalOrganization",
	"DiagnosticLab",
	"Hospital",
	"MedicalClinic",
	"Pharmacy",
	"Physician",
	"VeterinaryCare",
	"NGO",
	"NewsMediaOrganization",
	"OnlineBusiness",
	"OnlineStore",
	"PerformingGroup",
	"PoliticalParty",
	"Project",
	"FundingAgency",
	"ResearchProject",
	"ResearchOrganization",
	"SearchRescueOrganization",
	"SportsOrganization",
	"SportsTeam",
	"WorkersUnion"
];
/** Build a typed organization node without adding a JSON-LD context. */
function buildOrganization(type, props) {
	if (!organizationTypes.includes(type)) throw new TypeError(`Unsupported organization type: ${type}`);
	return {
		...props,
		"@type": type
	};
}
/** Construct a medical business with typed Schema.org properties and references. */
function medicalBusiness(props) {
	return {
		...props,
		"@type": "MedicalBusiness"
	};
}
function medicalOrganization(props) {
	return buildOrganization("MedicalOrganization", props);
}

//#endregion
//#region src/schema/organizations/airline.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Create an airline node with Schema.org boarding policy and IATA properties. */
function buildAirline(props) {
	return buildOrganization("Airline", props);
}

//#endregion
//#region src/schema/organizations/corporation.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Create a corporation node; tickerSymbol identifies its traded instrument. */
function buildCorporation(props) {
	return buildOrganization("Corporation", props);
}

//#endregion
//#region src/schema/organizations/educational-organization.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Create an educational organization with its alumni and opening hours. */
function buildEducationalOrganization(props) {
	return buildOrganization("EducationalOrganization", props);
}
const educationalInstitutionTypes = [
	"CollegeOrUniversity",
	"ElementarySchool",
	"HighSchool",
	"MiddleSchool",
	"Preschool",
	"School"
];
/** Create a more specific educational institution node. */
function buildEducationalInstitution(type, props) {
	if (!educationalInstitutionTypes.includes(type)) throw new TypeError(`Unsupported educational institution type: ${type}`);
	return buildOrganization(type, props);
}

//#endregion
//#region src/schema/organizations/local-business.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const localBusinessTypes = [
	"LocalBusiness",
	"AnimalShelter",
	"ArchiveOrganization",
	"AutomotiveBusiness",
	"ChildCare",
	"Dentist",
	"DryCleaningOrLaundry",
	"EmergencyService",
	"EmploymentAgency",
	"EntertainmentBusiness",
	"FinancialService",
	"FoodEstablishment",
	"GovernmentOffice",
	"HealthAndBeautyBusiness",
	"HomeAndConstructionBusiness",
	"InternetCafe",
	"LegalService",
	"Library",
	"LodgingBusiness",
	"MedicalBusiness",
	"ProfessionalService",
	"RadioStation",
	"RealEstateAgent",
	"RecyclingCenter",
	"SelfStorage",
	"ShoppingCenter",
	"SportsActivityLocation",
	"Store",
	"TelevisionStation",
	"TouristInformationCenter",
	"TravelAgency"
];
/** Create a local business or one of its listed Schema.org subtypes. */
function buildLocalBusiness(type, props) {
	if (!localBusinessTypes.includes(type)) throw new TypeError(`Unsupported local business type: ${type}`);
	return buildOrganization(type, props);
}

//#endregion
//#region src/schema/organizations/medical-organization.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const medicalOrganizationTypes = [
	"MedicalOrganization",
	"Dentist",
	"DiagnosticLab",
	"Hospital",
	"MedicalClinic",
	"Pharmacy",
	"Physician",
	"VeterinaryCare"
];
/** Create a medical organization or a supported subtype. */
function buildMedicalOrganization(type, props) {
	if (!medicalOrganizationTypes.includes(type)) throw new TypeError(`Unsupported medical organization type: ${type}`);
	return buildOrganization(type, props);
}

//#endregion
//#region src/schema/organizations/online-business.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const onlineBusinessTypes = ["OnlineBusiness", "OnlineStore"];
/** Create an online business or online store. */
function buildOnlineBusiness(type, props) {
	if (!onlineBusinessTypes.includes(type)) throw new TypeError(`Unsupported online business type: ${type}`);
	return buildOrganization(type, props);
}

//#endregion
//#region src/schema/organizations/performing-group.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Create a performing group node, suitable for use as an actor in an event or creative work. */
function buildPerformingGroup(props) {
	return buildOrganization("PerformingGroup", props);
}

//#endregion
//#region src/schema/organizations/project.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const projectTypes = [
	"Project",
	"FundingAgency",
	"ResearchProject"
];
/** Create a project or a supported project subtype. */
function buildProject(type, props) {
	if (!projectTypes.includes(type)) throw new TypeError(`Unsupported project type: ${type}`);
	return buildOrganization(type, props);
}

//#endregion
//#region src/schema/organizations/sports-organization.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
/** Create a sports organization with its sport and inherited organization properties. */
function buildSportsOrganization(props) {
	return buildOrganization("SportsOrganization", props);
}
/** Create a sports team, a more specific sports organization. */
function buildSportsTeam(props) {
	return buildOrganization("SportsTeam", props);
}

//#endregion
export { JsonLd, article, articleTypes, authorSchema, blogPosting, brand, breadcrumbList, buildAboutPageSchema, buildAggregateRatingSchema, buildAirline, buildBlogSchema, buildBreadcrumbSchema, buildCollectionPageSchema, buildContactPageSchema, buildCorporation, buildEducationalInstitution, buildEducationalOrganization, buildFaqSchema, buildImageSchema, buildItemListSchema, buildLocalBusiness, buildLocalBusinessSchema, buildMedicalOrganization, buildNursingHomeSchema, buildOfferCatalogSchema, buildOnlineBusiness, buildOrganization, buildPerformingGroup, buildProductSchema, buildProject, buildReviewSchema, buildServiceSchema, buildSportsOrganization, buildSportsTeam, buildWebPageSchema, buildWebsiteSchema, course, educationalInstitutionTypes, event, faqPage, howTo, imageObject, itemList, jobPosting, localBusiness, localBusinessTypes, medicalBusiness, medicalOrganization, medicalOrganizationTypes, newsArticle, onlineBusinessTypes, organization, organizationTypes, person, postSchema, product, projectTypes, recipe, resolveWebPageType, review, schemaGraph, service, siteNavigationElement, softwareApp, toJsonLdString, validateLocalBusinessRichResult, validateSchema, videoObject, webPageTypes, webSite };