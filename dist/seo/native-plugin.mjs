import { t as descriptor } from "../dist-dsTnlagN.mjs";
import { adaptSandboxEntry } from "emdash/internal/plugins/adapt-sandbox-entry";
import { z } from "zod";

//#region packages/seo-orclick/src/schema/emdash/vocabulary.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const organizationParents = {
	AccountingService: ["FinancialService"],
	AdultEntertainment: ["EntertainmentBusiness"],
	Airline: ["Organization"],
	AmusementPark: ["EntertainmentBusiness"],
	AnimalShelter: ["LocalBusiness"],
	ArchiveOrganization: ["LocalBusiness"],
	ArtGallery: ["EntertainmentBusiness"],
	Attorney: ["LegalService"],
	AutoBodyShop: ["AutomotiveBusiness"],
	AutoDealer: ["AutomotiveBusiness"],
	AutoPartsStore: ["AutomotiveBusiness", "Store"],
	AutoRental: ["AutomotiveBusiness"],
	AutoRepair: ["AutomotiveBusiness"],
	AutoWash: ["AutomotiveBusiness"],
	AutomatedTeller: ["FinancialService"],
	AutomotiveBusiness: ["LocalBusiness"],
	Bakery: ["FoodEstablishment"],
	BankOrCreditUnion: ["FinancialService"],
	BarOrPub: ["FoodEstablishment"],
	BeautySalon: ["HealthAndBeautyBusiness"],
	BedAndBreakfast: ["LodgingBusiness"],
	BikeStore: ["Store"],
	BookStore: ["Store"],
	BowlingAlley: ["SportsActivityLocation"],
	Brewery: ["FoodEstablishment"],
	CafeOrCoffeeShop: ["FoodEstablishment"],
	Campground: ["CivicStructure", "LodgingBusiness"],
	Casino: ["EntertainmentBusiness"],
	ChildCare: ["LocalBusiness"],
	ClothingStore: ["Store"],
	CollegeOrUniversity: ["EducationalOrganization"],
	ComedyClub: ["EntertainmentBusiness"],
	ComputerStore: ["Store"],
	Consortium: ["Organization"],
	ConvenienceStore: ["Store"],
	Cooperative: ["Organization"],
	Corporation: ["Organization"],
	CovidTestingFacility: ["MedicalClinic"],
	DanceGroup: ["PerformingGroup"],
	DaySpa: ["HealthAndBeautyBusiness"],
	Dentist: [
		"LocalBusiness",
		"MedicalBusiness",
		"MedicalOrganization"
	],
	DepartmentStore: ["Store"],
	DiagnosticLab: ["MedicalOrganization"],
	Distillery: ["FoodEstablishment"],
	DryCleaningOrLaundry: ["LocalBusiness"],
	EducationalOrganization: ["CivicStructure", "Organization"],
	Electrician: ["HomeAndConstructionBusiness"],
	ElectronicsStore: ["Store"],
	ElementarySchool: ["EducationalOrganization"],
	EmergencyService: ["LocalBusiness"],
	EmploymentAgency: ["LocalBusiness"],
	EntertainmentBusiness: ["LocalBusiness"],
	ExerciseGym: ["SportsActivityLocation"],
	FastFoodRestaurant: ["FoodEstablishment"],
	FinancialService: ["LocalBusiness"],
	FireStation: ["CivicStructure", "EmergencyService"],
	Florist: ["Store"],
	FoodEstablishment: ["LocalBusiness"],
	FundingAgency: ["Project"],
	FundingScheme: ["Organization"],
	FurnitureStore: ["Store"],
	GardenStore: ["Store"],
	GasStation: ["AutomotiveBusiness"],
	GeneralContractor: ["HomeAndConstructionBusiness"],
	GolfCourse: ["SportsActivityLocation"],
	GovernmentOffice: ["LocalBusiness"],
	GovernmentOrganization: ["Organization"],
	GroceryStore: ["Store"],
	HVACBusiness: ["HomeAndConstructionBusiness"],
	HairSalon: ["HealthAndBeautyBusiness"],
	HardwareStore: ["Store"],
	HealthAndBeautyBusiness: ["LocalBusiness"],
	HealthClub: ["HealthAndBeautyBusiness", "SportsActivityLocation"],
	HighSchool: ["EducationalOrganization"],
	HobbyShop: ["Store"],
	HomeAndConstructionBusiness: ["LocalBusiness"],
	HomeGoodsStore: ["Store"],
	Hospital: [
		"CivicStructure",
		"EmergencyService",
		"MedicalOrganization"
	],
	Hostel: ["LodgingBusiness"],
	Hotel: ["LodgingBusiness"],
	HousePainter: ["HomeAndConstructionBusiness"],
	IceCreamShop: ["FoodEstablishment"],
	IndividualPhysician: ["Physician"],
	InsuranceAgency: ["FinancialService"],
	InternetCafe: ["LocalBusiness"],
	JewelryStore: ["Store"],
	LegalService: ["LocalBusiness"],
	Library: ["LocalBusiness"],
	LibrarySystem: ["Organization"],
	LiquorStore: ["Store"],
	LocalBusiness: ["Organization", "Place"],
	Locksmith: ["HomeAndConstructionBusiness"],
	LodgingBusiness: ["LocalBusiness"],
	MedicalBusiness: ["LocalBusiness"],
	MedicalClinic: ["MedicalBusiness", "MedicalOrganization"],
	MedicalOrganization: ["Organization"],
	MensClothingStore: ["Store"],
	MiddleSchool: ["EducationalOrganization"],
	MobilePhoneStore: ["Store"],
	Motel: ["LodgingBusiness"],
	MotorcycleDealer: ["AutomotiveBusiness"],
	MotorcycleRepair: ["AutomotiveBusiness"],
	MovieRentalStore: ["Store"],
	MovieTheater: ["CivicStructure", "EntertainmentBusiness"],
	MovingCompany: ["HomeAndConstructionBusiness"],
	MusicGroup: ["PerformingGroup"],
	MusicStore: ["Store"],
	NGO: ["Organization"],
	NailSalon: ["HealthAndBeautyBusiness"],
	NewsMediaOrganization: ["Organization"],
	NightClub: ["EntertainmentBusiness"],
	Notary: ["LegalService"],
	OfficeEquipmentStore: ["Store"],
	OnlineBusiness: ["Organization"],
	OnlineMarketplace: ["OnlineStore"],
	OnlineStore: ["OnlineBusiness"],
	Optician: ["MedicalBusiness"],
	Organization: ["Thing"],
	OutletStore: ["Store"],
	PawnShop: ["Store"],
	PerformingGroup: ["Organization"],
	PetStore: ["Store"],
	Pharmacy: ["MedicalBusiness", "MedicalOrganization"],
	Physician: ["MedicalBusiness", "MedicalOrganization"],
	PhysiciansOffice: ["Physician"],
	Plumber: ["HomeAndConstructionBusiness"],
	PoliceStation: ["CivicStructure", "EmergencyService"],
	PoliticalParty: ["Organization"],
	PostOffice: ["GovernmentOffice"],
	Preschool: ["EducationalOrganization"],
	ProfessionalService: ["LocalBusiness"],
	Project: ["Organization"],
	PublicSwimmingPool: ["SportsActivityLocation"],
	RadioStation: ["LocalBusiness"],
	RealEstateAgent: ["LocalBusiness"],
	RecyclingCenter: ["LocalBusiness"],
	ResearchOrganization: ["Organization"],
	ResearchProject: ["Project"],
	Resort: ["LodgingBusiness"],
	Restaurant: ["FoodEstablishment"],
	RoofingContractor: ["HomeAndConstructionBusiness"],
	School: ["EducationalOrganization"],
	SearchRescueOrganization: ["Organization"],
	SelfStorage: ["LocalBusiness"],
	ShoeStore: ["Store"],
	ShoppingCenter: ["LocalBusiness"],
	SkiResort: ["Resort", "SportsActivityLocation"],
	SportingGoodsStore: ["Store"],
	SportsActivityLocation: ["LocalBusiness"],
	SportsClub: ["SportsActivityLocation"],
	SportsOrganization: ["Organization"],
	SportsTeam: ["SportsOrganization"],
	StadiumOrArena: ["CivicStructure", "SportsActivityLocation"],
	Store: ["LocalBusiness"],
	TattooParlor: ["HealthAndBeautyBusiness"],
	TelevisionStation: ["LocalBusiness"],
	TennisComplex: ["SportsActivityLocation"],
	TheaterGroup: ["PerformingGroup"],
	TireShop: ["Store"],
	TouristInformationCenter: ["LocalBusiness"],
	ToyStore: ["Store"],
	TravelAgency: ["LocalBusiness"],
	VacationRental: ["LodgingBusiness"],
	VeterinaryCare: ["MedicalOrganization"],
	WholesaleStore: ["Store"],
	Winery: ["FoodEstablishment"],
	WorkersUnion: ["Organization"]
};

//#endregion
//#region packages/seo-orclick/src/schema/emdash/organization.ts
/**
* Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
* SPDX-License-Identifier: AGPL-3.0-only
* See the LICENSE file for details.
*/
const globalOrganizationTypes = ["Organization", ...Object.keys(organizationParents).filter((type) => type !== "Organization")];
function isLocalBusiness(type) {
	return type === "LocalBusiness" || (organizationParents[type]?.some(isLocalBusiness) ?? false);
}
const branchOrganizationTypes = ["LocalBusiness", ...globalOrganizationTypes.filter((type) => type !== "LocalBusiness" && isLocalBusiness(type))];

