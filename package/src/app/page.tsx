import {
  ArrowRight,
  Bot,
  Building2,
  Check,
  ChevronDown,
  MessageSquare,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import foundingTeamBriefingImg from "@/assets/founding-team-briefing.jpg";
import multiBranchOperationsImg from "@/assets/multi-branch-operations.jpg";
import { AgenticHeroPreview } from "@/components/AgenticHeroPreview";
import { ArticleCard } from "@/components/ArticleCard";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { JsonLd } from "@/components/JsonLd";
import { McpAgentPreview } from "@/components/McpAgentPreview";
import { ProblemSolvedShowcase } from "@/components/ProblemSolvedShowcase";
import { Reveal } from "@/components/Reveal";
import { TrackedLink } from "@/components/TrackedLink";
import { ARTICLES } from "@/data/articles";
import {
  FOUNDING_PROGRAM_BENEFITS,
  HOMEPAGE_FAQS,
  MULTI_BRANCH_BENEFITS,
  PROBLEM_CLUSTERS,
} from "@/data/homepage";
import { getAllArticleViews } from "@/lib/article-views-db";
import {
  buildCanonicalUrl,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Restaurant Workforce & Payroll Management Software | Restometry",
  },
  description:
    "Restometry is building workforce and payroll software for restaurants. Solve scheduling chaos, attendance leaks, service charge friction, and blind labor costs, with Telegram and AI assistant support. Join the waitlist.",
  keywords: [
    "restaurant payroll software",
    "payroll software for restaurants",
    "restaurant workforce management software",
    "restaurant employee scheduling software",
    "restaurant timekeeping software",
    "restaurant service charge management",
    "restaurant labor cost management",
    "multi-location restaurant payroll",
    "restaurant payroll software Philippines",
    "Telegram bot restaurant operations",
  ],
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
  openGraph: {
    type: "website",
    title: "Restaurant Workforce & Payroll Management Software | Restometry",
    description:
      "Restometry is building workforce and payroll software for restaurants. Solve scheduling chaos, attendance leaks, service charge friction, and blind labor costs. Join the waitlist.",
    url: buildCanonicalUrl("/"),
  },
  twitter: {
    card: "summary_large_image",
    title: "Restaurant Workforce & Payroll Management Software | Restometry",
    description:
      "Workforce & Payroll. Built for Restaurants. Built to connect with Telegram bots and AI assistants. Join the waitlist.",
  },
};

const ASSISTANT_PILLARS = [
  {
    icon: MessageSquare,
    title: "Quick answers right inside Telegram",
    detail:
      "Get morning staffing checks, missing clock-ins, and branch labor cost updates in the chat app you already open every day.",
  },
  {
    icon: Bot,
    title: "Works with your own AI assistants (MCP)",
    detail:
      "Restometry is being built MCP-ready so your team's approved AI assistants and bots can check live store numbers safely.",
  },
  {
    icon: ShieldCheck,
    title: "Only the right people see each branch",
    detail:
      "Every bot message or approval respects store permissions and keeps a clear record of who approved what.",
  },
  {
    icon: Workflow,
    title: "No extra dashboards to babysit",
    detail:
      "Check on three or twenty branches in thirty seconds between lunch prep and dinner rush.",
  },
] as const;

