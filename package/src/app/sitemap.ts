import type { MetadataRoute } from "next";
import { ARTICLE_TOPICS, ARTICLES } from "@/data/articles";
import { buildCanonicalUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildCanonicalUrl("/restaurant-payroll-software-philippines"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildCanonicalUrl("/who-its-for"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/articles"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: buildCanonicalUrl("/free-tools"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/about"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/waitlist"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildCanonicalUrl("/privacy"),
      lastModified,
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

  const topicRoutes: MetadataRoute.Sitemap = ARTICLE_TOPICS.map((topic) => ({
    url: buildCanonicalUrl(`/articles/topic/${topic.slug}`),
    lastModified,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  return [...staticRoutes, ...articleRoutes, ...topicRoutes];
}