//#endregion
//#region packages/seo-orclick/src/schema/emdash/pages/types.ts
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
//#region packages/seo-orclick/src/schema/emdash/article/types.ts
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
//#region packages/seo-orclick/src/core/contacts.ts
const contactChannels = [
	"telephone",
	"email",
	"whatsapp"
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isValidContactChannel(value) {
	return typeof value === "string" && contactChannels.includes(value);
}
function whatsappDigits(value) {
	return value.replace(/\D+/g, "");
}
function whatsappUrl(value) {
	const digits = whatsappDigits(value);
	return digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : void 0;
}
function normalizeContactEntry(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const record = raw;
	if (!isValidContactChannel(record.type)) return null;
	const value = typeof record.value === "string" ? record.value.trim() : "";
	if (!value || value.length > 200) return null;
	if (record.type === "email" && !EMAIL_RE.test(value)) return null;
	if ((record.type === "telephone" || record.type === "whatsapp") && whatsappDigits(value).length < 6) return null;
	const label = typeof record.label === "string" ? record.label.trim().slice(0, 100) : "";
	return {
		id: typeof record.id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(record.id) ? record.id : crypto.randomUUID(),
		type: record.type,
		value,
		...label ? { label } : {}
	};
}
function normalizeContactsList(raw) {
	if (raw === void 0) return null;
	if (!Array.isArray(raw) || raw.length > 50) return null;
	const list = [];
	const ids = /* @__PURE__ */ new Set();
	for (const item of raw) {
		const normalized = normalizeContactEntry(item);
		if (!normalized) return null;
		const id = ids.has(normalized.id) ? crypto.randomUUID() : normalized.id;
		ids.add(id);
		list.push({
			...normalized,
			id
		});
	}
	return list;
}

//#endregion
//#region packages/seo-orclick/src/core/urls.ts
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
//#region packages/seo-orclick/src/core/social.ts
const socialProfileKeys = [
	"socialTwitter",
	"socialGitHub",
	"socialFacebook",
	"socialInstagram",
	"socialLinkedIn",
	"socialYouTube"
];
const HANDLE_RE = /^[a-zA-Z0-9._-]+$/;
const PATH_HANDLE_RE = /^[a-zA-Z0-9._/@-]+$/;
function normalizeHandleUrl(network, trimmed) {
	if (!trimmed) return "";
	if (/^https?:\/\//i.test(trimmed)) return httpUrl(trimmed)?.href ?? null;
	if (trimmed.includes(":") || /\s/.test(trimmed)) return null;
	const clean = trimmed.replace(/^\/+/, "");
	if (!clean) return null;
	switch (network) {
		case "socialTwitter": {
			const handle = clean.replace(/^@+/, "");
			return HANDLE_RE.test(handle) ? `https://x.com/${handle}` : null;
		}
		case "socialGitHub": {
			const handle = clean.replace(/^@+/, "");
			return HANDLE_RE.test(handle) ? `https://github.com/${handle}` : null;
		}
		case "socialFacebook": {
			const handle = clean.replace(/^@+/, "");
			return PATH_HANDLE_RE.test(handle) ? `https://www.facebook.com/${handle}` : null;
		}
		case "socialInstagram": {
			const handle = clean.replace(/^@+/, "");
			return HANDLE_RE.test(handle) ? `https://www.instagram.com/${handle}` : null;
		}
		case "socialLinkedIn": {
			const handle = clean.replace(/^@+/, "");
			if (!PATH_HANDLE_RE.test(handle)) return null;
			if (/^(?:in|company|school|showcase)\//i.test(handle)) return `https://www.linkedin.com/${handle}`;
			return `https://www.linkedin.com/in/${handle}`;
		}
		case "socialYouTube":
			if (!PATH_HANDLE_RE.test(clean)) return null;
			if (clean.startsWith("@") || /^(?:channel|c|user)\//i.test(clean)) return `https://www.youtube.com/${clean}`;
			return `https://www.youtube.com/@${clean}`;
	}
}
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
function hasStructuredSocialKeys(values) {
	return socialProfileKeys.some((key) => key in values) || "otherSameAs" in values;
}
function mergeSocialProfiles(values, fallbackSameAs = "") {
	if (!hasStructuredSocialKeys(values)) {
		const raw = values.sameAs ?? fallbackSameAs;
		return typeof raw === "string" ? raw : null;
	}
	const urls = [];
	const seen = /* @__PURE__ */ new Set();
	for (const key of socialProfileKeys) {
		const raw = values[key] ?? "";
		if (typeof raw !== "string" || raw.length > 500) return null;
		const normalized = normalizeHandleUrl(key, raw.trim());
		if (normalized === null) return null;
		if (normalized && !seen.has(normalized)) {
			seen.add(normalized);
			urls.push(normalized);
		}
	}
	const extraRaw = values.otherSameAs ?? values.sameAs ?? "";
	if (typeof extraRaw !== "string" || extraRaw.length > 4e3) return null;
	for (const token of extraRaw.split(/\s+/).filter(Boolean)) {
		const parsed = httpUrl(token)?.href;
		if (!parsed) return null;
		if (!seen.has(parsed)) {
			seen.add(parsed);
			urls.push(parsed);
		}
	}
	return urls.join("\n");
}

//#endregion
//#region packages/seo-orclick/src/core/settings.ts
const defaultLimits = {
	titleMin: 25,
	titleMax: 60,
	descriptionMin: 70,
	descriptionMax: 160,
	wordsMin: 300,
	slugMax: 75
};
const settingsKey = "orclick:settings";
const organizationFields = [
	"name",
	"url",
	"logo",
	"email",
	"telephone",
	"streetAddress",
	"addressLocality",
	"addressRegion",
	"postalCode",
	"addressCountry",
	"sameAs"
];
const emptyOrganization = {
	organizationType: "Organization",
	name: "",
	url: "",
	logo: "",
	email: "",
	telephone: "",
	streetAddress: "",
	addressLocality: "",
	addressRegion: "",
	postalCode: "",
	addressCountry: "",
	sameAs: ""
};
const defaults = {
	...defaultLimits,
	...emptyOrganization,
	collections: "",
	singleLocation: true,
	branches: [],
	searchTemplate: "",
	homeLabel: "",
	schemaEnabled: true,
	websiteEnabled: true,
	breadcrumbsEnabled: true,
	faqEnabled: true,
	dailyAudit: false,
	publishMinimum: 0,
	titleTemplate: "",
	twitterCard: "",
	twitterSite: "",
	ogSiteName: "",
	defaultRobots: ""
};
function normalizeOrganization(values, branch = false) {
	const details = { ...emptyOrganization };
	const mergedSameAs = mergeSocialProfiles(values);
	if (mergedSameAs === null) return null;
	for (const key of organizationFields) {
		if (key === "sameAs") {
			if (mergedSameAs.length > 4e3) return null;
			details.sameAs = mergedSameAs.trim();
			continue;
		}
		const value = values[key] ?? "";
		if (typeof value !== "string" || value.length > 500) return null;
		details[key] = value.trim();
	}
	const type = values.organizationType ?? (branch ? "LocalBusiness" : "Organization");
	if (typeof type !== "string" || !(branch ? branchOrganizationTypes : globalOrganizationTypes).includes(type)) return null;
	let contacts;
	if (values.contacts !== void 0) {
		const parsedContacts = normalizeContactsList(values.contacts);
		if (parsedContacts === null) return null;
		contacts = parsedContacts;
		const firstEmail = parsedContacts.find((c) => c.type === "email");
		const firstPhone = parsedContacts.find((c) => c.type === "telephone") ?? parsedContacts.find((c) => c.type === "whatsapp");
		details.email = firstEmail?.value ?? "";
		details.telephone = firstPhone?.value ?? "";
	}
	if ([
		details.url,
		details.logo,
		...details.sameAs.split(/\s+/)
	].some((url) => url && !httpUrl(url))) return null;
	if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) return null;
	if (branch && !details.name) return null;
	return {
		...details,
		organizationType: type,
		...contacts && contacts.length > 0 ? { contacts } : {}
	};
}
function normalizeBranch(values) {
	if (typeof values.id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(values.id)) return null;
	const details = normalizeOrganization(values, true);
	return details && {
		...details,
		id: values.id
	};
}
function normalizeSettings(values) {
	const details = normalizeOrganization(values);
	if (!details) return null;
	const settings = {
		...defaults,
		...details
	};
	for (const key of Object.keys(defaultLimits)) {
		const value = values[key] ?? defaults[key];
		if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5e3) return null;
		settings[key] = value;
	}
	if (settings.titleMin > settings.titleMax || settings.descriptionMin > settings.descriptionMax) return null;
	for (const key of [
		"collections",
		"homeLabel",
		"searchTemplate",
		"titleTemplate",
		"twitterSite",
		"ogSiteName",
		"defaultRobots"
	]) {
		const value = values[key] ?? "";
		if (typeof value !== "string" || value.length > 500) return null;
		settings[key] = value.trim();
	}
	for (const key of [
		"schemaEnabled",
		"websiteEnabled",
		"breadcrumbsEnabled",
		"faqEnabled",
		"dailyAudit",
		"singleLocation"
	]) {
		if (values[key] !== void 0 && typeof values[key] !== "boolean") return null;
		if (typeof values[key] === "boolean") settings[key] = values[key];
	}
	if (values.branches !== void 0) {
		if (!Array.isArray(values.branches)) return null;
		const ids = /* @__PURE__ */ new Set();
		const branches = [];
		for (const value of values.branches) {
			if (!value || typeof value !== "object" || Array.isArray(value)) return null;
			const branch = normalizeBranch(value);
			if (!branch || ids.has(branch.id)) return null;
			ids.add(branch.id);
			branches.push(branch);
		}
		settings.branches = branches;
	}
	const minimum = values.publishMinimum ?? 0;
	if (typeof minimum !== "number" || !Number.isInteger(minimum) || minimum < 0 || minimum > 100) return null;
	settings.publishMinimum = minimum;
	if (settings.searchTemplate) {
		const target = httpUrl(settings.searchTemplate);
		if (!target || !target.search.includes("{search_term_string}") || settings.searchTemplate.split("{search_term_string}").length !== 2) return null;
	}
	const card = values.twitterCard === "auto" ? "" : values.twitterCard ?? "";
	if (card !== "" && card !== "summary" && card !== "summary_large_image") return null;
	settings.twitterCard = card;
	if (settings.twitterSite && !/^@[a-z0-9_]{1,15}$/i.test(settings.twitterSite)) return null;
	if (/[^\x20-\x7e]/.test(settings.defaultRobots)) return null;
	if (settings.collections && !settings.collections.split(/[\s,]+/).filter(Boolean).every((slug) => /^[a-z0-9_-]+$/.test(slug))) return null;
	return settings;
}
async function getSettings(ctx) {
	const values = await ctx.settings.get(settingsKey);
	return values ? normalizeSettings(values) ?? defaults : defaults;
}
async function updateSettings(ctx, change) {
	for (let attempt = 0; attempt < 3; attempt++) {
		const saved = await ctx.settings.getVersioned(settingsKey);
		const previous = saved ? normalizeSettings(saved.value) ?? defaults : defaults;
		const settings = change(previous);
		if (!settings) return { status: "invalid" };
		if ((await ctx.settings.compareAndSet(settingsKey, saved?.revision ?? null, settings)).applied) return {
			status: "saved",
			previous,
			settings
		};
	}
	return { status: "conflict" };
}
function includesCollection(settings, collection) {
	return !settings.collections || settings.collections.split(/[\s,]+/).includes(collection);
}

//#endregion
//#region packages/seo-orclick/src/admin/admin.ts
function checksBlocks(checks, t, limits) {
	const hints = {
		titleCheck: `${t.recommendedRange} ${limits.titleMin}–${limits.titleMax} ${t.characters}.`,
		description: `${t.recommendedRange} ${limits.descriptionMin}–${limits.descriptionMax} ${t.characters}.`,
		content: `${t.wordsMin}: ${limits.wordsMin}`,
		headings: t.headingsHint,
		hierarchy: t.hierarchyHint,
		images: t.imagesHint,
		link: t.linksHint,
		slug: `${t.slugHint} ${t.slugMax}: ${limits.slugMax}`,
		indexing: t.indexingHint,
		keywordTitle: t.keywordTitleHint,
		keywordDescription: t.keywordDescriptionHint,
		keywordContent: t.keywordContentHint
	};
	const alerts = checks.filter((check) => !check.passed).map(({ id, detail }) => ({
		type: "banner",
		variant: "alert",
		title: `${t[id]} · ${detail}`,
		description: hints[id]
	}));
	const passed = checks.filter((check) => check.passed);
	if (passed.length) alerts.push({
		type: "accordion",
		label: `${t.passedChecks} (${passed.length}/${checks.length})`,
		default_open: false,
		blocks: passed.map(({ id, detail }) => ({
			type: "section",
			text: `✓ ${t[id]} · ${detail}`
		}))
	});
	return alerts;
}
function select(action_id, label, initial_value, options) {
	return {
		type: "select",
		action_id,
		label,
		initial_value,
		options: options.map((value) => ({
			label: value,
			value
		}))
	};
}
function schemaForm(schema, t, keyword) {
	return {
		type: "form",
		block_id: "entry_schema",
		fields: [
			{
				type: "text_input",
				action_id: "keyword",
				label: t.keywordLabel,
				initial_value: keyword
			},
			select("pageType", t.pageType, schema?.pageType || "WebPage", [...webPageTypes]),
			{
				type: "select",
				action_id: "articleType",
				label: t.articleType,
				initial_value: schema?.articleType || "auto",
				options: [
					{
						label: t.defaultChoice,
						value: "auto"
					},
					{
						label: t.disableArticle,
						value: "none"
					},
					...articleTypes.map((value) => ({
						label: value,
						value
					}))
				]
			},
			{
				type: "toggle",
				action_id: "faqEnabled",
				label: t.faqEnabled,
				initial_value: schema?.faqEnabled !== false
			}
		],
		submit: {
			action_id: "save_schema",
			label: t.saveRecheck
		}
	};
}
const cronName = "daily-seo-audit";
async function syncSchedule(ctx, settings) {
	if (!ctx.cron) return;
	if (settings.dailyAudit) await ctx.cron.schedule(cronName, { schedule: "0 3 * * *" });
	else if ((await ctx.cron.list()).some((task) => task.name === cronName)) await ctx.cron.cancel(cronName);
}
const socialHintKeys = {
	socialTwitter: "socialTwitterHint",
	socialGitHub: "socialGitHubHint",
	socialFacebook: "socialFacebookHint",
	socialInstagram: "socialInstagramHint",
	socialLinkedIn: "socialLinkedInHint",
	socialYouTube: "socialYouTubeHint"
};
function socialProfileFields(sameAs, t, overrideValues) {
	const extracted = extractSocialProfiles(sameAs);
	const fields = socialProfileKeys.map((key) => ({
		type: "text_input",
		action_id: key,
		label: t[key],
		placeholder: t[socialHintKeys[key]],
		initial_value: typeof overrideValues?.[key] === "string" ? overrideValues[key] : extracted[key]
	}));
	fields.push({
		type: "text_input",
		action_id: "otherSameAs",
		label: t.otherSameAs,
		placeholder: t.otherSameAsHint,
		initial_value: typeof overrideValues?.otherSameAs === "string" ? overrideValues.otherSameAs : extracted.otherSameAs,
		multiline: true
	});
	return fields;
}
function organizationForm(values, t, branchFormId) {
	const types = branchFormId ? branchOrganizationTypes : globalOrganizationTypes;
	const type = typeof values.organizationType === "string" && types.includes(values.organizationType) ? values.organizationType : types[0];
	const fields = [];
	function toggle(key) {
		fields.push({
			type: "toggle",
			action_id: key,
			label: t[key],
			initial_value: values[key] === true
		});
	}
	if (!branchFormId) toggle("schemaEnabled");
	fields.push(select("organizationType", t.organizationType, type, types));
	for (const key of organizationFields) {
		const value = values[key];
		if (key === "sameAs") {
			fields.push(...socialProfileFields(typeof value === "string" ? value : "", t, values));
			continue;
		}
		fields.push({
			type: "text_input",
			action_id: key,
			label: branchFormId && key === "name" ? t.branchName : t[key],
			initial_value: typeof value === "string" ? value.slice(0, 500) : ""
		});
	}
	if (!branchFormId) {
		function text(key) {
			const value = values[key];
			fields.push({
				type: "text_input",
				action_id: key,
				label: t[key],
				initial_value: typeof value === "string" ? value : ""
			});
		}
		toggle("websiteEnabled");
		text("searchTemplate");
		toggle("breadcrumbsEnabled");
		text("homeLabel");
		toggle("faqEnabled");
		text("titleTemplate");
		text("ogSiteName");
		fields.push({
			type: "select",
			action_id: "twitterCard",
			label: t.twitterCard,
			initial_value: typeof values.twitterCard === "string" && values.twitterCard || "auto",
			options: [
				{
					label: t.defaultChoice,
					value: "auto"
				},
				{
					label: "summary",
					value: "summary"
				},
				{
					label: "summary_large_image",
					value: "summary_large_image"
				}
			]
		});
		text("twitterSite");
		text("defaultRobots");
	}
	return {
		type: "form",
		block_id: branchFormId ?? "orclick_schema",
		fields,
		submit: {
			action_id: branchFormId ? "save_branch" : "save_schema_settings",
			label: branchFormId ? t.branchSave : t.saveSchema
		}
	};
}
function settingsBlocks(settings, t, feedback) {
	const textFields = ["collections"];
	const fields = [
		{
			type: "toggle",
			action_id: "dailyAudit",
			label: t.dailyAudit,
			initial_value: settings.dailyAudit
		},
		...[...Object.keys(defaultLimits), "publishMinimum"].map((key) => ({
			type: "number_input",
			action_id: key,
			label: t[key],
			min: key === "publishMinimum" ? 0 : 1,
			max: key === "publishMinimum" ? 100 : 5e3,
			initial_value: settings[key]
		})),
		...textFields.map((key) => ({
			type: "text_input",
			action_id: key,
			label: t[key],
			initial_value: settings[key]
		}))
	];
	return [
		{
			type: "header",
			text: t.settings
		},
		...feedback ? [{
			type: "section",
			text: feedback
		}] : [],
		{
			type: "form",
			block_id: "orclick_settings",
			fields,
			submit: {
				action_id: "save_settings",
				label: t.save
			}
		}
	];
}

//#endregion
//#region packages/seo-orclick/src/analysis/analyzer.ts
const baseCheckIds = [
	"titleCheck",
	"description",
	"content",
	"headings",
	"hierarchy",
	"images",
	"link",
	"slug",
	"indexing"
];
const keywordCheckIds = [
	"keywordTitle",
	"keywordDescription",
	"keywordContent"
];
const textFields = new Set([
	"text",
	"body",
	"headline",
	"subheadline",
	"description",
	"answer",
	"question",
	"quote",
	"title",
	"name",
	"points",
	"features",
	"image_caption",
	"eyebrow",
	"label",
	"link_label",
	"primary_cta_label",
	"secondary_cta_label",
	"cta_label",
	"value",
	"author",
	"role",
	"company",
	"price",
	"period"
]);
const linkFields = new Set([
	"cta_url",
	"link_url",
	"eyebrow_url",
	"primary_cta_url",
	"secondary_cta_url"
]);
const imageFields = new Set([
	"image",
	"featured_image",
	"avatar",
	"logo"
]);
const marketingHeadings = {
	marketing_features: {
		field: "features",
		title: "title"
	},
	marketing_pricing: {
		field: "plans",
		title: "name"
	},
	marketing_contact: {
		field: "options",
		title: "title"
	}
};
const record = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const text = (value) => typeof value === "string" ? value.trim() : "";
const terms = (value) => value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
const hasNoIndex = (robots) => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(text(robots));
const gradeForScore = (score) => score >= 80 ? "good" : score >= 50 ? "fair" : "poor";
function analyze(data, seo, slug, limits = defaultLimits, siteUrl) {
	const meta = record(seo);
	const content = data.content ?? data.body;
	const hero = Array.isArray(content) ? content.map(record).find((block) => block._type === "marketing_hero") : void 0;
	const title = text(meta.title) || text(data.title) || text(hero?.headline);
	const description = text(meta.description) || text(data.excerpt) || text(hero?.subheadline);
	const texts = [];
	const headingLevels = [];
	const seen = /* @__PURE__ */ new Set();
	let images = 0;
	let missingAlt = 0;
	let links = 0;
	let invalidLinks = 0;
	let hasSource = false;
	let visited = 0;
	let openingParagraph = "";
	const site = httpUrl(siteUrl);
	function addLink(value) {
		if (/^(mailto|tel):[^\s]+$/i.test(value) || /^#[^\s]+$/.test(value)) links++;
		else if (httpUrl(value, site?.href ?? "https://orclick.invalid/")) {
			links++;
			const target = httpUrl(value);
			hasSource ||= !!target && target.origin !== site?.origin;
		} else invalidLinks++;
	}
	function walk(value, key = "", parent = "", depth = 0, fallbackAlt = "") {
		if (depth > 30 || ++visited > 2e4 || value == null) return;
		if (typeof value === "string") {
			if (textFields.has(key) && value.trim()) texts.push(value.slice(0, 1e4));
			if ((linkFields.has(key) || key === "href" || key === "url" && parent === "link") && value.trim()) addLink(value.trim());
			return;
		}
		if (typeof value !== "object" || seen.has(value)) return;
		seen.add(value);
		if (Array.isArray(value)) {
			for (const item of value) walk(item, key, parent, depth + 1, fallbackAlt);
			return;
		}
		const node = record(value);
		const type = text(node._type);
		if (type === "block" && Array.isArray(node.children)) {
			const children = node.children.map(record);
			const paragraph = children.map((child) => typeof child.text === "string" ? child.text : "").join("").trim();
			if (paragraph) texts.push(paragraph.slice(0, 1e4));
			if (!openingParagraph && (!node.style || node.style === "normal") && !node.listItem) openingParagraph = paragraph;
			const marks = new Set(children.flatMap((child) => Array.isArray(child.marks) ? child.marks : []));
			if (Array.isArray(node.markDefs)) {
				for (const mark of node.markDefs.map(record)) if (marks.has(mark._key)) walk(mark, "markDefs", type, depth + 1);
			}
			for (const child of children) if (typeof child.text !== "string") walk(child, "children", type, depth + 1);
		}
		if (type === "block" && /^h[1-6]$/.test(text(node.style))) headingLevels.push(Number(text(node.style)[1]));
		else if (type.startsWith("marketing_") && text(node.headline)) headingLevels.push(type === "marketing_hero" ? 1 : 2);
		const heading = marketingHeadings[type];
		if (heading) {
			const items = node[heading.field];
			if (Array.isArray(items)) {
				for (const item of items) if (text(record(item)[heading.title])) headingLevels.push(text(node.headline) || type === "marketing_features" ? 3 : 2);
			}
		}
		if (!(parent === "marketing_cta" && key === "image") && (type === "image" || imageFields.has(key)) && (text(node.src) || text(node.id) || text(node.url) || text(node.previewUrl) || text(record(node.asset)._ref))) {
			images++;
			if (!text(node.alt) && !fallbackAlt) missingAlt++;
		}
		for (const [field, child] of Object.entries(node)) {
			if (type === "block" && (field === "children" || field === "markDefs")) continue;
			walk(child, field, type, depth + 1, field === "logo" ? text(node.name) : "");
		}
	}
	walk(content);
	walk(data.featured_image, "featured_image");
	const body = texts.join(" ");
	const words = terms(body).length;
	const headings = headingLevels.filter((level) => level > 1).length;
	let previous = 1;
	let hierarchyIssues = 0;
	let hasH1 = !hero || !text(hero.headline);
	for (const level of headingLevels) {
		if (level > previous + 1 || level === 1 && (hasH1 || previous > 1)) hierarchyIssues++;
		hasH1 ||= level === 1;
		previous = level;
	}
	const keyword = text(data.focus_keyword);
	const normalized = (value) => terms(value.normalize("NFKC").toLowerCase()).join(" ");
	const containsKeyword = (value) => normalized(keyword) !== "" && ` ${normalized(value)} `.includes(` ${normalized(keyword)} `);
	const inRange = (value, min, max) => Array.from(value).length >= min && Array.from(value).length <= max;
	const noIndex = meta.noIndex === true || hasNoIndex(text(meta.robots) || limits.defaultRobots);
	const baseChecks = {
		titleCheck: {
			passed: inRange(title, limits.titleMin, limits.titleMax),
			detail: String(Array.from(title).length)
		},
		description: {
			passed: inRange(description, limits.descriptionMin, limits.descriptionMax),
			detail: String(Array.from(description).length)
		},
		content: {
			passed: words >= limits.wordsMin,
			detail: String(words)
		},
		headings: {
			passed: headings > 0,
			detail: String(headings)
		},
		hierarchy: {
			passed: hierarchyIssues === 0,
			detail: String(hierarchyIssues)
		},
		images: {
			passed: missingAlt === 0,
			detail: `${missingAlt}/${images}`
		},
		link: {
			passed: links > 0 && invalidLinks === 0,
			detail: invalidLinks ? `${links} / ${invalidLinks}` : String(links)
		},
		slug: {
			passed: !!slug && slug.length <= limits.slugMax && /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug),
			detail: slug || "—"
		},
		indexing: {
			passed: !noIndex,
			detail: noIndex ? "noindex" : "index"
		}
	};
	const checks = baseCheckIds.map((id) => ({
		id,
		...baseChecks[id]
	}));
	if (keyword) {
		const keywordValues = {
			keywordTitle: title,
			keywordDescription: description,
			keywordContent: body
		};
		checks.push(...keywordCheckIds.map((id) => ({
			id,
			passed: containsKeyword(keywordValues[id]),
			detail: keyword
		})));
	}
	const aio = {
		summary: terms(text(hero?.subheadline) || text(data.excerpt) || openingParagraph || text(data.body)).length >= 12,
		structure: headings >= 2 && hierarchyIssues === 0,
		sources: hasSource,
		specifics: /\d+(?:[,.]\d+)?\s?(?:%|\p{L}+)/u.test(body)
	};
	const score = Math.round(checks.filter((check) => check.passed).length / checks.length * 100);
	return {
		checks,
		score,
		grade: gradeForScore(score),
		metrics: {
			missingAlt,
			invalidLinks,
			readingMinutes: Math.ceil(words / 200)
		},
		aio,
		suggestions: {
			title: text(data.title) || text(hero?.headline),
			description: text(hero?.subheadline) || text(data.excerpt)
		}
	};
}

//#endregion
//#region packages/seo-orclick/src/analysis/entries.ts
function entryKey(kind, collection, id) {
	return `${kind}:${encodeURIComponent(collection)}:${encodeURIComponent(id)}`;
}
async function savedEntry(ctx, collection, entry, draft = true) {
	const revisionId = draft ? entry.draftRevisionId : entry.liveRevisionId;
	if (!revisionId || draft && revisionId === entry.liveRevisionId) return entry;
	const revision = await ctx.content?.getRevision?.(collection, entry.id, revisionId);
	if (!revision) return null;
	const fields = Object.fromEntries(Object.entries(revision.data).filter(([key]) => !key.startsWith("_")));
	const slug = revision.data._slug;
	return {
		...entry,
		data: draft ? {
			...entry.data,
			...fields
		} : fields,
		slug: draft && (typeof slug === "string" || slug === null) ? slug : entry.slug,
		updatedAt: revision.createdAt
	};
}
async function analyzeEntry(ctx, collection, entry, limits, draft = true) {
	const version = await savedEntry(ctx, collection, entry, draft);
	if (!version) return null;
	const keyword = await ctx.kv.get(entryKey("keyword", collection, entry.id));
	return analyze(keyword == null ? version.data : {
		...version.data,
		focus_keyword: keyword
	}, version.seo, version.slug, limits, ctx.site.url);
}

//#endregion
//#region packages/seo-orclick/src/analysis/audit.ts
const auditKey = "audit:last";
const collectionLimit = 10;
const entryLimit = 20;
async function runAudit(ctx) {
	const { schema, content } = ctx;
	if (!schema || !content) return null;
	const settings = await getSettings(ctx);
	const collections = (await schema.listCollections()).filter((item) => item.hasSeo && includesCollection(settings, item.slug));
	const entries = [];
	const titles = /* @__PURE__ */ new Map();
	const titleKeys = [];
	const startedAt = (/* @__PURE__ */ new Date()).toISOString();
	let missingAlt = 0;
	let partial = collections.length > collectionLimit;
	for (const collection of collections.slice(0, collectionLimit)) {
		const page = await content.list(collection.slug, { limit: entryLimit });
		partial ||= page.hasMore;
		const results = await Promise.all(page.items.map((entry) => analyzeEntry(ctx, collection.slug, entry, settings)));
		for (const [index, entry] of page.items.entries()) {
			const result = results[index];
			if (!result) {
				partial = true;
				continue;
			}
			const title = result.suggestions.title;
			const titleKey = (entry.seo?.title || title).trim().normalize("NFKC").toLowerCase();
			if (titleKey) titles.set(titleKey, (titles.get(titleKey) ?? 0) + 1);
			titleKeys.push(titleKey);
			missingAlt += result.metrics.missingAlt;
			entries.push({
				collection: collection.slug,
				label: collection.label,
				id: entry.id,
				locale: entry.locale,
				title: (title || entry.slug || entry.id).slice(0, 200),
				score: result.score,
				missingDescription: !entry.seo?.description?.trim(),
				missingAlt: result.metrics.missingAlt > 0,
				checks: result.checks
			});
		}
	}
	for (const [index, entry] of entries.entries()) entry.duplicate = (titles.get(titleKeys[index]) ?? 0) > 1;
	const report = {
		generatedAt: startedAt,
		count: entries.length,
		score: entries.length ? Math.round(entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length) : 0,
		missingDescriptions: entries.filter((entry) => entry.missingDescription).length,
		duplicates: entries.filter((entry) => entry.duplicate).length,
		missingAlt,
		partial,
		entries,
		limits: {
			titleMin: settings.titleMin,
			titleMax: settings.titleMax,
			descriptionMin: settings.descriptionMin,
			descriptionMax: settings.descriptionMax,
			wordsMin: settings.wordsMin,
			slugMax: settings.slugMax
		}
	};
	for (let attempt = 0; attempt < 2; attempt++) {
		const previous = await ctx.kv.getVersioned(auditKey);
		if (previous && previous.value.generatedAt >= startedAt) return previous.value;
		if ((await ctx.kv.compareAndSet(auditKey, previous?.revision ?? null, report)).applied) return report;
	}
	return await ctx.kv.get(auditKey) ?? report;
}

//#endregion
//#region packages/seo-orclick/src/admin/audit.ts
const pageSize = 20;
const filters = [
	{
		id: "all",
		label: "auditAll",
		matches: () => true
	},
	{
		id: "needs-work",
		label: "auditNeedsWork",
		matches: (entry) => gradeForScore(entry.score) !== "good"
	},
	{
		id: "low",
		label: "auditLow",
		matches: (entry) => gradeForScore(entry.score) === "poor"
	},
	{
		id: "description",
		label: "auditMissing",
		matches: (entry) => entry.missingDescription
	},
	{
		id: "images",
		label: "auditImages",
		matches: (entry) => entry.missingAlt
	},
	{
		id: "duplicate",
		label: "auditDuplicates",
		matches: (entry) => entry.duplicate
	}
];
function auditHeader(t) {
	return [{
		type: "header",
		text: t.audit
	}, {
		type: "section",
		text: t.auditIntro,
		accessory: {
			type: "button",
			action_id: "run_audit",
			label: t.auditRun,
			style: "primary"
		}
	}];
}
function editorLink(entry, label) {
	return {
		type: "link",
		label,
		target: {
			kind: "content",
			collection: entry.collection,
			id: entry.id,
			...entry.locale ? { locale: entry.locale } : {}
		}
	};
}
function issueLabel(check, limits, t) {
	const count = Number(check.detail);
	switch (check.id) {
		case "titleCheck":
			if (Number.isFinite(count)) return `${count < limits.titleMin ? t.auditShortTitle : t.auditLongTitle} (${count})`;
			break;
		case "description":
			if (count === 0) return t.auditNoDescription;
			if (Number.isFinite(count)) return `${count < limits.descriptionMin ? t.auditShortDescription : t.auditLongDescription} (${count})`;
			break;
		case "content":
			if (count === 0) return t.auditEmptyBody;
			if (Number.isFinite(count)) return `${t.auditShortBody} (${count} ${t.words})`;
			break;
		case "link": return count === 0 ? t.auditNoLinks : t.auditInvalidLinks;
	}
	return t[check.id];
}
function auditBlocks(report, t, filterId, page = 0) {
	const filter = filters.find(({ id }) => id === filterId) ?? filters[0];
	const filtered = report.entries.filter(filter.matches).sort((a, b) => a.score - b.score);
	const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const currentPage = Math.max(0, Math.min(page, pages - 1));
	const grades = {
		good: 0,
		fair: 0,
		poor: 0
	};
	for (const entry of report.entries) grades[gradeForScore(entry.score)]++;
	const limits = report.limits ?? defaultLimits;
	return [
		...auditHeader(t),
		{
			type: "stats",
			items: [
				{
					label: t.auditAverage,
					value: report.count ? `${report.score} / 100` : "—"
				},
				{
					label: t.auditCount,
					value: report.count,
					...report.count === report.entries.length && { description: `${t.good} ${grades.good} · ${t.fair} ${grades.fair} · ${t.poor} ${grades.poor}` }
				},
				{
					label: t.auditMissing,
					value: report.missingDescriptions
				},
				{
					label: t.auditDuplicates,
					value: report.duplicates
				}
			]
		},
		...report.count ? [{
			type: "meter",
			label: t.auditHealth,
			value: report.score,
			custom_value: `${report.score}%`
		}] : [],
		{
			type: "actions",
			elements: filters.map(({ id, label }) => ({
				type: "button",
				action_id: `audit_filter:${id}`,
				label: t[label],
				style: id === filter.id ? "primary" : "secondary"
			}))
		},
		{
			type: "table",
			block_id: "audit_results",
			page_action_id: "audit_table_page",
			empty_text: t.auditNoMatches,
			columns: [
				{
					key: "title",
					label: t.titleCheck
				},
				{
					key: "collection",
					label: t.auditCollection,
					format: "badge"
				},
				{
					key: "score",
					label: t.auditScore,
					format: "number"
				},
				{
					key: "grade",
					label: t.auditGrade,
					format: "badge"
				},
				{
					key: "issues",
					label: t.auditIssues
				},
				{
					key: "details",
					label: t.auditDetails,
					format: "element"
				}
			],
			rows: filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((entry) => {
				const issues = entry.checks?.filter(({ passed }) => !passed).map((check) => issueLabel(check, limits, t));
				const summary = issues?.length ? [...issues.slice(0, 3), ...issues.length > 3 ? [`+${issues.length - 3}`] : []].join(" · ") : issues ? t.auditNoIssues : "—";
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
						value: `${entry.collection}:${entry.id}`
					}
				};
			})
		},
		{
			type: "context",
			text: `${t.auditMatches}: ${filtered.length}${pages > 1 ? ` · ${t.auditPage}: ${currentPage + 1} / ${pages}` : ""}`
		},
		...pages > 1 ? [{
			type: "actions",
			elements: [...currentPage > 0 ? [{
				type: "button",
				label: t.auditPrevious,
				action_id: `audit_page:${filter.id}:${currentPage - 1}`
			}] : [], ...currentPage + 1 < pages ? [{
				type: "button",
				label: t.auditNext,
				action_id: `audit_page:${filter.id}:${currentPage + 1}`
			}] : []]
		}] : [],
		...report.partial ? [{
			type: "context",
			text: t.auditPartial
		}] : [],
		{
			type: "context",
			text: `${t.auditDate}: ${report.generatedAt} · ${t.auditImages}: ${report.missingAlt}. ${t.auditSaved}`
		}
	];
}
async function auditView(input, ctx, t) {
	const action = input.type === "block_action" && typeof input.action_id === "string" ? input.action_id : "";
	const report = (action === "run_audit" ? await runAudit(ctx) : null) ?? await ctx.kv.get(auditKey);
	if (!report) return [...auditHeader(t), {
		type: "empty",
		title: t.noReport,
		description: t.auditEmptyHelp
	}];
	const details = /^audit_detail:([a-z-]+):(\d{1,3})$/.exec(action);
	if (details) {
		const entry = report.entries.find(({ collection, id }) => `${collection}:${id}` === input.value);
		if (entry) return [
			{
				type: "actions",
				elements: [{
					type: "button",
					action_id: `audit_page:${details[1]}:${details[2]}`,
					label: t.back
				}, editorLink(entry, t.auditEdit)]
			},
			{
				type: "header",
				text: entry.title
			},
			{
				type: "context",
				text: `${entry.label} · ${entry.score}/100 · ${t[gradeForScore(entry.score)]}`
			},
			...entry.checks ? checksBlocks(entry.checks, t, report.limits ?? defaultLimits) : [{
				type: "section",
				text: t.auditDetailsLimit
			}]
		];
	}
	const page = /^audit_page:([a-z-]+):(\d{1,3})$/.exec(action);
	if (page) return auditBlocks(report, t, page[1], Number(page[2]));
	return auditBlocks(report, t, /^audit_filter:([a-z-]+)$/.exec(action)?.[1]);
}

