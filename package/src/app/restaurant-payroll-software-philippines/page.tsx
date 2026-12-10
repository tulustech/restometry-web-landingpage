import { ArrowRight, Check, ChevronDown, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Restaurant Payroll Software Philippines",
  description:
    "Restometry is building workforce and payroll software prioritized for Philippine restaurants: calmer semi-monthly cutoffs, holiday pay, attendance consolidation, and transparent service charge distribution.",
  path: "/restaurant-payroll-software-philippines",
  keywords: [
    "restaurant payroll software Philippines",
    "payroll software for restaurants Philippines",
    "restaurant timekeeping Philippines",
    "restaurant service charge distribution Philippines",
    "multi-branch restaurant payroll Philippines",
  ],
});

const PH_PAIN_POINTS = [
  {
    title: "Two-day cutoff crunches every 15th and 30th",
    detail:
      "Consolidating store time logs across Metro Manila or provincial outlets leaves HR scrambling to clean missing punches before payday.",
  },
  {
    title: "Holiday pay, night differential, and overtime mistakes",
    detail:
      "Regular holidays, special non-working days, rest-day work, and late closing shifts break easily inside manual Excel sheets.",
  },
  {
    title: "Service charge questions on payday",
    detail:
      "Calculating fair service charge shares across shifting attendance and cross-branch relievers takes hours and causes staff distrust when unclear.",
  },
  {
    title: "Statutory records across high-turnover rosters",
    detail:
      "Keeping SSS, PhilHealth, Pag-IBIG, withholding tax, and 13th-month tracking organized across multiple branches drains finance time.",
  },
] as const;

const PH_SOLVED_STATES = [
  {
    title: "Verified hours ready before cutoff day",
    detail:
      "Branch managers review late clock-ins and overtime flags daily so HR starts every semi-monthly cutoff from clean records.",
  },
  {
    title: "Service charge linked to real attendance",
    detail:
      "Branch service charge pools flow directly alongside verified worked shifts and reliever coverage for clearer employee payslips.",
  },
  {
    title: "Accurate branch-level PHP labor cost",
    detail:
      "Know what each outlet spent on regular hours and overtime relative to sales without waiting weeks for accounting reports.",
  },
  {
    title: "Built with Philippine operators first",
    detail:
      "We are validating local restaurant rules with founding Philippine restaurant groups before general launch.",
  },
] as const;

const PH_FAQS = [
  {
    question: "Is Restometry already live for Philippine payroll runs?",
    answer:
      "Not yet. Restometry is currently in early validation and product development. We are working with founding Philippine restaurant operators through our waitlist to validate semi-monthly cutoff workflows before general release.",
  },
  {
    question: "Will Restometry support service charge distribution for Philippine restaurants?",
    answer:
      "Yes. Linking collected branch service charge pools to verified attendance and providing clear employee breakdowns are core planned capabilities.",
  },
  {
    question: "Do we need to replace our existing POS system?",
    answer:
      "No. Restometry is not a POS register system. It is designed to work alongside your current POS rather than forcing your team to replace store hardware.",
  },
  {
    question: "How can Philippine restaurant owners join the waitlist?",
    answer:
      "Join the waitlist and share your branch count, current payroll process, and biggest cutoff headache so our team can reach out directly.",
  },
] as const;

