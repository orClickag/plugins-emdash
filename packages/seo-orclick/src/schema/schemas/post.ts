/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { articleTypes } from "../emdash/article/types.js";
import { authorSchema } from "./author.js";

export type PostInput = {
  title?: string | null;
  description?: string | null;
  heroImage?: string | null;
  pubDate?: string | null;
  updatedDate?: string | null;
  article?: {
    schemaType?: string | null;
    author?: { name?: string | null; url?: string | null } | null;
    articleSection?: string | null;
    keywords?: ReadonlyArray<string | null> | null;
    inLanguage?: string | null;
  } | null;
};

export function postSchema(
  post: PostInput,
  url: string,
  websiteUrl: string,
  publisher = false,
  options: {
    author?: Parameters<typeof authorSchema>[0] | null;
    inLanguage?: string | null;
  } = {},
) {
  const article = post.article;
  const author =
    options.author ??
    (article?.author?.name
      ? { name: article.author.name, url: article.author.url }
      : null);
  const language = article?.inLanguage || options.inLanguage;
  const keywords = article?.keywords?.filter((word) => word?.trim());
  return {
    "@type":
      articleTypes.find((type) => type === article?.schemaType) ??
      "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    ...(author && { author: authorSchema(author) }),
    ...(language && { inLanguage: language }),
    ...(article?.articleSection && { articleSection: article.articleSection }),
    ...(keywords?.length && { keywords }),
    ...(post.description && { description: post.description }),
    ...(post.heroImage && { image: new URL(post.heroImage, url).href }),
    ...(post.pubDate && { datePublished: post.pubDate }),
    ...(post.updatedDate && { dateModified: post.updatedDate }),
    ...(publisher && { publisher: { "@id": `${websiteUrl}/#organization` } }),
  };
}