//#endregion
//#region packages/seo-orclick/src/core/i18n.ts
const language = (locale) => locale?.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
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
//#region packages/seo-orclick/src/admin/guide.ts
const copy = {
	"pt-BR": {
		title: "Guia do SEO Orclick",
		start: "Primeiros passos",
		steps: "1. Execute a auditoria de SEO. 2. Abra Detalhes e priorize os conteúdos com menor nota. 3. Cadastre a organização e suas filiais em Dados estruturados.",
		whereTitle: "Onde configurar cada item",
		whereColumns: [
			"O que você quer configurar",
			"Recurso",
			"Onde encontrar"
		],
		rows: [
			[
				"Título da aba do navegador",
				"EmDash",
				"Use o título do site na página inicial ou o título do painel SEO no editor."
			],
			[
				"Meta descrição, imagem social, URL canônica e noindex",
				"EmDash",
				"Use o painel SEO de cada conteúdo no editor."
			],
			[
				"Sitemap, robots.txt e redirecionamentos",
				"EmDash",
				"Use os recursos nativos do EmDash e a tela Redirecionamentos."
			],
			[
				"Auditoria, descontos e títulos duplicados",
				"SEO Orclick",
				"Use a aba Auditoria de SEO e abra Detalhes para ver as verificações."
			],
			[
				"Organização, sede, filiais e JSON-LD",
				"SEO Orclick",
				"Use a aba Dados estruturados."
			],
			[
				"Palavra-chave, tipos Schema.org e sugestões",
				"SEO Orclick",
				"Abra o painel SEO Orclick no editor de um conteúdo salvo."
			],
			[
				"Limites, coleções, agendamento e nota mínima de publicação",
				"SEO Orclick",
				"Use a aba Configurações."
			],
			[
				"Títulos sociais e cartões Twitter/X",
				"SEO Orclick",
				"Use a aba Dados estruturados. Os dados do painel SEO de cada conteúdo têm precedência."
			]
		],
		scoreTitle: "Como a pontuação de SEO é calculada",
		scoreSummary: "A nota é a porcentagem de verificações aprovadas, arredondada ao inteiro mais próximo. Todas as verificações aplicáveis têm o mesmo peso. Os valores em pontos abaixo são aproximados.",
		scoreColumns: [
			"Verificação",
			"Sem palavra-chave",
			"Com palavra-chave",
			"Critério de aprovação"
		],
		faq: "Perguntas frequentes",
		questions: [
			["Por que o painel SEO não aparece no editor?", "Ative SEO nas configurações da coleção para disponibilizar o painel nativo. O painel SEO Orclick fica no editor de páginas e posts salvos e segue o escopo definido em Configurações."],
			["Onde altero o título da aba do navegador?", "Edite o título no painel SEO do conteúdo. Na página inicial, o título do site é usado quando o painel SEO está vazio. O modelo de título do Orclick é usado no compartilhamento social."],
			["Como cadastrar uma filial?", "Em Dados estruturados, selecione Não, possui filiais. Clique em Adicionar filial, preencha os dados da unidade e salve. A seção Dados da sede guarda os dados da organização principal."],
			["Como confiro o JSON-LD gerado?", "Abra uma página publicada, visualize seu código-fonte e procure por application/ld+json. Confira se as entidades do grafo correspondem aos dados salvos. O Orclick contribui com o grafo nas páginas públicas elegíveis."]
		],
		docs: "Documentação de SEO do EmDash"
	},
	en: {
		title: "SEO Orclick Guide",
		start: "Quick start",
		steps: "1. Run the SEO audit. 2. Open Details and prioritize entries with lower scores. 3. Set up your organization and its branches in Structured Data.",
		whereTitle: "Where to configure each item",
		whereColumns: [
			"What you want to configure",
			"Feature",
			"Where to find it"
		],
		rows: [
			[
				"Browser tab title",
				"EmDash",
				"Use the site title for the homepage or set a title in the editor’s SEO panel."
			],
			[
				"Meta description, social image, canonical URL, and noindex",
				"EmDash",
				"Use the SEO panel in each entry’s editor."
			],
			[
				"Sitemap, robots.txt, and redirects",
				"EmDash",
				"Use EmDash’s built-in SEO features and the Redirects screen."
			],
			[
				"Audit, deductions, and duplicate titles",
				"SEO Orclick",
				"Use the SEO audit tab and open Details to see the individual checks."
			],
			[
				"Organization, head office, branches, and JSON-LD",
				"SEO Orclick",
				"Use the Structured Data tab."
			],
			[
				"Focus keyword, Schema.org types, and suggestions",
				"SEO Orclick",
				"Open the SEO Orclick panel in a saved entry’s editor."
			],
			[
				"Limits, collections, scheduling, and minimum publish score",
				"SEO Orclick",
				"Use the Settings tab."
			],
			[
				"Social titles and Twitter/X cards",
				"SEO Orclick",
				"Use the Structured data tab. Values in each entry’s SEO panel take precedence."
			]
		],
		scoreTitle: "How the SEO score is calculated",
		scoreSummary: "The score is the percentage of passed checks, rounded to the nearest whole number. Each applicable check has equal weight. The point values below are approximate.",
		scoreColumns: [
			"Check",
			"Without keyword",
			"With keyword",
			"Pass criteria"
		],
		faq: "Frequently asked questions",
		questions: [
			["Why is the SEO panel missing in the editor?", "Enable SEO in the collection settings to add the built-in panel. The SEO Orclick panel appears in the editor for saved pages and posts within the scope selected in Settings."],
			["Where do I change the browser tab title?", "Edit the title in the entry’s SEO panel. The homepage uses the site title when its SEO panel is empty. Orclick’s title template is used for social sharing."],
			["How do I add a branch?", "In Structured Data, choose No, multiple branches. Select Add branch, enter the details, and save. Use Head office details for the parent organization."],
			["How do I check the generated JSON-LD?", "Open a published page, view its source, and search for application/ld+json. Check that the entities in the graph match the saved details. Orclick contributes the graph on eligible public pages."]
		],
		docs: "EmDash SEO documentation"
	}
};
function criteria(locale, limits) {
	const { titleMin, titleMax, descriptionMin, descriptionMax, wordsMin, slugMax } = limits;
	return locale === "pt-BR" ? {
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
		keywordContent: "Inclua a palavra-chave no conteúdo."
	} : {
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
		keywordContent: "Include the keyword in the content."
	};
}
function guideBlocks(locale, limits) {
	const t = copy[locale];
	const labels = messages[locale];
	const targets = criteria(locale, limits);
	const checkIds = [...baseCheckIds, ...keywordCheckIds];
	const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
	const baseWeight = `${format.format(100 / baseCheckIds.length)} pts`;
	const keywordWeight = `${format.format(100 / checkIds.length)} pts`;
	return [
		{
			type: "header",
			text: t.title
		},
		{
			type: "banner",
			variant: "default",
			title: t.start,
			description: t.steps
		},
		{
			type: "header",
			text: t.whereTitle
		},
		{
			type: "table",
			page_action_id: "guide_settings",
			columns: [
				{
					key: "item",
					label: t.whereColumns[0]
				},
				{
					key: "feature",
					label: t.whereColumns[1],
					format: "badge"
				},
				{
					key: "where",
					label: t.whereColumns[2]
				}
			],
			rows: t.rows.map(([item, feature, where]) => ({
				item,
				feature,
				where
			}))
		},
		{
			type: "header",
			text: t.scoreTitle
		},
		{
			type: "context",
			text: t.scoreSummary
		},
		{
			type: "table",
			page_action_id: "guide_score",
			columns: [
				{
					key: "check",
					label: t.scoreColumns[0]
				},
				{
					key: "baseWeight",
					label: t.scoreColumns[1]
				},
				{
					key: "keywordWeight",
					label: t.scoreColumns[2],
					format: "badge"
				},
				{
					key: "target",
					label: t.scoreColumns[3]
				}
			],
			rows: checkIds.map((id, index) => ({
				check: labels[id],
				baseWeight: index < baseCheckIds.length ? baseWeight : "—",
				keywordWeight,
				target: targets[id]
			}))
		},
		{
			type: "header",
			text: t.faq
		},
		...t.questions.map(([question, answer]) => ({
			type: "accordion",
			label: question,
			blocks: [{
				type: "section",
				text: answer
			}]
		})),
		{ type: "divider" },
		{
			type: "actions",
			elements: [{
				type: "link",
				label: t.docs,
				target: {
					kind: "external",
					url: "https://docs.emdashcms.com/guides/seo/"
				}
			}]
		}
	];
}

