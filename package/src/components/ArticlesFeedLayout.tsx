import { ArrowRight, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/Breadcrumbs";
import { TrackedLink } from "@/components/TrackedLink";
import {
  ARTICLE_TOPICS,
  ARTICLE_TOPICS_BY_SLUG,
  ARTICLES,
  formatArticleDate,
  getArticleAuthor,
  type Article,
} from "@/data/articles";

interface ArticlesFeedLayoutProps {
  heading: string;
  subtitle: string;
  activeTopicSlug?: string;
  articles: ReadonlyArray<Article>;
  viewsBySlug: Record<string, number>;
  breadcrumbs: ReadonlyArray<BreadcrumbItem>;
}

export function ArticlesFeedLayout({
  heading,
  subtitle,
  activeTopicSlug,
  articles,
  viewsBySlug,
  breadcrumbs,
}: ArticlesFeedLayoutProps) {
  const popularArticles = [...ARTICLES].sort(
    (a, b) => (viewsBySlug[b.slug] ?? 0) - (viewsBySlug[a.slug] ?? 0),
  );
  const defaultAuthor = getArticleAuthor();

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1192px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Primary Medium-Style Editorial Feed */}
          <div className="pb-16 pt-8 lg:col-span-8 lg:border-r lg:border-[var(--border-hairline)] lg:pr-12 lg:pt-10">
            <Breadcrumbs items={breadcrumbs} />

            {/* Clean Editorial Page Heading */}
            <header className="pb-6">
              <h1 className="text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl">
                {heading}
              </h1>
              <p className="mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-[var(--brand-slate)]">
                {subtitle}
              </p>
            </header>

            {/* Medium-Style Horizontal Topic Tabs */}
            <nav
              aria-label="Article topics"
              className="flex items-center gap-6 overflow-x-auto border-b border-[var(--border-hairline)]"
            >
              <Link
                href="/articles"
                aria-current={!activeTopicSlug ? "page" : undefined}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm transition-colors ${
                  !activeTopicSlug
                    ? "border-[var(--brand-navy-deep)] font-semibold text-[var(--brand-navy-deep)]"
                    : "border-transparent font-medium text-[var(--brand-muted)] hover:text-[var(--brand-navy-deep)]"
                }`}
              >
                All Stories
              </Link>
              {ARTICLE_TOPICS.map((topic) => {
                const isActive = activeTopicSlug === topic.slug;
                return (
                  <Link
                    key={topic.slug}
                    href={`/articles/topic/${topic.slug}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`whitespace-nowrap border-b-2 pb-3 text-sm transition-colors ${
                      isActive
                        ? "border-[var(--brand-navy-deep)] font-semibold text-[var(--brand-navy-deep)]"
                        : "border-transparent font-medium text-[var(--brand-muted)] hover:text-[var(--brand-navy-deep)]"
                    }`}
                  >
                    {topic.label}
                  </Link>
                );
              })}
            </nav>

            {/* Editorial Story Stream */}
            <div className="divide-y divide-[var(--border-hairline)]">
              {articles.map((article) => {
                const author = getArticleAuthor(article.authorId);
                const primaryTopic = ARTICLE_TOPICS_BY_SLUG.get(article.topicSlugs[0] ?? "");
                const views = viewsBySlug[article.slug] ?? 0;

                return (
                  <article key={article.slug} className="group py-8">
                    {/* Micro-byline */}
                    <div className="flex items-center gap-2 text-xs text-[var(--brand-slate)]">
                      <Image
                        src={author.avatar}
                        alt={author.name}
                        width={22}
                        height={22}
                        className="h-[22px] w-[22px] rounded-full border border-[var(--border-hairline)] object-cover"
                      />
                      <Link
                        href={author.profilePath}
                        className="font-semibold text-[var(--brand-navy-deep)] hover:underline"
                      >
                        {author.name}
                      </Link>
                      {primaryTopic ? (
                        <>
                          <span className="text-[var(--brand-muted)]">in</span>
                          <Link
                            href={`/articles/topic/${primaryTopic.slug}`}
                            className="font-medium text-[var(--brand-navy)] hover:text-[var(--brand-red)]"
                          >
                            {primaryTopic.label}
                          </Link>
                        </>
                      ) : null}
                    </div>

                    {/* Title + Deck + Thumbnail */}
                    <div className="mt-3 flex items-start justify-between gap-5 sm:gap-9">
                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-bold leading-[1.24] tracking-[-0.02em] text-[var(--brand-navy-deep)] sm:text-[1.375rem]">
                          <Link
                            href={`/articles/${article.slug}`}
                            className="transition-colors group-hover:text-[var(--brand-red)]"
                          >
                            {article.title}
                          </Link>
                        </h2>
                        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-[var(--brand-slate)]">
                          {article.excerpt}
                        </p>

                        {/* Quiet Bottom Meta Row */}
                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--brand-muted)]">
                          <time dateTime={article.publishedAt}>
                            {formatArticleDate(article.publishedAt)}
                          </time>
                          <span>{article.readingTimeMinutes} min read</span>
                          <span
                            className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--brand-slate)]"
                            title="Server-side article views"
                          >
                            <Eye className="h-3.5 w-3.5 text-[var(--brand-muted)]" aria-hidden="true" />
                            {views.toLocaleString("en-US")} {views === 1 ? "view" : "views"}
                          </span>
                          {article.topicSlugs.slice(0, 2).map((slug) => {
                            const topic = ARTICLE_TOPICS_BY_SLUG.get(slug);
                            if (!topic) return null;
                            return (
                              <Link
                                key={topic.slug}
                                href={`/articles/topic/${topic.slug}`}
                                className="rounded-md bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--brand-navy)] transition-colors hover:bg-[var(--surface-tint)]"
                              >
                                {topic.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      <Link
                        href={`/articles/${article.slug}`}
                        aria-label={`Read ${article.title}`}
                        className="mt-1 shrink-0 overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                      >
                        <Image
                          src={article.coverImage}
                          alt={article.coverAlt}
                          placeholder="blur"
                          sizes="(min-width: 640px) 160px, 96px"
                          className="h-[72px] w-[96px] object-cover transition-transform duration-300 group-hover:scale-[1.03] sm:h-[106px] sm:w-[160px]"
                        />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Sticky Right Rail (Medium Discovery Sidebar) */}
          <aside className="border-t border-[var(--border-hairline)] py-10 lg:col-span-4 lg:border-t-0 lg:pl-10">
            <div className="space-y-10 lg:sticky lg:top-[88px]">
              {/* Popular / Most Read */}
              <section aria-labelledby="most-read-heading">
                <h2
                  id="most-read-heading"
                  className="text-sm font-bold tracking-tight text-[var(--brand-navy-deep)]"
                >
                  Most Read
                </h2>
                <div className="mt-4 space-y-5">
                  {popularArticles.map((article) => {
                    const author = getArticleAuthor(article.authorId);
                    const views = viewsBySlug[article.slug] ?? 0;
                    return (
                      <article key={article.slug} className="group">
                        <div className="flex items-center gap-2 text-xs text-[var(--brand-slate)]">
                          <Image
                            src={author.avatar}
                            alt=""
                            width={18}
                            height={18}
                            className="h-[18px] w-[18px] rounded-full object-cover"
                          />
                          <span className="font-medium text-[var(--brand-navy)]">
                            {author.name}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold leading-snug text-[var(--brand-navy-deep)]">
                          <Link
                            href={`/articles/${article.slug}`}
                            className="transition-colors group-hover:text-[var(--brand-red)]"
                          >
                            {article.title}
                          </Link>
                        </h3>
                        <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--brand-muted)]">
                          {formatArticleDate(article.publishedAt)} | {views.toLocaleString("en-US")}{" "}
                          {views === 1 ? "view" : "views"}
                        </p>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Recommended Topics */}
              <section
                aria-labelledby="topics-rail-heading"
                className="border-t border-[var(--border-hairline)] pt-8"
              >
                <h2
                  id="topics-rail-heading"
                  className="text-sm font-bold tracking-tight text-[var(--brand-navy-deep)]"
                >
                  Recommended Topics
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ARTICLE_TOPICS.map((topic) => {
                    const isActive = activeTopicSlug === topic.slug;
                    return (
                      <Link
                        key={topic.slug}
                        href={`/articles/topic/${topic.slug}`}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-[var(--brand-navy-deep)] text-white"
                            : "bg-[var(--surface-subtle)] text-[var(--brand-navy)] hover:bg-[var(--surface-tint)]"
                        }`}
                      >
                        {topic.label}
                      </Link>
                    );
                  })}
                </div>
              </section>

              {/* Editorial Waitlist Box */}
              <section className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-5">
                <div className="flex items-center gap-3">
                  <Image
                    src={defaultAuthor.avatar}
                    alt={defaultAuthor.name}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full border border-[var(--border-hairline)] bg-white object-contain p-0.5"
                  />
                  <div>
                    <p className="text-sm font-bold text-[var(--brand-navy-deep)]">
                      Restometry Journal
                    </p>
                    <p className="text-xs text-[var(--brand-muted)]">
                      Published by {defaultAuthor.name}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--brand-slate)]">
                  Practical writing on solving restaurant scheduling, attendance, payroll, and
                  multi-branch labor cost challenges.
                </p>
                <div className="mt-4">
                  <TrackedLink
                    href="/waitlist"
                    ctaLocation="articles_sidebar"
                    ctaLabel="Join the Waitlist"
                    trackAsEarlyAccess
                    className="btn-tactile inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-red)] px-4 text-xs font-semibold text-white hover:bg-[var(--brand-red-hover)]"
                  >
                    Join the Waitlist
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </section>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