export default function HomePage() {
  const articleViews = getAllArticleViews(ARTICLES.map((article) => article.slug));

  return (
    <main id="main-content" data-restometry-page="landing">
      <JsonLd data={buildOrganizationJsonLd()} />
      <JsonLd data={buildWebSiteJsonLd()} />
      <JsonLd data={buildFaqJsonLd(HOMEPAGE_FAQS)} />

      {/* 1. HERO SECTION (Problem-to-Solved Thesis + Live Concept Preview) */}
      <section
        aria-labelledby="hero-headline"
        className="hero-ledger-surface border-b border-[var(--border-hairline)]"
      >
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-red)]">
                WORKFORCE MANAGEMENT FOR RESTAURANTS
              </p>
              <h1
                id="hero-headline"
                className="mt-4 text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-5xl lg:text-[3.35rem]"
              >
                Workforce &amp; Payroll. Built for Restaurants.
              </h1>
              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--brand-slate)] sm:text-[1.0625rem]">
                Restaurant margins leak quietly between weekly Excel rosters, store time logs,
                unplanned overtime, and cutoff spreadsheets. Restometry is being built to turn those
                daily fires into one calm, predictable workflow from shift plan to payday.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <TrackedLink
                  href="#waitlist"
                  ctaLocation="hero_primary"
                  ctaLabel="Join the Waitlist"
                  trackAsEarlyAccess
                  className="btn-tactile inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
                >
                  Join the Waitlist
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <Link
                  href="#before-after"
                  className="btn-tactile inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--brand-navy)] bg-white px-6 text-sm font-semibold text-[var(--brand-navy-deep)] hover:bg-[var(--surface-subtle)]"
                >
                  See What Solved Looks Like
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AgenticHeroPreview />
            </div>
          </div>
        </div>

        {/* Dedicated Trust Band immediately below Hero */}
        <div className="border-t border-[var(--border-hairline)] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="flex items-center gap-2 text-sm font-medium text-[var(--brand-navy)]">
              <Building2 className="h-4 w-4 shrink-0 text-[var(--brand-red)]" aria-hidden="true" />
              <span>
                Designed for growing restaurants, multi-branch businesses, and franchise operators.
              </span>
            </p>
            <Link
              href="/who-its-for"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
            >
              See who Restometry is built for
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. THE REAL PROBLEMS WE ARE SOLVING (2-Column Operational Pain Ledger) */}
      <section id="problem" aria-labelledby="problem-headline" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="problem-headline"
              className="text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
            >
              Running a Restaurant Is Hard Enough. Managing Your Workforce Shouldn&apos;t Be.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
              Restaurants do not run on fixed office schedules. Here are the four everyday
              breakdowns quietly draining margin and management time every cutoff.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-8 border-t border-[var(--border-strong)] pt-10 md:grid-cols-2">
            {PROBLEM_CLUSTERS.map((cluster, idx) => (
              <Reveal key={cluster.title} delayMs={idx * 45}>
                <article className="flex h-full flex-col justify-between border-b border-[var(--border-hairline)] pb-8">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-[var(--brand-navy-deep)]">
                      {cluster.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
                      {cluster.consequence}
                    </p>
                  </div>
                  <ul className="mt-5 space-y-2">
                    {cluster.challenges.map((challenge) => (
                      <li
                        key={challenge}
                        className="flex items-start gap-2.5 text-sm font-medium text-[var(--brand-navy)]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-red)]"
                        />
                        <span>{challenge}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT IT LOOKS LIKE WHEN SOLVED (Interactive Today vs. Solved Transformation) */}
      <section
        id="before-after"
        aria-labelledby="solved-headline"
        className="border-y border-[var(--border-hairline)] bg-[var(--surface-subtle)] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="solved-headline"
              className="text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
            >
              What Your Week Looks Like When the Problem Is Solved.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
              Walk through four recurring restaurant moments to see how daily decisions calm down
              when scheduling, attendance, payroll, and labor cost stay connected in one place.
            </p>
          </div>

          <ProblemSolvedShowcase />

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-white px-6 py-5 sm:flex-row sm:items-center">
            <p className="text-sm text-[var(--brand-slate)]">
              Operating restaurants in the Philippines? See how Restometry is being shaped around
              semi-monthly cutoffs, holiday pay, and service charge transparency.
            </p>
            <Link
              href="/restaurant-payroll-software-philippines"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--brand-red)] hover:text-[var(--brand-red-hover)]"
            >
              Philippines Payroll Overview
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. MULTI-BRANCH REALITY (Editorial Photo + Scannable Group Outcomes) */}
      <section id="multi-branch" aria-labelledby="multi-branch-headline" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2
                id="multi-branch-headline"
                className="text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
              >
                Every Employee. Every Shift. Every Branch.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
                Growing from one location to five or twenty should not force you to hire an army of
                payroll clerks. When the problem is solved, every outlet follows one clear standard
                while store managers stay focused on guests.
              </p>

              <figure className="mt-7 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-white">
                <Image
                  src={multiBranchOperationsImg}
                  alt="Restaurant operations manager reviewing daily branch staffing schedules at the service pass counter"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-auto w-full object-cover"
                />
                <figcaption className="border-t border-[var(--border-hairline)] px-4 py-2.5 text-xs text-[var(--brand-muted)]">
                  Built for owners, operations directors, and store managers coordinating shifts
                  across branches.
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {MULTI_BRANCH_BENEFITS.map((benefit) => (
                  <article
                    key={benefit.title}
                    className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-5"
                  >
                    <h3 className="text-base font-bold text-[var(--brand-navy-deep)]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--brand-slate)]">
                      {benefit.detail}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TELEGRAM BOTS & AI ASSISTANTS (MCP-READY, PLAIN LANGUAGE) */}
      <section
        id="mcp-ready"
        aria-labelledby="mcp-headline"
        className="border-y border-[var(--border-hairline)] bg-[var(--surface-subtle)] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-red)]">
                TELEGRAM &amp; AI ASSISTANT READY
              </p>
              <h2
                id="mcp-headline"
                className="mt-3 text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
              >
                Check Your Stores From Telegram or Your Own AI Assistant.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
                You should not have to open a desktop dashboard between lunch and dinner rush just
                to know how your stores are doing. Restometry is being built MCP-ready so approved
                Telegram bots and AI assistants can answer plain staffing, overtime, and labor cost
                questions directly.
              </p>

              <dl className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {ASSISTANT_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-4"
                    >
                      <dt className="flex items-center gap-2 text-sm font-bold text-[var(--brand-navy-deep)]">
                        <Icon className="h-4 w-4 shrink-0 text-[var(--brand-red)]" aria-hidden="true" />
                        <span>{pillar.title}</span>
                      </dt>
                      <dd className="mt-1.5 text-xs leading-relaxed text-[var(--brand-slate)]">
                        {pillar.detail}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <div className="mt-6">
                <Link
                  href="/articles/mcp-and-telegram-agents-for-restaurant-operations"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
                >
                  Read why we are making Restometry MCP-ready
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <McpAgentPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 6. LATEST ARTICLES & OPERATOR GUIDES (SQLite Live Views) */}
      <section id="articles" aria-labelledby="articles-headline" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2
                id="articles-headline"
                className="text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
              >
                Practical Guides on Restaurant Workforce &amp; Labor Control.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                Plain-English guides from the Restometry team on stopping labor leaks, calming
                Philippine payroll cutoffs, and using Telegram bots for store visibility.
              </p>
            </div>
            <Link
              href="/articles"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
            >
              Read all articles
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ARTICLES.map((article) => (
              <ArticleCard
                key={article.slug}
                article={article}
                views={articleViews[article.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. WAITLIST & FOUNDING RESTAURANT PROGRAM */}
      <section
        id="waitlist"
        aria-labelledby="founding-headline"
        className="border-y border-[var(--border-hairline)] bg-[var(--surface-subtle)] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-red)]">
                WAITLIST &amp; FOUNDING RESTAURANT PROGRAM
              </p>
              <h2
                id="founding-headline"
                className="mt-3 text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
              >
                Help Shape the Future of Restaurant Workforce Management.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
                We have a waitlist open for restaurant owners and operators who want to help shape
                Restometry into a workforce and payroll management solution built for real
                operational challenges.
              </p>

              <p className="mt-4 rounded-lg border-l-[3px] border-[var(--brand-navy)] bg-white px-4 py-3 text-sm leading-relaxed text-[var(--brand-navy)]">
                Restometry is being developed as a paid business platform for restaurant teams, not
                a permanently free tool. Founding clients receive preferential launch pricing and
                direct product input.
              </p>

              <ul className="mt-6 space-y-2.5">
                {FOUNDING_PROGRAM_BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm font-medium text-[var(--brand-navy-deep)]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-red)]"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <figure className="mt-7 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-white">
                <Image
                  src={foundingTeamBriefingImg}
                  alt="Restaurant branch manager leading a pre-shift briefing with dining room and kitchen staff"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-auto w-full object-cover"
                />
              </figure>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--brand-navy-deep)]">
                  Join the Waitlist &amp; Founding Client Program
                </span>
                <span className="text-xs text-[var(--brand-muted)]">
                  Takes about 2 minutes to complete
                </span>
              </div>
              <EarlyAccessForm formLocation="homepage" />
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section id="faq" aria-labelledby="faq-headline" className="py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="faq-headline"
              className="text-3xl font-bold leading-[1.14] tracking-[-0.025em] text-[var(--brand-navy-deep)] sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
              Straightforward answers about the problems Restometry is solving, Telegram and AI
              assistant support, and how to join the waitlist.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {HOMEPAGE_FAQS.map((faq) => (
              <details key={faq.question} className="faq-item group py-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-left text-base font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="faq-chevron h-5 w-5 shrink-0 text-[var(--brand-muted)]"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[68ch] pr-8 text-sm leading-relaxed text-[var(--brand-slate)]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