//#endregion
//#region packages/seo-orclick/src/schema/emdash/faq.ts
/** Extract visible FAQ entries from marketing repeaters and explicit FAQ blocks. */
function extractFaqItems(content) {
	const items = [];
	const seen = /* @__PURE__ */ new Set();
	function text(value) {
		if (typeof value === "string") return value.trim();
		if (Array.isArray(value)) return value.map(text).filter(Boolean).join(" ");
		if (!value || typeof value !== "object") return "";
		const node = value;
		if (typeof node.text === "string") return node.text.trim();
		return Array.isArray(node.children) ? node.children.map((child) => child && typeof child === "object" && typeof child.text === "string" ? child.text : "").join("").trim() : "";
	}
	function walk(value, depth) {
		if (!value || typeof value !== "object" || depth > 30 || seen.has(value)) return;
		seen.add(value);
		if (Array.isArray(value)) {
			let question = "";
			let paragraphs = [];
			const flush = () => {
				if (question && paragraphs.length) items.push({
					question,
					answer: paragraphs.join("\n\n")
				});
				question = "";
				paragraphs = [];
			};
			for (const item of value) {
				if (!item || typeof item !== "object" || Array.isArray(item) || item._type !== "block") {
					flush();
					continue;
				}
				const block = item;
				const valueText = text(block);
				if (typeof block.style === "string" && /^h[2-6]$/.test(block.style)) {
					flush();
					if (/[?？]$/.test(valueText)) question = valueText;
				} else if (question && (!block.style || block.style === "normal") && !block.listItem && valueText) paragraphs.push(valueText);
				else flush();
			}
			flush();
			for (const item of value) walk(item, depth + 1);
			return;
		}
		const node = value;
		if (node._type === "marketing_faq" || node._type === "faq") {
			const entries = Array.isArray(node.items) ? node.items : Array.isArray(node.questions) ? node.questions : [];
			for (const entry of entries) {
				if (!entry || typeof entry !== "object") continue;
				const item = entry;
				const question = text(item.question);
				const answer = text(item.answer);
				if (question && answer) items.push({
					question,
					answer
				});
			}
		}
		for (const child of Object.values(node)) walk(child, depth + 1);
	}
	walk(content, 0);
	return items;
}

