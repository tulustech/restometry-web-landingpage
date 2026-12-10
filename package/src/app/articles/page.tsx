import type { Metadata } from "next";
import { ArticlesFeedLayout } from "@/components/ArticlesFeedLayout";
import { JsonLd } from "@/components/JsonLd";
import { ARTICLES } from "@/data/articles";
import { getAllArticleViews } from "@/lib/article-views-db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Restaurant Workforce, Payroll & Operations Articles",
  description:
    "Operator guides on solving restaurant labor cost leakage, Philippine payroll and service charge preparation, multi-branch staffing, and Telegram/AI assistant workflows.",
  path: "/articles",
  keywords: [
    "restaurant workforce management articles",
    "restaurant payroll guide Philippines",
    "restaurant labor cost control",
    "MCP restaurant automation",
  ],
});

export default function ArticlesIndexPage() {
  const viewsBySlug = getAllArticleViews(ARTICLES.map((article) => article.slug));

  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
        ])}
      />
      <ArticlesFeedLayout
        heading="Restometry Journal"
        subtitle="Plain-English writing on fixing restaurant labor leakage, calming cutoff payroll, and keeping multi-branch teams running smoothly."
        articles={ARTICLES}
        viewsBySlug={viewsBySlug}
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "Articles" }]}
      />
    </main>
  );
}
