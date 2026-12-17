import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlesFeedLayout } from "@/components/ArticlesFeedLayout";
import { JsonLd } from "@/components/JsonLd";
import {
  ARTICLE_TOPICS_BY_SLUG,
  ARTICLES,
  getArticlesByTopic,
  isIndexableTopic,
} from "@/data/articles";
import { getAllArticleViews } from "@/lib/article-views-db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}): Promise<Metadata> {
  const { topic: topicSlug } = await params;
  const topic = ARTICLE_TOPICS_BY_SLUG.get(topicSlug);
  if (!topic) return {};

  return buildPageMetadata({
    title: `${topic.label} Guides`,
    description: topic.description,
    path: `/articles/topic/${topic.slug}`,
    noIndex: !isIndexableTopic(topic.slug),
  });
}

export default async function ArticleTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic: topicSlug } = await params;
  const topic = ARTICLE_TOPICS_BY_SLUG.get(topicSlug);
  if (!topic) {
    notFound();
  }

  const articles = getArticlesByTopic(topic.slug);
  const viewsBySlug = getAllArticleViews(ARTICLES.map((article) => article.slug));

  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          { name: topic.label, path: `/articles/topic/${topic.slug}` },
        ])}
      />
      <ArticlesFeedLayout
        heading={topic.label}
        subtitle={topic.description}
        activeTopicSlug={topic.slug}
        articles={articles}
        viewsBySlug={viewsBySlug}
        breadcrumbs={[
          { name: "Home", href: "/" },
          { name: "Articles", href: "/articles" },
          { name: topic.label },
        ]}
      />
    </main>
  );
}