//#endregion
//#region packages/seo-orclick/src/schema/schemas/page.ts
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
//#region packages/seo-orclick/src/schema/schemas/author.ts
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
//#region packages/seo-orclick/src/schema/schemas/post.ts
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
//#region packages/seo-orclick/src/schema/schemas/website.ts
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
//#region packages/seo-orclick/src/schema/schemas/faq.ts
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
//#region packages/seo-orclick/src/schema/builders.ts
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

//#endregion
//#region packages/seo-orclick/src/metadata/metadata.ts
function organizationDetails(details) {
	const { name, organizationType, email, telephone, streetAddress, addressLocality, addressRegion, postalCode, addressCountry, contacts } = details;
	const address = Object.fromEntries(Object.entries({
		streetAddress,
		addressLocality,
		addressRegion,
		postalCode,
		addressCountry
	}).filter(([, value]) => value));
	const sameAs = [...new Set(details.sameAs.split(/\s+/).flatMap((value) => httpUrl(value)?.href ?? []))];
	const contactPoints = (contacts ?? []).map((entry) => {
		if (entry.type === "email") return {
			"@type": "ContactPoint",
			email: entry.value,
			...entry.label && { contactType: entry.label }
		};
		if (entry.type === "whatsapp") {
			const wa = whatsappUrl(entry.value);
			return {
				"@type": "ContactPoint",
				telephone: entry.value,
				contactType: entry.label || "WhatsApp",
				...wa && { url: wa }
			};
		}
		return {
			"@type": "ContactPoint",
			telephone: entry.value,
			...entry.label && { contactType: entry.label }
		};
	});
	const contactPoint = contactPoints.length > 1 ? contactPoints : contactPoints.length === 1 ? contactPoints[0] : email || telephone ? {
		"@type": "ContactPoint",
		...email && { email },
		...telephone && { telephone }
	} : void 0;
	return {
		"@type": organizationType,
		name,
		...details.logo && { logo: httpUrl(details.logo)?.href },
		...email && { email },
		...telephone && { telephone },
		...Object.keys(address).length > 0 && { address: {
			"@type": "PostalAddress",
			...address
		} },
		...contactPoint ? { contactPoint } : {},
		...sameAs.length > 0 && { sameAs }
	};
}
function organizationNode(settings, root) {
	if (!settings.name) return null;
	return {
		...organizationDetails(settings),
		"@id": `${root}#organization`,
		url: httpUrl(settings.url)?.href ?? root
	};
}
function pageGraph(page, settings, selection, body) {
	const request = httpUrl(page.url);
	const base = httpUrl(page.siteUrl) ?? request;
	let canonical = httpUrl(page.canonical, base?.href);
	if (!canonical && request && base) {
		canonical = new URL(base.origin);
		canonical.pathname = request.pathname;
	}
	const title = page.pageTitle || page.title;
	if (!canonical || !base || !title) return null;
	canonical.hash = "";
	base.hash = "";
	base.search = "";
	if (!base.pathname.endsWith("/")) base.pathname += "/";
	const root = base.href;
	const url = canonical.href;
	const image = httpUrl(page.image, url)?.href;
	const branches = settings.singleLocation ? [] : settings.branches;
	const organization = organizationNode({
		...settings,
		name: settings.name || (branches.length ? page.siteName || "" : "")
	}, root);
	const branchNodes = branches.map((branch) => {
		const url = httpUrl(branch.url)?.href;
		return {
			...organizationDetails(branch),
			"@id": `${root}#branch-${branch.id}`,
			...url && { url },
			...organization && { parentOrganization: { "@id": organization["@id"] } }
		};
	});
	const website = settings.websiteEnabled ? buildWebsiteSchema({
		url: root,
		name: page.siteName || title,
		publisher: !!organization,
		searchTemplate: settings.searchTemplate
	}) : null;
	const crumbs = page.breadcrumbs === void 0 && canonical.pathname.replace(/\/$/, "") !== base.pathname.replace(/\/$/, "") ? [{
		name: settings.homeLabel || page.siteName || "Home",
		url: root
	}, {
		name: title,
		url
	}] : (page.breadcrumbs ?? []).flatMap(({ name, url: item }) => {
		const target = httpUrl(item, root);
		return name && target ? [{
			name,
			url: target.href
		}] : [];
	});
	if (settings.homeLabel && crumbs[0]?.url === root) crumbs[0].name = settings.homeLabel;
	const breadcrumb = settings.breadcrumbsEnabled && crumbs.length >= 2 ? {
		"@type": "BreadcrumbList",
		"@id": `${url}#breadcrumb`,
		itemListElement: breadcrumbList(crumbs).itemListElement
	} : null;
	const questions = /* @__PURE__ */ new Set();
	const faq = buildFaqSchema(settings.faqEnabled && selection?.faqEnabled !== false ? extractFaqItems(body).filter(({ question }) => {
		if (questions.has(question)) return false;
		questions.add(question);
		return true;
	}).slice(0, 24) : [], void 0, root);
	const article = (selection?.articleType === "none" ? false : articleTypes.some((type) => type === selection?.articleType) || page.pageType === "article" || page.content?.collection === "posts") ? postSchema({
		title,
		description: page.description,
		heroImage: image,
		pubDate: page.articleMeta?.publishedTime,
		updatedDate: page.articleMeta?.modifiedTime,
		article: {
			schemaType: selection?.articleType,
			author: { name: page.articleMeta?.author }
		}
	}, url, root.replace(/\/$/, ""), !!organization, { inLanguage: page.locale }) : null;
	const type = resolveWebPageType(selection?.pageType);
	const webPage = {
		...buildWebPageSchema({
			title,
			url,
			description: page.description,
			websiteUrl: root,
			image,
			publisher: !!organization,
			inLanguage: page.locale,
			isPartOf: website && { "@id": website["@id"] },
			breadcrumb: breadcrumb && { "@id": breadcrumb["@id"] },
			mainEntity: article ? { "@id": article["@id"] } : void 0
		}),
		"@type": faq ? "FAQPage" : type === "FAQPage" ? "WebPage" : type,
		...faq ? { mainEntity: faq.mainEntity } : {}
	};
	return schemaGraph([
		organization && branchNodes.length ? {
			...organization,
			subOrganization: branchNodes.map((branch) => ({ "@id": branch["@id"] }))
		} : organization,
		...branchNodes,
		website,
		breadcrumb,
		webPage,
		article
	].filter((node) => node !== null));
}
async function metadata({ page }, ctx) {
	if (page.preview || page.kind !== "content" || !page.content || hasNoIndex(page.seo?.robots)) return null;
	const { collection, id } = page.content;
	const entry = await ctx.content?.get(collection, id);
	if (entry?.status !== "published" || entry.seo?.noIndex) return null;
	const settings = await getSettings(ctx);
	const result = [];
	if (settings.defaultRobots && !page.seo?.robots) {
		result.push({
			kind: "meta",
			name: "robots",
			content: settings.defaultRobots
		});
		if (hasNoIndex(settings.defaultRobots)) return result;
	}
	if (settings.schemaEnabled) {
		const [selection, live] = await Promise.all([ctx.kv.get(entryKey("schema", collection, id)), savedEntry(ctx, collection, entry, false)]);
		const graph = live && pageGraph({
			...page,
			siteUrl: page.siteUrl || ctx.site.url,
			locale: entry.locale || page.locale || ctx.site.locale,
			articleMeta: {
				...page.articleMeta,
				publishedTime: page.articleMeta?.publishedTime || live.publishedAt,
				modifiedTime: entry.liveRevisionId ? live.updatedAt : page.articleMeta?.modifiedTime || live.publishedAt
			}
		}, settings, selection, live.data.content ?? live.data.body);
		if (graph) result.push({
			kind: "jsonld",
			id: "primary",
			graph: { ...graph }
		});
	}
	if (settings.ogSiteName) result.push({
		kind: "property",
		property: "og:site_name",
		content: settings.ogSiteName
	});
	const titleParts = {
		title: page.pageTitle || page.title || "",
		site: page.siteName || ctx.site.name,
		description: page.description || ""
	};
	const suggestedTitle = settings.titleTemplate.replace(/\{(title|site|description)\}/g, (_, key) => titleParts[key]).trim().slice(0, 500);
	if (settings.titleTemplate && suggestedTitle && !entry.seo?.title && !page.seo?.ogTitle) {
		result.push({
			kind: "property",
			property: "og:title",
			content: suggestedTitle
		});
		result.push({
			kind: "meta",
			name: "twitter:title",
			content: suggestedTitle
		});
	}
	if (settings.twitterCard) result.push({
		kind: "meta",
		name: "twitter:card",
		content: settings.twitterCard
	});
	if (settings.twitterSite) result.push({
		kind: "meta",
		name: "twitter:site",
		content: settings.twitterSite
	});
	return result;
}

