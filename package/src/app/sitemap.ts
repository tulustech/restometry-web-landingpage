import type { MetadataRoute } from "next";
import {
  ARTICLE_TOPICS,
  ARTICLES,
  getArticlesByTopic,
  getLatestArticleUpdatedAt,
  isIndexableTopic,
} from "@/data/articles";
import { buildCanonicalUrl } from "@/lib/site";

const SITE_CONTENT_LAST_MODIFIED = new Date("2026-12-16T00:00:00.000Z");
const PRIVACY_LAST_MODIFIED = new Date("2026-12-10T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const latestArticleDate = getLatestArticleUpdatedAt();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildCanonicalUrl("/restaurant-payroll-software-philippines"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildCanonicalUrl("/who-its-for"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/articles"),
      lastModified: latestArticleDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: buildCanonicalUrl("/free-tools"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/about"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/waitlist"),
      lastModified: SITE_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildCanonicalUrl("/privacy"),
      lastModified: PRIVACY_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const articleRoutes: MetadataRoute.Sitemap = ARTICLES.map((article) => ({
    url: buildCanonicalUrl(`/articles/${article.slug}`),
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const topicRoutes: MetadataRoute.Sitemap = ARTICLE_TOPICS.filter((topic) =>
    isIndexableTopic(topic.slug),
  ).map((topic) => ({
    url: buildCanonicalUrl(`/articles/topic/${topic.slug}`),
    lastModified: getLatestArticleUpdatedAt(getArticlesByTopic(topic.slug)),
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  return [...staticRoutes, ...articleRoutes, ...topicRoutes];
}
