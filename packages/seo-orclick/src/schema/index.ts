/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// Types
export type {
  JsonLdBase,
  ThingBase,
  ImageObject,
  PersonSchema,
  OrganizationSchema,
  ContactPoint,
  PostalAddress,
  ArticleSchema,
  ProductSchema,
  OfferSchema,
  AggregateRatingSchema,
  ReviewSchema,
  RatingSchema,
  FAQPageSchema,
  FAQQuestionSchema,
  BreadcrumbListSchema,
  BreadcrumbItem,
  LocalBusinessSchema,
  OpeningHours,
  GeoCoordinates,
  EventSchema,
  RecipeSchema,
  NutritionInfo,
  HowToSchema,
  HowToStep,
  HowToSupply,
  HowToTool,
  MonetaryAmount,
  VideoObjectSchema,
  CourseSchema,
  CourseInstance,
  JobPostingSchema,
  SoftwareAppSchema,
  WebSiteSchema,
  SearchActionSchema,
  ItemListSchema,
  ListItem,
  ServiceSchema,
  BrandSchema,
  SiteNavigationElementSchema,
  SchemaObject,
  WithContext,
  SchemaGraph,
} from "./types.js";

// Builder Functions
export {
  article,
  blogPosting,
  newsArticle,
  product,
  faqPage,
  breadcrumbList,
  localBusiness,
  organization,
  person,
  event,
  recipe,
  howTo,
  videoObject,
  course,
  jobPosting,
  softwareApp,
  webSite,
  itemList,
  review,
  service,
  brand,
  siteNavigationElement,
  imageObject,
  schemaGraph,
  toJsonLdString,
} from "./builders.js";

// Validation
export {
  validateSchema,
  validateLocalBusinessRichResult,
} from "./validation.js";
export type { ValidationIssue, SchemaValidationResult } from "./validation.js";

// Astro component and script-safe JSON-LD serialization
export { JsonLd } from "./jsonld.js";

// Structured-data builders for common page and content types.
export * from "./schemas/about-page.js";
export * from "./schemas/aggregate-rating.js";
export * from "./schemas/author.js";
export * from "./schemas/blog.js";
export * from "./schemas/breadcrumbs.js";
export * from "./schemas/collection-page.js";
export * from "./schemas/contact-page.js";
export * from "./schemas/faq.js";
export * from "./schemas/image.js";
export * from "./schemas/item-list.js";
export * from "./schemas/local-business.js";
export * from "./schemas/nursing-home.js";
export * from "./schemas/offer-catalog.js";
export * from "./schemas/page.js";
export * from "./schemas/post.js";
export * from "./schemas/product.js";
export * from "./schemas/review.js";
export * from "./schemas/service.js";
export * from "./schemas/website.js";

export type { PlaceSchema } from "./place.js";
export * from "./organizations/index.js";

export { resolveWebPageType, webPageTypes } from "./emdash/pages/types.js";
export { articleTypes } from "./emdash/article/types.js";
