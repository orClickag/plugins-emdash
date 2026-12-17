import { Certification, MedicalBusiness, MedicalBusiness as MedicalBusiness$1, MedicalOrganization, MedicalOrganization as MedicalOrganization$1, Organization, Person, Place, PostalAddress as PostalAddress$1 } from "schema-dts";

//#region src/schema/place.d.ts
/** Schema.org Place and its inherited properties, including references and arrays. */
type PlaceSchema = Extract<Place, {
  "@type": "Place";
}> & {
  /** GS1 Digital Link URLs associated with this place. */hasGS1DigitalLink?: string | readonly string[]; /** International Standard Industrial Classification, revision 4. */
  isicV4?: string | readonly string[];
};
interface PostalAddress extends JsonLdBase {
  "@type": "PostalAddress";
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
}
interface OpeningHours extends JsonLdBase {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string | string[];
  opens: string;
  closes: string;
}
interface GeoCoordinates extends JsonLdBase {
  "@type": "GeoCoordinates";
  latitude: number;
  longitude: number;
}
interface LocalBusinessFields extends ThingBase {
  "@type": "LocalBusiness" | "Restaurant" | "Store" | "MedicalBusiness" | string;
  address: PostalAddress;
  telephone?: string;
  openingHoursSpecification?: OpeningHours | OpeningHours[];
  geo?: GeoCoordinates;
  priceRange?: string;
  servesCuisine?: string | string[];
  menu?: string;
  hasMap?: string;
  aggregateRating?: AggregateRatingSchema;
  review?: ReviewSchema | ReviewSchema[];
}
type LocalBusinessSchema = LocalBusinessFields & Omit<PlaceSchema, keyof LocalBusinessFields>;
//#endregion
//#region src/schema/organizations/organization.d.ts
type Reference = {
  "@id": string;
};
type Values<T> = T | readonly T[];
/** Properties added to Schema.org since the schema-dts version used by this package. */
interface OrganizationAdditionalProperties {
  authorizedRepresentative?: Values<Organization | Person | Reference>;
  companyRegistration?: Values<Certification | Reference>;
  hasGS1DigitalLink?: Values<string>;
  hasShippingService?: Values<{
    "@type": "ShippingService";
    "@id"?: string;
    name?: string;
    url?: string;
  } | Reference>;
  isicV4?: Values<string>;
  iso6523Code?: Values<string>;
  legalAddress?: Values<PostalAddress$1 | Reference>;
  legalRepresentative?: Values<Person | Reference>;
  owner?: Values<Organization | Person | Reference>;
}
type SchemaOrganization = Extract<Organization, {
  "@type": "Organization";
}> & OrganizationAdditionalProperties;
/** Fields supported by the original Organization builder. */
interface LegacyOrganization extends ThingBase {
  "@type": "Organization";
  logo?: string | ImageObject;
  contactPoint?: ContactPoint | ContactPoint[];
  address?: PostalAddress;
  foundingDate?: string;
  numberOfEmployees?: number;
  areaServed?: string | string[];
  foundingLocation?: PostalAddress | string;
  knowsAbout?: string | string[];
  legalName?: string;
  parentOrganization?: OrganizationSchema;
}
type CombinedLegacy = { [K in keyof LegacyOrganization]: K extends keyof SchemaOrganization ? LegacyOrganization[K] | SchemaOrganization[K] : LegacyOrganization[K] };
type OrganizationSchema = CombinedLegacy & Omit<SchemaOrganization, keyof LegacyOrganization>;
//#endregion
//#region src/schema/types.d.ts
/** Base type for all JSON-LD objects */
interface JsonLdBase {
  "@context"?: "https://schema.org";
  "@type": string;
  "@id"?: string;
}
/** A thing with a name and URL */
interface ThingBase extends JsonLdBase {
  name?: string;
  url?: string;
  description?: string;
  image?: string | ImageObject | Array<string | ImageObject>;
  sameAs?: string | string[];
  identifier?: string | {
    "@type": "PropertyValue";
    name: string;
    value: string;
  };
  alternateName?: string | string[];
  mainEntity?: JsonLdBase | JsonLdBase[];
  potentialAction?: JsonLdBase | JsonLdBase[];
}
interface ImageObject extends JsonLdBase {
  "@type": "ImageObject";
  url: string;
  width?: number | string;
  height?: number | string;
  caption?: string;
}
interface PersonSchema extends ThingBase {
  "@type": "Person";
  givenName?: string;
  familyName?: string;
  email?: string;
  jobTitle?: string;
  affiliation?: OrganizationSchema;
}
interface ContactPoint extends JsonLdBase {
  "@type": "ContactPoint";
  telephone?: string;
  contactType?: string;
  email?: string;
  areaServed?: string | string[];
  availableLanguage?: string | string[];
}
interface ArticleSchema extends ThingBase {
  "@type": "Article" | "BlogPosting" | "NewsArticle" | "TechArticle";
  headline: string;
  author: PersonSchema | PersonSchema[] | OrganizationSchema | string;
  datePublished: string;
  dateModified?: string;
  publisher?: OrganizationSchema;
  mainEntityOfPage?: string | {
    "@type": "WebPage";
    "@id": string;
  };
  articleBody?: string;
  articleSection?: string;
  wordCount?: number;
  keywords?: string | string[];
  thumbnailUrl?: string;
}
interface ProductSchema extends ThingBase {
  "@type": "Product";
  brand?: OrganizationSchema | {
    "@type": "Brand";
    name: string;
  };
  sku?: string;
  gtin?: string;
  gtin8?: string;
  gtin13?: string;
  gtin14?: string;
  mpn?: string;
  offers?: OfferSchema | OfferSchema[];
  aggregateRating?: AggregateRatingSchema;
  review?: ReviewSchema | ReviewSchema[];
  color?: string;
  material?: string;
}
interface OfferSchema extends JsonLdBase {
  "@type": "Offer" | "AggregateOffer";
  price: number | string;
  priceCurrency: string;
  availability?: "https://schema.org/InStock" | "https://schema.org/OutOfStock" | "https://schema.org/PreOrder" | "https://schema.org/Discontinued" | string;
  priceValidUntil?: string;
  url?: string;
  seller?: OrganizationSchema;
  itemCondition?: string;
  lowPrice?: number | string;
  highPrice?: number | string;
  offerCount?: number;
}
interface AggregateRatingSchema extends JsonLdBase {
  "@type": "AggregateRating";
  ratingValue: number | string;
  reviewCount?: number;
  ratingCount?: number;
  bestRating?: number | string;
  worstRating?: number | string;
}
interface ReviewSchema extends JsonLdBase {
  "@type": "Review";
  author: PersonSchema | string;
  reviewRating?: RatingSchema;
  reviewBody?: string;
  datePublished?: string;
  name?: string;
}
interface RatingSchema extends JsonLdBase {
  "@type": "Rating";
  ratingValue: number | string;
  bestRating?: number | string;
  worstRating?: number | string;
}
interface FAQPageSchema extends JsonLdBase {
  "@type": "FAQPage";
  mainEntity: FAQQuestionSchema[];
}
interface FAQQuestionSchema extends JsonLdBase {
  "@type": "Question";
  name: string;
  acceptedAnswer: {
    "@type": "Answer";
    text: string;
  };
}
interface BreadcrumbListSchema extends JsonLdBase {
  "@type": "BreadcrumbList";
  itemListElement: BreadcrumbItem[];
}
interface BreadcrumbItem extends JsonLdBase {
  "@type": "ListItem";
  position: number;
  name: string;
  item?: string;
}
interface EventSchema extends ThingBase {
  "@type": "Event" | "MusicEvent" | "BusinessEvent" | "EducationEvent" | string;
  startDate: string;
  endDate?: string;
  location: string | PostalAddress | {
    "@type": "VirtualLocation";
    url: string;
  };
  organizer?: PersonSchema | OrganizationSchema;
  performer?: PersonSchema | PersonSchema[];
  offers?: OfferSchema | OfferSchema[];
  eventStatus?: string;
  eventAttendanceMode?: string;
}
interface RecipeSchema extends ThingBase {
  "@type": "Recipe";
  author: PersonSchema | string;
  datePublished?: string;
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  recipeYield?: string;
  recipeCategory?: string;
  recipeCuisine?: string;
  recipeIngredient: string[];
  recipeInstructions: HowToStep[] | string[];
  nutrition?: NutritionInfo;
  aggregateRating?: AggregateRatingSchema;
  video?: VideoObjectSchema;
  keywords?: string;
}
interface NutritionInfo extends JsonLdBase {
  "@type": "NutritionInformation";
  calories?: string;
  fatContent?: string;
  carbohydrateContent?: string;
  proteinContent?: string;
  fiberContent?: string;
  sodiumContent?: string;
  sugarContent?: string;
}
interface HowToSchema extends ThingBase {
  "@type": "HowTo";
  step: HowToStep[];
  totalTime?: string;
  estimatedCost?: string | MonetaryAmount;
  supply?: HowToSupply[];
  tool?: HowToTool[];
}
interface HowToStep extends JsonLdBase {
  "@type": "HowToStep";
  name?: string;
  text: string;
  url?: string;
  image?: string;
}
interface HowToSupply extends JsonLdBase {
  "@type": "HowToSupply";
  name: string;
}
interface HowToTool extends JsonLdBase {
  "@type": "HowToTool";
  name: string;
}
interface MonetaryAmount extends JsonLdBase {
  "@type": "MonetaryAmount";
  currency: string;
  value: number | string;
}
interface VideoObjectSchema extends ThingBase {
  "@type": "VideoObject";
  thumbnailUrl: string | string[];
  uploadDate: string;
  duration?: string;
  contentUrl?: string;
  embedUrl?: string;
  interactionStatistic?: {
    "@type": "InteractionCounter";
    interactionType: {
      "@type": "WatchAction";
    };
    userInteractionCount: number;
  };
}
interface CourseSchema extends ThingBase {
  "@type": "Course";
  provider?: OrganizationSchema;
  offers?: OfferSchema | OfferSchema[];
  hasCourseInstance?: CourseInstance | CourseInstance[];
  coursePrerequisites?: string | string[];
  educationalLevel?: string;
}
interface CourseInstance extends JsonLdBase {
  "@type": "CourseInstance";
  courseMode?: string;
  instructor?: PersonSchema;
  startDate?: string;
  endDate?: string;
}
interface JobPostingSchema extends ThingBase {
  "@type": "JobPosting";
  title: string;
  datePosted: string;
  validThrough?: string;
  hiringOrganization: OrganizationSchema;
  jobLocation?: PostalAddress | PostalAddress[];
  baseSalary?: MonetaryAmount | {
    "@type": "MonetaryAmount";
    currency: string;
    value: {
      "@type": "QuantitativeValue";
      value?: number;
      minValue?: number;
      maxValue?: number;
      unitText?: string;
    };
  };
  employmentType?: string | string[];
  jobLocationType?: string;
  applicantLocationRequirements?: {
    "@type": "Country";
    name: string;
  } | Array<{
    "@type": "Country";
    name: string;
  }>;
}
interface SoftwareAppSchema extends ThingBase {
  "@type": "SoftwareApplication" | "MobileApplication" | "WebApplication";
  applicationCategory?: string;
  operatingSystem?: string;
  offers?: OfferSchema;
  aggregateRating?: AggregateRatingSchema;
  downloadUrl?: string;
  softwareVersion?: string;
}
interface BrandSchema extends JsonLdBase {
  "@type": "Brand";
  name: string;
  logo?: string | ImageObject;
  slogan?: string;
  url?: string;
  sameAs?: string | string[];
}
interface SiteNavigationElementSchema extends ThingBase {
  "@type": "SiteNavigationElement";
  url: string;
}
interface WebSiteSchema extends ThingBase {
  "@type": "WebSite";
  potentialAction?: SearchActionSchema;
  author?: PersonSchema | OrganizationSchema;
  publisher?: OrganizationSchema;
  mainEntity?: SiteNavigationElementSchema | SiteNavigationElementSchema[];
  inLanguage?: string;
  dateCreated?: string;
  dateModified?: string;
}
interface SearchActionSchema extends JsonLdBase {
  "@type": "SearchAction";
  target: string | {
    "@type": "EntryPoint";
    urlTemplate: string;
  };
  "query-input"?: string;
}
interface ItemListSchema extends JsonLdBase {
  "@type": "ItemList";
  itemListElement: ListItem[];
  numberOfItems?: number;
  itemListOrder?: "https://schema.org/ItemListOrderAscending" | "https://schema.org/ItemListOrderDescending" | "https://schema.org/ItemListUnordered" | string;
}
interface ListItem extends JsonLdBase {
  "@type": "ListItem";
  position: number;
  url?: string;
  name?: string;
  item?: ThingBase;
}
interface ServiceSchema extends ThingBase {
  "@type": "Service";
  provider?: OrganizationSchema | PersonSchema;
  areaServed?: string | string[];
  serviceType?: string;
  offers?: OfferSchema | OfferSchema[];
  aggregateRating?: AggregateRatingSchema;
}
/** Union of all supported schema types */
type SchemaObject = ArticleSchema | ProductSchema | FAQPageSchema | BreadcrumbListSchema | LocalBusinessSchema | OrganizationSchema | PersonSchema | EventSchema | RecipeSchema | HowToSchema | VideoObjectSchema | CourseSchema | JobPostingSchema | SoftwareAppSchema | WebSiteSchema | ItemListSchema | ReviewSchema | ServiceSchema | BrandSchema | SiteNavigationElementSchema;
/** JSON-LD with context */
type WithContext<T extends JsonLdBase> = T & {
  "@context": "https://schema.org";
};
/** Schema graph — multiple connected schemas */
interface SchemaGraph<T extends {
  "@type": string;
} = SchemaObject> {
  "@context": "https://schema.org";
  "@graph": T[];
}
//#endregion
//#region src/schema/builders.d.ts
declare function article(props: Omit<ArticleSchema, "@type"> & {
  type?: ArticleSchema["@type"];
}): WithContext<ArticleSchema>;
declare function blogPosting(props: Omit<ArticleSchema, "@type">): WithContext<ArticleSchema>;
declare function newsArticle(props: Omit<ArticleSchema, "@type">): WithContext<ArticleSchema>;
declare function product(props: Omit<ProductSchema, "@type">): WithContext<ProductSchema>;
declare function faqPage(questions: Array<{
  question: string;
  answer: string;
}>): WithContext<FAQPageSchema>;
declare function breadcrumbList(items: Array<{
  name: string;
  url?: string;
}>): WithContext<BreadcrumbListSchema>;
declare function localBusiness(props: Omit<LocalBusinessSchema, "@type"> & {
  type?: string;
}): WithContext<LocalBusinessSchema>;
declare function organization(props: Omit<OrganizationSchema, "@type">): WithContext<OrganizationSchema>;
declare function person(props: Omit<PersonSchema, "@type">): WithContext<PersonSchema>;
declare function event(props: Omit<EventSchema, "@type"> & {
  type?: EventSchema["@type"];
}): WithContext<EventSchema>;
declare function recipe(props: Omit<RecipeSchema, "@type">): WithContext<RecipeSchema>;
declare function howTo(props: Omit<HowToSchema, "@type">): WithContext<HowToSchema>;
declare function videoObject(props: Omit<VideoObjectSchema, "@type">): WithContext<VideoObjectSchema>;
declare function course(props: Omit<CourseSchema, "@type">): WithContext<CourseSchema>;
declare function jobPosting(props: Omit<JobPostingSchema, "@type">): WithContext<JobPostingSchema>;
declare function softwareApp(props: Omit<SoftwareAppSchema, "@type"> & {
  type?: SoftwareAppSchema["@type"];
}): WithContext<SoftwareAppSchema>;
declare function webSite(props: Omit<WebSiteSchema, "@type">): WithContext<WebSiteSchema>;
declare function itemList(props: Omit<ItemListSchema, "@type">): WithContext<ItemListSchema>;
declare function review(props: Omit<ReviewSchema, "@type">): WithContext<ReviewSchema>;
declare function service(props: Omit<ServiceSchema, "@type">): WithContext<ServiceSchema>;
declare function brand(props: Omit<BrandSchema, "@type">): WithContext<BrandSchema>;
declare function siteNavigationElement(props: Omit<SiteNavigationElementSchema, "@type">): WithContext<SiteNavigationElementSchema>;
declare function imageObject(props: Omit<ImageObject, "@type">): WithContext<ImageObject>;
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
declare function schemaGraph<T extends {
  "@type": string;
}>(schemas: T[]): SchemaGraph<T>;
/**
 * Serialize a schema object to a JSON-LD string safe for use with
 * `dangerouslySetInnerHTML` inside a `<script>` tag.
 *
 * HTML special characters (`<`, `>`, `&`) are escaped to their Unicode
 * escape sequences so that a string value like `"</script>"` cannot
 * prematurely close the script tag (XSS vector). The line-separator
 * (U+2028) and paragraph-separator (U+2029) code points are also escaped,
 * since they are valid inside JSON strings but are invalid raw in a script
 * context and can break parsers that treat the content as JavaScript.
 */
