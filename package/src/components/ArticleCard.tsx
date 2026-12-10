import { ArrowRight, Calendar, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  ARTICLE_TOPICS_BY_SLUG,
  formatArticleDate,
  getArticleAuthor,
  type Article,
} from "@/data/articles";

interface ArticleCardProps {
  article: Article;
  views: number;
}

export function ArticleCard({ article, views }: ArticleCardProps) {
  const author = getArticleAuthor(article.authorId);

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-white transition-colors hover:border-[var(--border-strong)]">
      <div>
        <Link
          href={`/articles/${article.slug}`}
          aria-label={`Read ${article.title}`}
          className="block overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
        >
          <Image
            src={article.coverImage}
            alt={article.coverAlt}
            placeholder="blur"
            sizes="(min-width: 768px) 33vw, 100vw"
            className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        <div className="p-6 pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {article.topicSlugs.map((topicSlug) => {
              const topic = ARTICLE_TOPICS_BY_SLUG.get(topicSlug);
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

          <h3 className="mt-3.5 text-lg font-bold leading-snug tracking-tight text-[var(--brand-navy-deep)]">
            <Link href={`/articles/${article.slug}`} className="group-hover:text-[var(--brand-red)]">
              {article.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--brand-slate)]">
            {article.excerpt}
          </p>
        </div>
      </div>

      <div className="mx-6 border-t border-[var(--border-hairline)] py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Image
              src={author.avatar}
              alt={author.name}
              width={28}
              height={28}
              className="h-7 w-7 rounded-full border border-[var(--border-hairline)] object-cover"
            />
            <div className="text-xs">
              <p className="font-semibold text-[var(--brand-navy-deep)]">{author.name}</p>
              <p className="flex items-center gap-1 text-[11px] text-[var(--brand-muted)]">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <time dateTime={article.publishedAt}>{formatArticleDate(article.publishedAt)}</time>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--brand-muted)]">
            <span
              className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums"
              title="Server-side article views"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {views.toLocaleString("en-US")} {views === 1 ? "view" : "views"}
            </span>
            <Link
              href={`/articles/${article.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
            >
              Read
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