//#endregion
//#region packages/seo-orclick/src/admin/structured.ts
const branchPageSize = 20;
const branchFormPattern = /^orclick_branch:(new|edit):([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
const socialFormPattern = /^orclick_social:(head|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
const formActions = [
	"save_schema_settings",
	"save_branch",
	"save_social_profiles"
];
const buttonActions = [
	"use_single_location",
	"use_multiple_locations",
	"select_social_unit",
	"add_branch",
	"edit_branch",
	"remove_branch",
	"cancel_branch",
	"branch_previous",
	"branch_next"
];
function structuredAction(input) {
	if (input.type === "form_submit") return formActions.find((action) => action === input.action_id);
	if (input.type === "block_action") return buttonActions.find((action) => action === input.action_id);
}
function branchBlocks(settings, t, page, editor) {
	if (editor) return [
		{
			type: "header",
			text: editor.id ? t.branchEdit : t.branchAdd
		},
		organizationForm(editor.values, t, editor.formId),
		{
			type: "actions",
			elements: [{
				type: "button",
				action_id: "cancel_branch",
				label: t.branchCancel
			}, ...editor.id ? [{
				type: "button",
				action_id: "remove_branch",
				value: editor.id,
				label: t.branchRemove,
				style: "danger",
				confirm: {
					title: t.branchRemove,
					text: t.branchRemoveConfirm,
					confirm: t.branchRemove,
					deny: t.branchCancel,
					style: "danger"
				}
			}] : []]
		}
	];
	const pageCount = Math.max(1, Math.ceil(settings.branches.length / branchPageSize));
	const index = Math.min(page, pageCount - 1);
	const rows = settings.branches.slice(index * branchPageSize, (index + 1) * branchPageSize);
	return [
		{
			type: "actions",
			elements: [{
				type: "button",
				action_id: "add_branch",
				label: t.branchAdd,
				style: "primary"
			}]
		},
		...rows.length ? [{
			type: "table",
			page_action_id: "branch_table_page",
			columns: [
				{
					key: "name",
					label: t.branchName
				},
				{
					key: "location",
					label: t.branchLocation
				},
				{
					key: "edit",
					label: t.branchEdit,
					format: "element"
				}
			],
			rows: rows.map((branch) => ({
				name: branch.name,
				location: [branch.addressLocality, branch.addressRegion].filter(Boolean).join(", "),
				edit: {
					type: "button",
					action_id: "edit_branch",
					value: branch.id,
					label: t.branchEdit
				}
			}))
		}] : [],
		...pageCount > 1 ? [{
			type: "context",
			text: `${t.auditPage}: ${index + 1} / ${pageCount}`
		}, {
			type: "actions",
			elements: [...index > 0 ? [{
				type: "button",
				action_id: "branch_previous",
				value: index - 1,
				label: t.auditPrevious
			}] : [], ...index + 1 < pageCount ? [{
				type: "button",
				action_id: "branch_next",
				value: index + 1,
				label: t.auditNext
			}] : []]
		}] : []
	];
}
function structuredBlocks(settings, t, feedback, page = 0, editor, selectedSocialUnitId = "head", socialOverrideValues) {
	const form = organizationForm(settings, t);
	return [
		{
			type: "header",
			text: t.schemaTitle
		},
		{
			type: "context",
			text: t.schemaIntro
		},
		{
			type: "banner",
			variant: "default",
			title: t.browserTitle,
			description: t.browserHelp
		},
		{
			type: "section",
			text: t.singleLocationQuestion
		},
		{
			type: "actions",
			elements: [{
				type: "button",
				action_id: "use_single_location",
				label: t.singleLocationYes,
				style: settings.singleLocation ? "primary" : "secondary"
			}, {
				type: "button",
				action_id: "use_multiple_locations",
				label: t.singleLocationNo,
				style: settings.singleLocation ? "secondary" : "primary"
			}]
		},
		...feedback ? [{
			type: "section",
			text: feedback
		}] : [],
		...settings.singleLocation ? [form] : [...branchBlocks(settings, t, page, editor), {
			type: "accordion",
			block_id: "orclick_head_office",
			label: t.headOffice,
			default_open: !editor,
			blocks: [form]
		}]
	];
}
async function structuredDataView(settings, input, values, ctx, t) {
	const action = structuredAction(input);
	const value = input.value;
	const branch = typeof value === "string" ? settings.branches.find(({ id }) => id === value) : void 0;
	if (settings.singleLocation && action !== "use_multiple_locations" && action !== "use_single_location" && action !== "save_schema_settings" && action !== "select_social_unit" && action !== "save_social_profiles") return structuredBlocks(settings, t);
	let editor;
	let page = 0;
	let selectedSocialUnitId = "head";
	let socialOverrideValues;
	let change;
	let success = t.settingsSaved;
	let invalid = t.invalidSettings;
	switch (action) {
		case "use_single_location":
		case "use_multiple_locations":
			change = (current) => ({
				...current,
				singleLocation: action === "use_single_location"
			});
			break;
		case "select_social_unit":
			if (typeof value === "string" && (value === "head" || settings.branches.some((b) => b.id === value))) selectedSocialUnitId = value;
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
				return structuredBlocks(settings, t, invalid, page, void 0, selectedSocialUnitId, socialOverrideValues);
			}
			if (targetId === "head") {
				const headName = settings.name || t.headOfficeLabel;
				change = (current) => normalizeSettings({
					...current,
					sameAs: mergedSameAs
				});
				success = `${t.socialSavedFor} ${headName}.`;
			} else {
				const targetBranch = settings.branches.find((b) => b.id === targetId);
				if (!targetBranch) return structuredBlocks(settings, t, t.branchUnavailable);
				change = (current) => {
					if (current.singleLocation) return null;
					if (!current.branches.some((entry) => entry.id === targetId)) return null;
					return {
						...current,
						branches: current.branches.map((entry) => {
							if (entry.id !== targetId) return entry;
							return normalizeBranch({
								...entry,
								sameAs: mergedSameAs
							}) ?? entry;
						})
					};
				};
				success = `${t.socialSavedFor} ${targetBranch.name}.`;
				invalid = t.branchUnavailable;
			}
			break;
		}
		case "save_schema_settings":
			change = (current) => normalizeSettings({
				...current,
				...values,
				singleLocation: current.singleLocation,
				branches: current.branches
			});
			break;
		case "add_branch":
			editor = {
				formId: `orclick_branch:new:${crypto.randomUUID()}`,
				values: {}
			};
			break;
		case "edit_branch":
			if (branch) editor = {
				formId: `orclick_branch:edit:${branch.id}`,
				id: branch.id,
				values: branch
			};
			break;
		case "branch_previous":
		case "branch_next":
			if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) page = value;
			break;
		case "save_branch": {
			const formId = typeof input.block_id === "string" ? input.block_id : "";
			const form = branchFormPattern.exec(formId);
			if (!form) return structuredBlocks(settings, t, invalid);
			const [, mode, id] = form;
			const updated = normalizeBranch({
				...values,
				id
			});
			editor = {
				formId,
				values,
				...mode === "edit" && { id }
			};
			if (!updated) return structuredBlocks(settings, t, typeof values.name !== "string" || !values.name.trim() ? t.branchNameRequired : invalid, page, editor);
			change = (current) => {
				if (current.singleLocation) return null;
				const exists = current.branches.some((entry) => entry.id === id);
				if (mode === "edit" && !exists) return null;
				if (mode === "new" && exists) return current;
				return {
					...current,
					branches: exists ? current.branches.map((entry) => entry.id === id ? updated : entry) : [...current.branches, updated]
				};
			};
			success = t.branchSaved;
			invalid = t.branchUnavailable;
			break;
		}
		case "remove_branch":
			if (branch) change = (current) => current.singleLocation ? null : {
				...current,
				branches: current.branches.filter(({ id }) => id !== value)
			};
			success = t.branchRemoved;
			invalid = t.branchUnavailable;
			break;
	}
	if (!change) return structuredBlocks(settings, t, void 0, page, editor, selectedSocialUnitId, socialOverrideValues);
	const result = await updateSettings(ctx, change);
	if (result.status !== "saved") return structuredBlocks(settings, t, result.status === "conflict" ? t.settingsConflict : invalid, page, editor, selectedSocialUnitId, socialOverrideValues);
	if (action === "save_branch" && !editor?.id) page = Math.max(0, Math.ceil(result.settings.branches.length / branchPageSize) - 1);
	return structuredBlocks(result.settings, t, success, page, void 0, selectedSocialUnitId);
}