declare function toJsonLdString(schema: WithContext<SchemaObject> | SchemaGraph<{
  "@type": string;
}>, pretty?: boolean): string;
//#endregion
//#region src/schema/validation.d.ts
type ValidatableSchema = SchemaObject | MedicalBusiness$1 | MedicalOrganization$1;
interface ValidationIssue {
  severity: "error" | "warning";
  field: string;
  message: string;
}
interface SchemaValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}
/**
 * Validate one or more schema objects against Google Rich Results requirements.
 * When an array is passed, each object is validated and all issues are merged.
 */
declare function validateSchema(schema: ValidatableSchema | ValidatableSchema[]): SchemaValidationResult;
/** Check Google's LocalBusiness rich-result fields when that feature is intended.
 * A virtual medical business or an organization need not qualify for this feature.
 */
declare function validateLocalBusinessRichResult(schema: {
  "@type": string;
}): SchemaValidationResult;
//#endregion
//#region src/schema/jsonld.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
/** Serialize JSON-LD safely for inclusion in an HTML script element.
 * Unicode escapes preserve the original values when JSON is parsed.
 */
declare function JsonLd(item: object, space?: string | number): string;
//#endregion
//#region src/schema/schemas/types.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
/** CMS-independent values shared by structured-data generators. */
type SchemaReference = {
  "@id": string;
};
type PostalAddressInput = {
  streetAddress?: string | null;
  addressLocality?: string | null;
  addressRegion?: string | null;
  postalCode?: string | null;
  addressCountry?: string | null;
};
type LocalBusinessInput$1 = {
  id: string;
  name: string;
  url: string;
  description?: string | null;
  telephone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  image?: string | null;
  address?: PostalAddressInput | null;
  socialProfiles?: ReadonlyArray<string | null> | null;
  parentOrganization?: SchemaReference | null;
};
//#endregion
//#region src/schema/schemas/page.d.ts
type WebPageInput = {
  title: string;
  description?: string | null;
  url: string;
  websiteUrl: string;
  image?: string | null;
  publisher?: boolean;
  inLanguage?: string | null;
  isPartOf?: SchemaReference | null;
  breadcrumb?: SchemaReference | null;
  mainEntity?: SchemaReference | null;
  datePublished?: string | null;
  dateModified?: string | null;
};
declare function buildWebPageSchema(input: WebPageInput): {
  dateModified?: string | undefined;
  datePublished?: string | undefined;
  mainEntity?: SchemaReference | undefined;
  breadcrumb?: SchemaReference | undefined;
  isPartOf?: SchemaReference | undefined;
  inLanguage?: string | undefined;
  publisher?: {
    "@id": string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  "@type": string;
  "@id": string;
  url: string;
  name: string;
};
//#endregion
//#region src/schema/schemas/about-page.d.ts
declare function buildAboutPageSchema(input: WebPageInput): {
  "@type": string;
  dateModified?: string | undefined;
  datePublished?: string | undefined;
  mainEntity?: SchemaReference | undefined;
  breadcrumb?: SchemaReference | undefined;
  isPartOf?: SchemaReference | undefined;
  inLanguage?: string | undefined;
  publisher?: {
    "@id": string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  "@id": string;
  url: string;
  name: string;
};
//#endregion
//#region src/schema/schemas/aggregate-rating.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type AggregateRatingInput = {
  ratingValue: number;
  reviewCount: number;
  bestRating?: number | null;
  worstRating?: number | null;
};
declare function buildAggregateRatingSchema(input: AggregateRatingInput): {
  worstRating?: number | undefined;
  bestRating?: number | undefined;
  "@type": string;
  ratingValue: number;
  reviewCount: number;
};
//#endregion
//#region src/schema/schemas/author.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
declare function authorSchema(author: {
  name: string;
  url?: string | null;
  image?: string | null;
  description?: string | null;
}): {
  description?: string | undefined;
  image?: string | undefined;
  url?: string | undefined;
  "@type": string;
  name: string;
};
//#endregion
//#region src/schema/schemas/blog.d.ts
type BlogInput = {
  name: string;
  url: string;
  description?: string | null;
  publisher?: SchemaReference | null;
  inLanguage?: string | null;
};
declare function buildBlogSchema(input: BlogInput): {
  inLanguage?: string | undefined;
  publisher?: SchemaReference | undefined;
  description?: string | undefined;
  "@type": string;
  "@id": string;
  name: string;
  url: string;
};
//#endregion
//#region src/schema/schemas/breadcrumbs.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
declare function buildBreadcrumbSchema(slug: string | null | undefined, websiteUrl: string, names?: string[]): {
  "@type": string;
  "@id": string;
  itemListElement: {
    "@type": string;
    position: number;
    name: string;
    item: string;
  }[];
};
//#endregion
//#region src/schema/schemas/collection-page.d.ts
declare function buildCollectionPageSchema(input: WebPageInput): {
  "@type": string;
  dateModified?: string | undefined;
  datePublished?: string | undefined;
  mainEntity?: SchemaReference | undefined;
  breadcrumb?: SchemaReference | undefined;
  isPartOf?: SchemaReference | undefined;
  inLanguage?: string | undefined;
  publisher?: {
    "@id": string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  "@id": string;
  url: string;
  name: string;
};
//#endregion
//#region src/schema/schemas/contact-page.d.ts
declare function buildContactPageSchema(input: WebPageInput): {
  "@type": string;
  dateModified?: string | undefined;
  datePublished?: string | undefined;
  mainEntity?: SchemaReference | undefined;
  breadcrumb?: SchemaReference | undefined;
  isPartOf?: SchemaReference | undefined;
  inLanguage?: string | undefined;
  publisher?: {
    "@id": string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  "@id": string;
  url: string;
  name: string;
};
//#endregion
//#region src/schema/schemas/faq.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
interface FaqItem {
  question: string;
  answer: string;
}
declare function buildFaqSchema(items: FaqItem[], slug: string | null | undefined, websiteUrl: string): {
  "@type": string;
  "@id": string;
  url: string;
  mainEntity: {
    "@type": string;
    name: string;
    acceptedAnswer: {
      "@type": string;
      text: string;
    };
  }[];
} | null;
//#endregion
//#region src/schema/schemas/image.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type ImageInput = {
  url: string;
  name?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
};
declare function buildImageSchema(input: ImageInput): {
  height?: number | undefined;
  width?: number | undefined;
  caption?: string | undefined;
  name?: string | undefined;
  "@type": string;
  contentUrl: string;
};
//#endregion
//#region src/schema/schemas/item-list.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type ItemListInput = {
  name?: string | null;
  id?: string | null;
  items: Array<{
    name: string;
    url: string;
  }>;
};
declare function buildItemListSchema(input: ItemListInput): {
  itemListElement: {
    "@type": string;
    position: number;
    name: string;
    item: string;
  }[];
  name?: string | undefined;
  "@id"?: string | undefined;
  "@type": string;
};
//#endregion
//#region src/schema/schemas/local-business.d.ts
declare function buildLocalBusinessSchema(input: LocalBusinessInput$1, type?: "LocalBusiness" | "NursingHome"): {
  parentOrganization?: SchemaReference | undefined;
  sameAs?: string[] | undefined;
  address?: {
    "@type": string;
  } | undefined;
  image?: string | undefined;
  email?: string | undefined;
  contactPoint?: {
    url?: string | undefined;
    "@type": string;
    contactType: string;
    telephone: string;
  } | undefined;
  telephone?: string | undefined;
  description?: string | undefined;
  "@type": "LocalBusiness" | "NursingHome";
  "@id": string;
  name: string;
  url: string;
};
//#endregion
//#region src/schema/schemas/nursing-home.d.ts
declare function buildNursingHomeSchema(input: LocalBusinessInput$1): {
  parentOrganization?: SchemaReference | undefined;
  sameAs?: string[] | undefined;
  address?: {
    "@type": string;
  } | undefined;
  image?: string | undefined;
  email?: string | undefined;
  contactPoint?: {
    url?: string | undefined;
    "@type": string;
    contactType: string;
    telephone: string;
  } | undefined;
  telephone?: string | undefined;
  description?: string | undefined;
  "@type": "LocalBusiness" | "NursingHome";
  "@id": string;
  name: string;
  url: string;
};
//#endregion
//#region src/schema/schemas/offer-catalog.d.ts
type OfferCatalogInput = {
  name: string;
  id?: string | null;
  items: Array<{
    name: string;
    url?: string | null;
    itemOffered?: SchemaReference | null;
  }>;
};
declare function buildOfferCatalogSchema(input: OfferCatalogInput): {
  name: string;
  itemListElement: {
    itemOffered?: SchemaReference | undefined;
    url?: string | undefined;
    "@type": string;
    name: string;
  }[];
  "@id"?: string | undefined;
  "@type": string;
};
//#endregion
//#region src/schema/schemas/post.d.ts
type PostInput = {
  title?: string | null;
  description?: string | null;
  heroImage?: string | null;
  pubDate?: string | null;
  updatedDate?: string | null;
  article?: {
    schemaType?: string | null;
    author?: {
      name?: string | null;
      url?: string | null;
    } | null;
    articleSection?: string | null;
    keywords?: ReadonlyArray<string | null> | null;
    inLanguage?: string | null;
  } | null;
};
declare function postSchema(post: PostInput, url: string, websiteUrl: string, publisher?: boolean, options?: {
  author?: Parameters<typeof authorSchema>[0] | null;
  inLanguage?: string | null;
}): {
  publisher?: {
    "@id": string;
  } | undefined;
  dateModified?: string | undefined;
  datePublished?: string | undefined;
  image?: string | undefined;
  description?: string | undefined;
  keywords?: (string | null)[] | undefined;
  articleSection?: string | undefined;
  inLanguage?: string | undefined;
  author?: {
    description?: string | undefined;
    image?: string | undefined;
    url?: string | undefined;
    "@type": string;
    name: string;
  } | undefined;
  "@type": "BlogPosting" | "APIReference" | "AdvertiserContentArticle" | "AnalysisNewsArticle" | "Article" | "AskPublicNewsArticle" | "BackgroundNewsArticle" | "DiscussionForumPosting" | "LiveBlogPosting" | "MedicalScholarlyArticle" | "NewsArticle" | "OpinionNewsArticle" | "Report" | "ReportageNewsArticle" | "ReviewNewsArticle" | "SatiricalArticle" | "ScholarlyArticle" | "SocialMediaPosting" | "TechArticle";
  "@id": string;
  headline: string | null | undefined;
  url: string;
  mainEntityOfPage: {
    "@id": string;
  };
};
//#endregion
//#region src/schema/schemas/product.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type ProductInput = {
  name: string;
  url: string;
  description?: string | null;
  image?: string | null;
  brand?: string | null;
  price?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  currency?: string | null;
  ratingValue?: number | null;
  reviewCount?: number | null;
};
declare function buildProductSchema(product: ProductInput): {
  aggregateRating?: {
    "@type": string;
    ratingValue: number;
    reviewCount: number;
  } | undefined;
  offers?: {
    "@type": string;
    url: string;
    priceCurrency: string;
    lowPrice: number | null | undefined;
    highPrice: number | null | undefined;
    price?: undefined;
  } | {
    "@type": string;
    url: string;
    price: number | null | undefined;
    priceCurrency: string;
    lowPrice?: undefined;
    highPrice?: undefined;
  } | undefined;
  brand?: {
    "@type": string;
    name: string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  "@type": string;
  name: string;
  url: string;
};
//#endregion
//#region src/schema/schemas/review.d.ts
type ReviewInput = {
  author: string;
  reviewBody: string;
  ratingValue: number;
  itemReviewed?: SchemaReference | null;
  datePublished?: string | null;
  bestRating?: number | null;
  worstRating?: number | null;
};
declare function buildReviewSchema(input: ReviewInput): {
  datePublished?: string | undefined;
  itemReviewed?: SchemaReference | undefined;
  "@type": string;
  author: {
    "@type": string;
    name: string;
  };
  reviewBody: string;
  reviewRating: {
    worstRating?: number | undefined;
    bestRating?: number | undefined;
    "@type": string;
    ratingValue: number;
  };
};
//#endregion
//#region src/schema/schemas/service.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type ServiceInput = {
  id?: string | null;
  name: string;
  url: string;
  description?: string | null;
  image?: string | null;
  providerUrl?: string | null;
  price?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  currency?: string | null;
  serviceType?: string | null;
  areaServed?: string | null;
  availableChannel?: {
    serviceUrl?: string | null;
    servicePhone?: string | null;
  } | null;
};
declare function buildServiceSchema(service: ServiceInput): {
  offers?: {
    "@type": string;
    url: string;
    priceCurrency: string;
    lowPrice: number | null | undefined;
    highPrice: number | null | undefined;
    price?: undefined;
  } | {
    "@type": string;
    url: string;
    price: number | null | undefined;
    priceCurrency: string;
    lowPrice?: undefined;
    highPrice?: undefined;
  } | undefined;
  provider?: {
    "@id": string;
  } | undefined;
  image?: string | undefined;
  description?: string | undefined;
  availableChannel?: {
    servicePhone?: {
      "@type": string;
      telephone: string;
    } | undefined;
    serviceUrl?: string | undefined;
    "@type": string;
  } | undefined;
  areaServed?: {
    "@type": string;
    name: string;
  } | undefined;
  serviceType?: string | undefined;
  "@id"?: string | undefined;
  "@type": string;
  name: string;
  url: string;
};
//#endregion
//#region src/schema/schemas/website.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
type WebsiteInput = {
  url: string;
  name: string;
  description?: string | null;
  inLanguage?: string | null;
  publisher?: boolean;
  searchTemplate?: string;
};
declare function buildWebsiteSchema(input: WebsiteInput): {
  publisher?: {
    "@id": string;
  } | undefined;
  potentialAction?: {
    "@type": string;
    target: {
      "@type": string;
      urlTemplate: string;
    };
    "query-input": string;
  } | undefined;
  inLanguage?: string | undefined;
  description?: string | undefined;
  "@type": string;
  "@id": string;
  url: string;
  name: string;
};
//#endregion
//#region src/schema/organizations/organization-types.d.ts
/** Organization types supported by this builder. */
declare const organizationTypes: readonly ["Organization", "Airline", "Consortium", "Cooperative", "Corporation", "EducationalOrganization", "CollegeOrUniversity", "ElementarySchool", "HighSchool", "MiddleSchool", "Preschool", "School", "FundingScheme", "GovernmentOrganization", "LibrarySystem", "LocalBusiness", "AnimalShelter", "ArchiveOrganization", "AutomotiveBusiness", "ChildCare", "Dentist", "DryCleaningOrLaundry", "EmergencyService", "EmploymentAgency", "EntertainmentBusiness", "FinancialService", "FoodEstablishment", "GovernmentOffice", "HealthAndBeautyBusiness", "HomeAndConstructionBusiness", "InternetCafe", "LegalService", "Library", "LodgingBusiness", "MedicalBusiness", "ProfessionalService", "RadioStation", "RealEstateAgent", "RecyclingCenter", "SelfStorage", "ShoppingCenter", "SportsActivityLocation", "Store", "TelevisionStation", "TouristInformationCenter", "TravelAgency", "MedicalOrganization", "DiagnosticLab", "Hospital", "MedicalClinic", "Pharmacy", "Physician", "VeterinaryCare", "NGO", "NewsMediaOrganization", "OnlineBusiness", "OnlineStore", "PerformingGroup", "PoliticalParty", "Project", "FundingAgency", "ResearchProject", "ResearchOrganization", "SearchRescueOrganization", "SportsOrganization", "SportsTeam", "WorkersUnion"];
type OrganizationType = (typeof organizationTypes)[number];
type BaseOrganization = Extract<Organization, {
  "@type": "Organization";
}>;
type OrganizationNode<T extends OrganizationType> = (T extends "Cooperative" ? Omit<BaseOrganization, "@type"> & {
  "@type": "Cooperative";
} : Extract<Organization, {
  "@type": T;
}>) & OrganizationAdditionalProperties;
/** Build a typed organization node without adding a JSON-LD context. */
declare function buildOrganization<T extends OrganizationType>(type: T, props: Omit<OrganizationNode<T>, "@type">): OrganizationNode<T>;
type MedicalBusinessNode = Extract<MedicalBusiness$1, {
  "@type": "MedicalBusiness";
}>;
/** Construct a medical business with typed Schema.org properties and references. */
declare function medicalBusiness(props: Omit<MedicalBusinessNode, "@type">): MedicalBusinessNode;
declare function medicalOrganization(props: Omit<OrganizationNode<"MedicalOrganization">, "@type">): OrganizationNode<"MedicalOrganization">;
//#endregion
//#region src/schema/organizations/airline.d.ts
type AirlineNode = OrganizationNode<"Airline">;
type AirlineInput = Omit<AirlineNode, "@type">;
/** Create an airline node with Schema.org boarding policy and IATA properties. */
declare function buildAirline(props: AirlineInput): AirlineNode;
//#endregion
//#region src/schema/organizations/corporation.d.ts
type CorporationNode = OrganizationNode<"Corporation">;
type CorporationInput = Omit<CorporationNode, "@type">;
/** Create a corporation node; tickerSymbol identifies its traded instrument. */
declare function buildCorporation(props: CorporationInput): CorporationNode;
//#endregion
//#region src/schema/organizations/educational-organization.d.ts
type EducationalOrganizationNode = OrganizationNode<"EducationalOrganization">;
type EducationalOrganizationInput = Omit<EducationalOrganizationNode, "@type">;
/** Create an educational organization with its alumni and opening hours. */
declare function buildEducationalOrganization(props: EducationalOrganizationInput): EducationalOrganizationNode;
declare const educationalInstitutionTypes: readonly ["CollegeOrUniversity", "ElementarySchool", "HighSchool", "MiddleSchool", "Preschool", "School"];
type EducationalInstitutionType = (typeof educationalInstitutionTypes)[number];
type EducationalInstitutionNode<T extends EducationalInstitutionType> = OrganizationNode<T>;
type EducationalInstitutionInput<T extends EducationalInstitutionType> = Omit<EducationalInstitutionNode<T>, "@type">;
/** Create a more specific educational institution node. */
declare function buildEducationalInstitution<T extends EducationalInstitutionType>(type: T, props: EducationalInstitutionInput<T>): EducationalInstitutionNode<T>;
//#endregion
//#region src/schema/organizations/local-business.d.ts
declare const localBusinessTypes: readonly ["LocalBusiness", "AnimalShelter", "ArchiveOrganization", "AutomotiveBusiness", "ChildCare", "Dentist", "DryCleaningOrLaundry", "EmergencyService", "EmploymentAgency", "EntertainmentBusiness", "FinancialService", "FoodEstablishment", "GovernmentOffice", "HealthAndBeautyBusiness", "HomeAndConstructionBusiness", "InternetCafe", "LegalService", "Library", "LodgingBusiness", "MedicalBusiness", "ProfessionalService", "RadioStation", "RealEstateAgent", "RecyclingCenter", "SelfStorage", "ShoppingCenter", "SportsActivityLocation", "Store", "TelevisionStation", "TouristInformationCenter", "TravelAgency"];
type LocalBusinessType = (typeof localBusinessTypes)[number];
type LocalBusinessNode<T extends LocalBusinessType> = OrganizationNode<T>;
type LocalBusinessInput<T extends LocalBusinessType> = Omit<LocalBusinessNode<T>, "@type">;
/** Create a local business or one of its listed Schema.org subtypes. */
declare function buildLocalBusiness<T extends LocalBusinessType>(type: T, props: LocalBusinessInput<T>): LocalBusinessNode<T>;
//#endregion
//#region src/schema/organizations/medical-organization.d.ts
declare const medicalOrganizationTypes: readonly ["MedicalOrganization", "Dentist", "DiagnosticLab", "Hospital", "MedicalClinic", "Pharmacy", "Physician", "VeterinaryCare"];
type MedicalOrganizationType = (typeof medicalOrganizationTypes)[number];
type MedicalOrganizationNode<T extends MedicalOrganizationType> = OrganizationNode<T>;
type MedicalOrganizationInput<T extends MedicalOrganizationType> = Omit<MedicalOrganizationNode<T>, "@type">;
/** Create a medical organization or a supported subtype. */
declare function buildMedicalOrganization<T extends MedicalOrganizationType>(type: T, props: MedicalOrganizationInput<T>): MedicalOrganizationNode<T>;
//#endregion
//#region src/schema/organizations/online-business.d.ts
declare const onlineBusinessTypes: readonly ["OnlineBusiness", "OnlineStore"];
type OnlineBusinessType = (typeof onlineBusinessTypes)[number];
type OnlineBusinessNode<T extends OnlineBusinessType> = OrganizationNode<T>;
type OnlineBusinessInput<T extends OnlineBusinessType> = Omit<OnlineBusinessNode<T>, "@type">;
/** Create an online business or online store. */
declare function buildOnlineBusiness<T extends OnlineBusinessType>(type: T, props: OnlineBusinessInput<T>): OnlineBusinessNode<T>;
//#endregion
//#region src/schema/organizations/performing-group.d.ts
type PerformingGroupNode = OrganizationNode<"PerformingGroup">;
type PerformingGroupInput = Omit<PerformingGroupNode, "@type">;
/** Create a performing group node, suitable for use as an actor in an event or creative work. */
declare function buildPerformingGroup(props: PerformingGroupInput): PerformingGroupNode;
//#endregion
//#region src/schema/organizations/project.d.ts
declare const projectTypes: readonly ["Project", "FundingAgency", "ResearchProject"];
type ProjectType = (typeof projectTypes)[number];
type ProjectNode<T extends ProjectType> = OrganizationNode<T>;
type ProjectInput<T extends ProjectType> = Omit<ProjectNode<T>, "@type">;
/** Create a project or a supported project subtype. */
declare function buildProject<T extends ProjectType>(type: T, props: ProjectInput<T>): ProjectNode<T>;
//#endregion
//#region src/schema/organizations/sports-organization.d.ts
type SportsOrganizationNode = OrganizationNode<"SportsOrganization">;
type SportsOrganizationInput = Omit<SportsOrganizationNode, "@type">;
/** Create a sports organization with its sport and inherited organization properties. */
declare function buildSportsOrganization(props: SportsOrganizationInput): SportsOrganizationNode;
type SportsTeamNode = OrganizationNode<"SportsTeam">;
type SportsTeamInput = Omit<SportsTeamNode, "@type">;
/** Create a sports team, a more specific sports organization. */
declare function buildSportsTeam(props: SportsTeamInput): SportsTeamNode;
//#endregion
//#region src/schema/emdash/pages/types.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
declare const webPageTypes: readonly ["WebPage", "AboutPage", "CheckoutPage", "CollectionPage", "ContactPage", "FAQPage", "ImageGallery", "ItemPage", "MediaGallery", "MedicalWebPage", "ProfilePage", "QAPage", "RealEstateListing", "SearchResultsPage", "VideoGallery"];
declare function resolveWebPageType(value?: string | null): "WebPage" | "AboutPage" | "ContactPage" | "FAQPage" | "CollectionPage" | "CheckoutPage" | "ImageGallery" | "ItemPage" | "MediaGallery" | "MedicalWebPage" | "ProfilePage" | "QAPage" | "RealEstateListing" | "SearchResultsPage" | "VideoGallery";
//#endregion
//#region src/schema/emdash/article/types.d.ts
/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */
declare const articleTypes: readonly ["BlogPosting", "APIReference", "AdvertiserContentArticle", "AnalysisNewsArticle", "Article", "AskPublicNewsArticle", "BackgroundNewsArticle", "DiscussionForumPosting", "LiveBlogPosting", "MedicalScholarlyArticle", "NewsArticle", "OpinionNewsArticle", "Report", "ReportageNewsArticle", "ReviewNewsArticle", "SatiricalArticle", "ScholarlyArticle", "SocialMediaPosting", "TechArticle"];
//#endregion
export { AggregateRatingInput, type AggregateRatingSchema, type AirlineInput, type AirlineNode, type ArticleSchema, BlogInput, type BrandSchema, type BreadcrumbItem, type BreadcrumbListSchema, type ContactPoint, type CorporationInput, type CorporationNode, type CourseInstance, type CourseSchema, type EducationalInstitutionInput, type EducationalInstitutionNode, type EducationalInstitutionType, type EducationalOrganizationInput, type EducationalOrganizationNode, type EventSchema, type FAQPageSchema, type FAQQuestionSchema, type GeoCoordinates, type HowToSchema, type HowToStep, type HowToSupply, type HowToTool, ImageInput, type ImageObject, ItemListInput, type ItemListSchema, type JobPostingSchema, JsonLd, type JsonLdBase, type ListItem, type LocalBusinessNode, type LocalBusinessInput as LocalBusinessNodeInput, type LocalBusinessSchema, type LocalBusinessType, type MedicalBusiness, type MedicalOrganization, type MedicalOrganizationInput, type MedicalOrganizationNode, type MedicalOrganizationType, type MonetaryAmount, type NutritionInfo, OfferCatalogInput, type OfferSchema, type OnlineBusinessInput, type OnlineBusinessNode, type OnlineBusinessType, type OpeningHours, type OrganizationAdditionalProperties, type OrganizationNode, type OrganizationSchema, type OrganizationType, type PerformingGroupInput, type PerformingGroupNode, type PersonSchema, type PlaceSchema, PostInput, type PostalAddress, ProductInput, type ProductSchema, type ProjectInput, type ProjectNode, type ProjectType, type RatingSchema, type RecipeSchema, ReviewInput, type ReviewSchema, type SchemaGraph, type SchemaObject, type SchemaValidationResult, type SearchActionSchema, ServiceInput, type ServiceSchema, type SiteNavigationElementSchema, type SoftwareAppSchema, type SportsOrganizationInput, type SportsOrganizationNode, type SportsTeamInput, type SportsTeamNode, type ThingBase, type ValidationIssue, type VideoObjectSchema, WebPageInput, type WebSiteSchema, WebsiteInput, type WithContext, article, articleTypes, authorSchema, blogPosting, brand, breadcrumbList, buildAboutPageSchema, buildAggregateRatingSchema, buildAirline, buildBlogSchema, buildBreadcrumbSchema, buildCollectionPageSchema, buildContactPageSchema, buildCorporation, buildEducationalInstitution, buildEducationalOrganization, buildFaqSchema, buildImageSchema, buildItemListSchema, buildLocalBusiness, buildLocalBusinessSchema, buildMedicalOrganization, buildNursingHomeSchema, buildOfferCatalogSchema, buildOnlineBusiness, buildOrganization, buildPerformingGroup, buildProductSchema, buildProject, buildReviewSchema, buildServiceSchema, buildSportsOrganization, buildSportsTeam, buildWebPageSchema, buildWebsiteSchema, course, educationalInstitutionTypes, event, faqPage, howTo, imageObject, itemList, jobPosting, localBusiness, localBusinessTypes, medicalBusiness, medicalOrganization, medicalOrganizationTypes, newsArticle, onlineBusinessTypes, organization, organizationTypes, person, postSchema, product, projectTypes, recipe, resolveWebPageType, review, schemaGraph, service, siteNavigationElement, softwareApp, toJsonLdString, validateLocalBusinessRichResult, validateSchema, videoObject, webPageTypes, webSite };