export default function PhilippinesPayrollPage() {
  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          {
            name: "Restaurant Payroll Software Philippines",
            path: "/restaurant-payroll-software-philippines",
          },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(PH_FAQS)} />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Restaurant Payroll Software Philippines" },
            ]}
          />

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-white px-3 py-1 text-xs font-semibold text-[var(--brand-navy)]">
                <Info className="h-3.5 w-3.5 text-[var(--brand-red)]" aria-hidden="true" />
                <span>In Development | Prioritizing Philippine Restaurants</span>
              </div>

              <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl lg:text-5xl">
                Calmer Restaurant Payroll &amp; Service Charge for Philippine Operators.
              </h1>
              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[var(--brand-slate)] sm:text-lg">
                Semi-monthly cutoffs, holiday pay layers, night differentials, cross-branch
                relievers, and service charge pools should not turn every 15th and 30th into a
                spreadsheet fire drill. Restometry is being built around how Philippine restaurants
                actually run.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <TrackedLink
                  href="/waitlist?interest=payroll-management"
                  ctaLocation="ph_payroll_hero"
                  ctaLabel="Join the Waitlist"
                  trackAsEarlyAccess
                  className="btn-tactile inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
                >
                  Join the Waitlist
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
                <Link
                  href="/#before-after"
                  className="btn-tactile inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--brand-navy)] bg-white px-6 text-sm font-semibold text-[var(--brand-navy-deep)] hover:bg-[var(--surface-subtle)]"
                >
                  See What Solved Looks Like
                </Link>
              </div>
            </div>

            <aside
              className="overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-white lg:col-span-5"
              style={{ boxShadow: "var(--shadow-card)" }}
              aria-label="Philippine restaurant cutoff conceptual preview"
            >
              <div className="bg-[var(--brand-navy-deep)] px-5 py-3.5 text-white">
                <p className="text-xs font-semibold">Semi-Monthly Cutoff Snapshot</p>
                <p className="mt-0.5 font-mono text-[11px] text-white/80">
                  Concept Preview | Sample 3-Branch Group (PHP)
                </p>
              </div>
              <dl className="divide-y divide-[var(--border-hairline)]">
                <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div>
                    <dt className="text-xs font-semibold text-[var(--brand-navy-deep)]">
                      Cutoff Period
                    </dt>
                    <dd className="mt-0.5 text-[11px] text-[var(--brand-muted)]">
                      3 Metro Manila branches consolidated
                    </dd>
                  </div>
                  <dd className="shrink-0 font-mono text-sm font-semibold text-[var(--brand-navy-deep)]">
                    May 1 - 15
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div>
                    <dt className="text-xs font-semibold text-[var(--brand-navy-deep)]">
                      Holiday &amp; Night Diff Shifts
                    </dt>
                    <dd className="mt-0.5 text-[11px] text-[var(--brand-muted)]">
                      Reviewed before payroll run
                    </dd>
                  </div>
                  <dd className="shrink-0 font-mono text-sm font-semibold text-[var(--brand-navy-deep)]">
                    Verified
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div>
                    <dt className="text-xs font-semibold text-[var(--brand-navy-deep)]">
                      Service Charge Pool
                    </dt>
                    <dd className="mt-0.5 text-[11px] text-[var(--brand-muted)]">
                      Linked to actual worked shifts
                    </dd>
                  </div>
                  <dd className="shrink-0 font-mono text-sm font-semibold text-[var(--brand-navy-deep)]">
                    PHP 94,600
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 bg-[var(--brand-red-soft)] px-5 py-3.5">
                  <div>
                    <dt className="text-xs font-semibold text-[var(--brand-navy-deep)]">
                      Approval Status
                    </dt>
                    <dd className="mt-0.5 text-[11px] text-[var(--brand-muted)]">
                      Ready for HR &amp; Finance sign-off
                    </dd>
                  </div>
                  <dd className="shrink-0 font-mono text-sm font-semibold text-[var(--brand-navy-deep)]">
                    2 / 3 Stores
                  </dd>
                </div>
              </dl>
              <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-5 py-2.5 text-[11px] text-[var(--brand-muted)]">
                Illustrative concept preview using sample restaurant figures.
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)] sm:text-3xl">
              What Makes Philippine Restaurant Payroll Exhausting Today
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PH_PAIN_POINTS.map((point) => (
              <article
                key={point.title}
                className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-6"
              >
                <h3 className="text-base font-bold text-[var(--brand-navy-deep)]">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--brand-slate)]">
                  {point.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border-hairline)] bg-[var(--surface-subtle)] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)] sm:text-3xl">
              What Cutoff Week Looks Like When Solved
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PH_SOLVED_STATES.map((item) => (
              <article
                key={item.title}
                className="flex items-start gap-3 rounded-[10px] border border-[var(--border-hairline)] bg-white p-6"
              >
                <Check
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-red)]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-base font-bold text-[var(--brand-navy-deep)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--brand-slate)]">
                    {item.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)] sm:text-3xl">
            Common Questions
          </h2>
          <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {PH_FAQS.map((faq) => (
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

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-subtle)] p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-[var(--brand-navy-deep)]">
                Run restaurants in the Philippines?
              </h3>
              <p className="mt-1 text-sm text-[var(--brand-slate)]">
                Join our waitlist to help shape local payroll and service charge workflows.
              </p>
            </div>
            <TrackedLink
              href="/waitlist?interest=payroll-management"
              ctaLocation="ph_payroll_bottom"
              ctaLabel="Join the Waitlist"
              trackAsEarlyAccess
              className="btn-tactile inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
            >
              Join the Waitlist
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
          </div>
        </div>
      </section>
    </main>
  );
}