//#endregion
//#region packages/seo-orclick/src/plugin.ts
const object = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const singleInput = z.object({
	collection: z.string().regex(/^[a-z0-9_-]+$/).max(80),
	id: z.string().regex(/^[a-zA-Z0-9_-]+$/).max(80)
});
const emptyInput = z.object({});
const auditPermission = "content:edit_any";
async function singleResult(input, ctx) {
	const parsed = singleInput.safeParse(input);
	if (!parsed.success) return {
		ok: false,
		error: "INVALID_ENTRY"
	};
	const { collection, id } = parsed.data;
	const settings = await getSettings(ctx);
	if (!includesCollection(settings, collection)) return {
		ok: false,
		error: "COLLECTION_DISABLED"
	};
	if (!(await ctx.schema?.listCollections())?.some((item) => item.slug === collection)) return {
		ok: false,
		error: "ENTRY_NOT_FOUND"
	};
	const entry = await ctx.content?.get(collection, id);
	const result = entry && await analyzeEntry(ctx, collection, entry, settings);
	return result ? {
		ok: true,
		result
	} : {
		ok: false,
		error: "ENTRY_NOT_FOUND"
	};
}
async function publicationPolicy(event, ctx) {
	const settings = await getSettings(ctx);
	if (!settings.publishMinimum || !includesCollection(settings, event.collection)) return;
	if (!(await ctx.schema?.listCollections())?.some((item) => item.slug === event.collection && item.hasSeo)) return;
	const { content } = event;
	const id = typeof content.id === "string" ? content.id : "";
	const entry = id ? await ctx.content?.get(event.collection, id) : null;
	const keyword = id ? await ctx.kv.get(entryKey("keyword", event.collection, id)) : void 0;
	const data = object(content.data);
	const result = analyze(keyword == null ? data : {
		...data,
		focus_keyword: keyword
	}, entry?.seo, typeof content.slug === "string" ? content.slug : null, settings, ctx.site.url);
	if (result.score < settings.publishMinimum) return {
		cancel: true,
		reason: `${messages[language(typeof content.locale === "string" ? content.locale : null)].publishBlocked} ${result.score} / ${settings.publishMinimum}`
	};
}
async function runEditorPanel({ collection, id, locale, input, ctx, preloadedRaw }) {
	const t = messages[locale];
	const settings = await getSettings(ctx);
	if (!includesCollection(settings, collection)) return { blocks: [{
		type: "section",
		text: t.disabledCollection
	}] };
	const raw = preloadedRaw ?? await ctx.content?.get(collection, id);
	const entry = raw && await savedEntry(ctx, collection, raw);
	if (!entry) return { blocks: [{
		type: "section",
		text: t.insufficient
	}] };
	const keywordKey = entryKey("keyword", collection, id);
	const schemaKey = entryKey("schema", collection, id);
	const values = object(input.values);
	let [keyword, schema] = await Promise.all([ctx.kv.get(keywordKey), ctx.kv.get(schemaKey)]);
	let feedback = "";
	if (input.type === "form_submit" && input.action_id === "save_schema") {
		const { pageType, articleType, faqEnabled } = values;
		if (values.keyword !== void 0 && (typeof values.keyword !== "string" || values.keyword.length > 200)) feedback = t.keywordInvalid;
		else if (typeof pageType !== "string" || !webPageTypes.some((type) => type === pageType) || typeof articleType !== "string" || !(articleType === "auto" || articleType === "none" || articleTypes.some((type) => type === articleType)) || faqEnabled !== void 0 && typeof faqEnabled !== "boolean") feedback = t.invalidSettings;
		else {
			schema = {
				pageType,
				articleType,
				faqEnabled: faqEnabled ?? schema?.faqEnabled ?? true
			};
			await ctx.kv.set(schemaKey, schema);
			if (typeof values.keyword === "string") {
				keyword = values.keyword.trim();
				await ctx.kv.set(keywordKey, keyword);
			}
			feedback = t.settingsSaved;
		}
	}
	const focusKeyword = keyword ?? (typeof entry.data.focus_keyword === "string" ? entry.data.focus_keyword : "");
	const draft = input.type === "block_action" && input.action_id === "analyze_draft" ? input.draft : void 0;
	const liveDraft = input.type === "block_action" && input.action_id === "analyze_live_draft" ? object(input.value) : void 0;
	const result = analyze({
		...entry.data,
		...draft?.fields ?? liveDraft ?? {},
		focus_keyword: focusKeyword
	}, entry.seo, entry.slug, settings, ctx.site.url);
	const failed = result.checks.filter((check) => !check.passed);
	const errors = failed.filter(({ id: checkId, detail }) => [
		"titleCheck",
		"description",
		"content"
	].includes(checkId) && detail === "0" || checkId === "link" && result.metrics.invalidLinks > 0 || checkId === "slug" && !entry.slug).length;
	return { blocks: [
		{
			type: "meter",
			label: `${t.score} (${t[result.grade]})`,
			value: result.score,
			custom_value: `${result.score} / 100`
		},
		{
			type: "fields",
			fields: [{
				label: t.issues,
				value: `${errors} / ${failed.length - errors}`
			}, {
				label: t.reading,
				value: `${result.metrics.readingMinutes} min`
			}]
		},
		{
			type: "context",
			text: draft || liveDraft ? t.draftLoaded : t.saved
		},
		{ type: "divider" },
		schemaForm(schema, t, focusKeyword),
		...feedback ? [{
			type: "section",
			text: feedback
		}] : [],
		{
			type: "actions",
			elements: [{
				type: "button",
				action_id: "analyze_draft",
				label: t.draftAnalyze
			}]
		},
		{ type: "divider" },
		{
			type: "context",
			text: t.checkResults
		},
		...checksBlocks(result.checks, t, settings),
		{
			type: "accordion",
			label: t.suggestedMetadata,
			default_open: true,
			blocks: [{
				type: "fields",
				fields: [{
					label: t.suggestedTitle,
					value: result.suggestions.title?.slice(0, 500) || "—"
				}, {
					label: t.suggestedDescription,
					value: result.suggestions.description?.slice(0, 1e3) || "—"
				}]
			}]
		},
		{
			type: "accordion",
			label: `${t.aioTitle} (${Object.values(result.aio).filter(Boolean).length}/${Object.keys(result.aio).length})`,
			default_open: false,
			blocks: [{
				type: "code",
				language: "bash",
				code: Object.keys(result.aio).map((key) => `${result.aio[key] ? "[OK]" : "[!!]"} ${t[key]}`).join("\n")
			}]
		}
	] };
}
const plugin = {
	hooks: {
		"page:metadata": metadata,
		"plugin:activate": async (_event, ctx) => syncSchedule(ctx, await getSettings(ctx)),
		cron: async (event, ctx) => {
			if (event.name === cronName && (await getSettings(ctx)).dailyAudit) await runAudit(ctx);
		},
		"content:beforePublish": publicationPolicy,
		"content:beforeSchedule": publicationPolicy
	},
	routes: {
		admin: {
			permission: auditPermission,
			handler: async (route, ctx) => {
				const locale = language(route.ui?.locale);
				const t = messages[locale];
				const input = object(route.input);
				const values = object(input.values);
				if (route.ui?.surface === "dashboard-widget") {
					const report = await ctx.kv.get(auditKey);
					return { blocks: [{
						type: "section",
						text: report ? `${t.auditAverage}: ${report.score}/100 · ${t.auditCount}: ${report.count}` : t.noReport
					}, {
						type: "actions",
						elements: [{
							type: "link",
							label: t.audit,
							target: {
								kind: "plugin-page",
								path: "/dashboard"
							}
						}]
					}] };
				}
				if (route.ui?.surface !== "admin-page") return { blocks: [] };
				const canConfigure = (route.user?.role ?? 0) >= 50;
				const structured = structuredAction(input);
				const saving = input.type === "form_submit" && input.action_id === "save_settings";
				const savedSettings = await getSettings(ctx);
				let settings = canConfigure ? savedSettings : null;
				let feedback;
				if (saving && settings) {
					const result = await updateSettings(ctx, (current) => normalizeSettings({
						...current,
						...values,
						singleLocation: current.singleLocation,
						branches: current.branches
					}));
					if (result.status === "saved") {
						if (result.previous.dailyAudit !== result.settings.dailyAudit) await syncSchedule(ctx, result.settings);
						settings = result.settings;
						feedback = t.settingsSaved;
					} else feedback = result.status === "conflict" ? t.settingsConflict : t.invalidSettings;
				}
				const restricted = [{
					type: "section",
					text: t.adminOnly
				}];
				return { blocks: [{
					type: "tab",
					block_id: "orclick_tabs",
					default_tab: structured ? 1 : saving ? 2 : 0,
					panels: [
						{
							label: t.audit,
							blocks: await auditView(input, ctx, t)
						},
						{
							label: t.structuredData,
							blocks: settings ? await structuredDataView(settings, input, values, ctx, t) : restricted
						},
						{
							label: t.settings,
							blocks: settings ? settingsBlocks(settings, t, feedback) : restricted
						},
						{
							label: t.guide,
							blocks: guideBlocks(locale, settings ?? savedSettings)
						}
					]
				}] };
			}
		},
		"editor/analyze": {
			permission: "content:edit_own",
			handler: async (route, ctx) => {
				const locale = language(route.ui?.locale);
				const t = messages[locale];
				const ref = route.ui?.entry;
				if (!ref || route.ui?.surface !== "content-editor-panel") return { blocks: [{
					type: "section",
					text: t.noEntry
				}] };
				return runEditorPanel({
					collection: ref.collection,
					id: ref.id,
					locale,
					input: object(route.input),
					ctx
				});
			}
		},
		"api/editor/analyze": {
			permission: "content:edit_own",
			methods: ["POST"],
			request: { body: "json" },
			handler: async (route, ctx) => {
				const body = object(route.input);
				const locale = language(typeof body.locale === "string" ? body.locale : route.ui?.locale);
				const t = messages[locale];
				const parsed = singleInput.safeParse({
					collection: body.collection,
					id: body.id
				});
				if (!parsed.success) return { blocks: [{
					type: "section",
					text: t.noEntry
				}] };
				const raw = await ctx.content?.get(parsed.data.collection, parsed.data.id);
				if (!raw) return { blocks: [{
					type: "section",
					text: t.insufficient
				}] };
				const role = route.user?.role ?? 0;
				const ownerId = typeof raw.authorId === "string" ? raw.authorId : "";
				if (role < 40 && (!route.user?.id || route.user.id !== ownerId)) return { blocks: [{
					type: "section",
					text: t.insufficient
				}] };
				return runEditorPanel({
					collection: parsed.data.collection,
					id: parsed.data.id,
					locale,
					input: object(body.interaction),
					ctx,
					preloadedRaw: raw
				});
			}
		},
		"api/analyze": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: (route, ctx) => singleResult(route.input, ctx)
		},
		"api/suggest": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: async (route, ctx) => {
				const outcome = await singleResult(route.input, ctx);
				return outcome.ok ? {
					ok: true,
					suggestions: outcome.result.suggestions
				} : outcome;
			}
		},
		"api/audit": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: async (_route, ctx) => ({ report: await runAudit(ctx) })
		},
		"api/settings/read": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: async (route, ctx) => {
				const body = object(route.input);
				return {
					ok: true,
					locale: language(typeof body.locale === "string" ? body.locale : route.ui?.locale),
					canConfigure: (route.user?.role ?? 0) >= 50,
					settings: await getSettings(ctx),
					options: {
						globalOrganizationTypes,
						branchOrganizationTypes
					}
				};
			}
		},
		"api/settings/save": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: async (route, ctx) => {
				const body = object(route.input);
				const t = messages[language(typeof body.locale === "string" ? body.locale : route.ui?.locale)];
				if ((route.user?.role ?? 0) < 50) return {
					ok: false,
					error: t.adminOnly
				};
				const action = typeof body.action === "string" ? body.action : "";
				const values = object(body.values);
				let successMessage = t.settingsSaved;
				let invalidMessage = t.invalidSettings;
				const result = await updateSettings(ctx, (current) => {
					switch (action) {
						case "use_single_location": return {
							...current,
							singleLocation: true
						};
						case "use_multiple_locations": return {
							...current,
							singleLocation: false
						};
						case "save_schema_settings": return normalizeSettings({
							...current,
							...values,
							singleLocation: current.singleLocation,
							branches: current.branches
						});
						case "save_settings": return normalizeSettings({
							...current,
							...values,
							singleLocation: current.singleLocation,
							branches: current.branches
						});
						case "save_social_profiles": {
							const targetId = typeof body.targetId === "string" ? body.targetId : "head";
							const mergedSameAs = mergeSocialProfiles(values);
							if (mergedSameAs === null) return null;
							if (targetId === "head") {
								successMessage = `${t.socialSavedFor} ${current.name || t.headOfficeLabel}.`;
								return normalizeSettings({
									...current,
									sameAs: mergedSameAs
								});
							}
							if (current.singleLocation) return null;
							const branch = current.branches.find((b) => b.id === targetId);
							if (!branch) {
								invalidMessage = t.branchUnavailable;
								return null;
							}
							successMessage = `${t.socialSavedFor} ${branch.name}.`;
							return {
								...current,
								branches: current.branches.map((entry) => entry.id === targetId ? normalizeBranch({
									...entry,
									sameAs: mergedSameAs
								}) ?? entry : entry)
							};
						}
						case "save_branch": {
							if (current.singleLocation) return null;
							const branchId = typeof body.branchId === "string" && body.branchId ? body.branchId : crypto.randomUUID();
							const existingBranch = current.branches.find((entry) => entry.id === branchId);
							const updated = normalizeBranch({
								...existingBranch ? { sameAs: existingBranch.sameAs } : {},
								...values,
								id: branchId
							});
							if (!updated) {
								invalidMessage = typeof values.name !== "string" || !values.name.trim() ? t.branchNameRequired : t.invalidSettings;
								return null;
							}
							const exists = current.branches.some((entry) => entry.id === branchId);
							successMessage = t.branchSaved;
							return {
								...current,
								branches: exists ? current.branches.map((entry) => entry.id === branchId ? updated : entry) : [...current.branches, updated]
							};
						}
						case "remove_branch": {
							if (current.singleLocation) return null;
							const branchId = typeof body.branchId === "string" ? body.branchId : "";
							if (!current.branches.some((entry) => entry.id === branchId)) {
								invalidMessage = t.branchUnavailable;
								return null;
							}
							successMessage = t.branchRemoved;
							return {
								...current,
								branches: current.branches.filter((entry) => entry.id !== branchId)
							};
						}
						default: return null;
					}
				});
				if (result.status !== "saved") return {
					ok: false,
					error: result.status === "conflict" ? t.settingsConflict : invalidMessage
				};
				if (action === "save_settings" && result.previous.dailyAudit !== result.settings.dailyAudit) await syncSchedule(ctx, result.settings);
				return {
					ok: true,
					message: successMessage,
					settings: result.settings
				};
			}
		},
		"api/report": {
			permission: auditPermission,
			methods: ["POST"],
			request: { body: "json" },
			handler: async (_route, ctx) => ({ report: await ctx.kv.get(auditKey) ?? null })
		}
	},
	mcp: { tools: {
		analyzeContentSeo: {
			description: "Analyze SEO and citation readiness for a saved entry.",
			route: "api/analyze",
			input: singleInput
		},
		suggestSeoMetadata: {
			description: "Suggest a title and description for editor review.",
			route: "api/suggest",
			input: singleInput
		},
		runSiteSeoAudit: {
			description: "Analyze a bounded sample and store the report.",
			route: "api/audit",
			input: emptyInput
		},
		getSeoAuditReport: {
			description: "Read the last stored audit and per-entry checks.",
			route: "api/report",
			input: emptyInput
		}
	} }
};

//#endregion
//#region src/seo/native-plugin.ts
function createPlugin() {
	const resolved = adaptSandboxEntry(plugin, descriptor);
	return {
		...resolved,
		admin: {
			...resolved.admin,
			entry: "plugins-emdash/seo/admin"
		}
	};
}

//#endregion
export { createPlugin, createPlugin as default };