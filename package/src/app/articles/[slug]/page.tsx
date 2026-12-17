import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import {
  ARTICLE_TOPICS_BY_SLUG,
  ARTICLES,
  ARTICLES_BY_SLUG,
  formatArticleDate,
  getArticleAuthor,
} from "@/data/articles";
import {
  buildArticleVisitorKey,
  getAllArticleViews,
  getArticleViews,
  recordArticleView,
  shouldCountArticleView,
} from "@/lib/article-views-db";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES_BY_SLUG.get(slug);
  if (!article) return {};

  const author = getArticleAuthor(article.authorId);
  const base = buildPageMetadata({
    title: article.seoTitle ?? article.title,
    description: article.description,
    path: `/articles/${article.slug}`,
    keywords: article.keywords,
  });

  return {
    ...base,
    authors: [{ name: author.name }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [author.name],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES_BY_SLUG.get(slug);

  if (!article) {
    notFound();
  }

  const reqHeaders = await headers();
  const viewCount = shouldCountArticleView(reqHeaders)
    ? recordArticleView(article.slug, {
        visitorKey: buildArticleVisitorKey(reqHeaders),
      })
    : getArticleViews(article.slug);

  const author = getArticleAuthor(article.authorId);
  const topics = article.topicSlugs
    .map((topicSlug) => ARTICLE_TOPICS_BY_SLUG.get(topicSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedArticles = ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 2);
  const relatedViews = getAllArticleViews(relatedArticles.map((item) => item.slug));

  return (
    <main id="main-content" className="bg-white">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          { name: article.title, path: `/articles/${article.slug}` },
        ])}
      />
      <JsonLd
        data={buildArticleJsonLd({
          slug: article.slug,
          title: article.title,
          description: article.description,
          imageUrl: article.coverImage.src,
          imageWidth: article.coverImage.width,
          imageHeight: article.coverImage.height,
          authorName: author.name,
          authorUrl: author.profilePath,
          authorImage: author.avatar,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          topics: topics.map((t) => t.label),
          keywords: article.keywords,
        })}
      />

      {/* Medium-Style Single-Column Editorial Reading Experience */}
      <article className="pb-16 pt-10 sm:pt-14">
        <header className="mx-auto max-w-[680px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Articles", href: "/articles" },
              { name: article.title },
            ]}
          />

          <h1 className="mt-4 text-3xl font-bold leading-[1.14] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-[2.55rem]">
            {article.title}
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-[var(--brand-slate)] sm:text-[1.2rem]">
            {article.description}
          </p>

          {/* Medium-Style Author Header */}
          <div className="mt-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href={author.profilePath} className="shrink-0">
                <Image
                  src={author.avatar}
                  alt={author.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full border border-[var(--border-hairline)] object-cover"
                />
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Link
                    href={author.profilePath}
                    className="font-semibold text-[var(--brand-navy-deep)] hover:underline"
                  >
                    {author.name}
                  </Link>
                  <span className="text-[var(--brand-muted)]">|</span>
                  <span className="text-xs text-[var(--brand-muted)]">{author.role}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-[var(--brand-muted)]">
                  <span>{article.readingTimeMinutes} min read</span>
                  <time dateTime={article.publishedAt}>
                    {formatArticleDate(article.publishedAt)}
                  </time>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Medium Top Meta Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-hairline)] py-3 text-xs text-[var(--brand-muted)]">
            <span
              data-article-views={viewCount}
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums text-[var(--brand-navy)]"
            >
              <Eye className="h-4 w-4 text-[var(--brand-muted)]" aria-hidden="true" />
              {viewCount.toLocaleString("en-US")} {viewCount === 1 ? "view" : "views"}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/articles/topic/${topic.slug}`}
                  className="rounded-md bg-[var(--surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--brand-navy)] transition-colors hover:bg-[var(--surface-tint)]"
                >
                  {topic.label}
                </Link>
              ))}
            </div>
          </div>
        </header>

        {/* Slightly Wider Breakout Cover Photograph */}
        <figure className="mx-auto mt-10 max-w-[780px] px-4 sm:px-6">
          <div className="overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)]">
            <Image
              src={article.coverImage}
              alt={article.coverAlt}
              placeholder="blur"
              priority
              sizes="(min-width: 820px) 780px, 100vw"
              className="h-auto w-full object-cover"
            />
          </div>
        </figure>

        {/* Long-Form Editorial Serif Prose */}
        <div className="mx-auto mt-10 max-w-[680px] px-4 sm:px-6">
          <div className="space-y-10">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-5">
                <h2 className="text-2xl font-bold leading-snug tracking-[-0.02em] text-[var(--brand-navy-deep)]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="font-editorial text-[1.125rem] leading-[1.82] text-[var(--brand-navy)] sm:text-[1.2rem]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="space-y-3 pl-1 pt-1">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 font-editorial text-[1.08rem] leading-[1.75] text-[var(--brand-navy)]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-navy-deep)]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {/* Bottom Topic Chips */}
          <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-7">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/articles/topic/${topic.slug}`}
                className="rounded-md bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--brand-navy)] transition-colors hover:bg-[var(--surface-tint)]"
              >
                {topic.label}
              </Link>
            ))}
          </div>

          {/* Quiet Author Footer */}
          <aside className="mt-10 border-t border-[var(--border-hairline)] pt-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <Image
                src={author.avatar}
                alt={author.name}
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 rounded-full border border-[var(--border-hairline)] object-cover"
              />
              <div>
                <p className="text-base font-bold text-[var(--brand-navy-deep)]">
                  Written by{" "}
                  <Link href={author.profilePath} className="hover:text-[var(--brand-red)]">
                    {author.name}
                  </Link>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--brand-slate)]">
                  {author.bio}
                </p>
              </div>
            </div>
          </aside>

          {/* Subtle Waitlist Callout */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-[var(--brand-navy-deep)]">
                Dealing with this in your restaurants?
              </p>
              <p className="mt-1 text-sm text-[var(--brand-slate)]">
                See{" "}
                <Link
                  href={article.relatedSolutionHref}
                  className="font-semibold text-[var(--brand-navy-deep)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--brand-red)]"
                >
                  {article.relatedSolutionLabel}
                </Link>{" "}
                or join the Restometry waitlist.
              </p>
            </div>
            <TrackedLink
              href="/waitlist"
              ctaLocation={`article_${article.slug}`}
              ctaLabel="Join the Waitlist"
              trackAsEarlyAccess
              className="btn-tactile inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
            >
              Join the Waitlist
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
          </div>

          <div className="mt-8">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All stories in Restometry Journal
            </Link>
          </div>
        </div>
      </article>

      {/* More from Restometry (Clean Medium-Style Related Rows) */}
      {relatedArticles.length > 0 ? (
        <section className="border-t border-[var(--border-hairline)] bg-[var(--surface-page)] py-14">
          <div className="mx-auto max-w-[680px] px-4 sm:px-6">
            <h2 className="text-lg font-bold tracking-tight text-[var(--brand-navy-deep)]">
              More from Restometry
            </h2>
            <div className="mt-4 divide-y divide-[var(--border-hairline)]">
              {relatedArticles.map((related) => {
                const relAuthor = getArticleAuthor(related.authorId);
                const relViews = relatedViews[related.slug] ?? 0;
                return (
                  <article key={related.slug} className="group flex items-start justify-between gap-6 py-6">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[var(--brand-slate)]">
                        <Image
                          src={relAuthor.avatar}
                          alt=""
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] rounded-full object-cover"
                        />
                        <span className="font-medium text-[var(--brand-navy)]">
                          {relAuthor.name}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold leading-snug text-[var(--brand-navy-deep)]">
                        <Link
                          href={`/articles/${related.slug}`}
                          className="transition-colors group-hover:text-[var(--brand-red)]"
                        >
                          {related.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[var(--brand-slate)]">
                        {related.excerpt}
                      </p>
                      <p className="mt-3 text-xs text-[var(--brand-muted)]">
                        {formatArticleDate(related.publishedAt)} | {related.readingTimeMinutes} min
                        read | {relViews.toLocaleString("en-US")}{" "}
                        {relViews === 1 ? "view" : "views"}
                      </p>
                    </div>
                    <Link
                      href={`/articles/${related.slug}`}
                      aria-label={`Read ${related.title}`}
                      className="mt-1 shrink-0 overflow-hidden rounded-md border border-[var(--border-hairline)]"
                    >
                      <Image
                        src={related.coverImage}
                        alt={related.coverAlt}
                        placeholder="blur"
                        sizes="120px"
                        className="h-[72px] w-[108px] object-cover"
                      />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
