import { ArrowRight, Check, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Who Restometry Is Built For | Restaurant Owners, Groups & HR Teams",
  description:
    "Restometry is designed for multi-branch restaurant owners, restaurant groups, franchise operators, QSR and full-service brands, operations directors, and HR/payroll managers.",
  path: "/who-its-for",
  keywords: [
    "multi-branch restaurant payroll",
    "restaurant group workforce management",
    "franchise restaurant payroll software",
    "restaurant HR and payroll software",
  ],
});

const CUSTOMER_SEGMENTS = [
  {
    title: "Multi-Branch Restaurant Owners",
    description:
      "Owners scaling from 2 to 20+ outlets who need reliable labor cost visibility and clean payroll controls without sitting in every store every day.",
    priorities: ["Branch-by-branch labor cost %", "Cross-branch reliever visibility", "Standardized manager approvals"],
  },
  {
    title: "Restaurant Groups & Hospitality Concepts",
    description:
      "Multi-concept groups operating different service models under one back office that need unified workforce records without forcing identical store schedules.",
    priorities: ["Consolidated group payroll prep", "Brand and outlet cost attribution", "Consistent attendance rules"],
  },
  {
    title: "Franchise Owners & Operators",
    description:
      "Franchisees running multiple stores who must protect tight store-level margins and keep staffing standards repeatable as new locations open.",
    priorities: ["Repeatable shift templates", "Overtime drift alerts", "Audit-ready attendance logs"],
  },
  {
    title: "Quick-Service Restaurants (QSR)",
    description:
      "High-volume counter and delivery formats where hourly staffing precision during peak windows directly determines store profitability.",
    priorities: ["Demand-aligned shift windows", "Fast schedule adjustments", "High-volume attendance matching"],
  },
  {
    title: "Casual & Fine-Dining Restaurants",
    description:
      "Full-service concepts balancing kitchen brigades, dining floor teams, split shifts, and transparent service charge distribution.",
    priorities: ["Service charge pool calculation", "Clear employee compensation records", "Split-shift and closing coverage"],
  },
  {
    title: "Restaurant Operations Directors",
    description:
      "Ops leaders coaching branch managers across territories who need early warnings on overstaffing, understaffing, and unplanned overtime.",
    priorities: ["Planned vs. actual hours", "Daily exception tracking", "Store-level labor comparison"],
  },
  {
    title: "HR & Payroll Managers",
    description:
      "Back-office payroll leads who currently lose days every cutoff consolidating store logs, chasing manager sign-offs, and fixing formula errors.",
    priorities: ["Single consolidated attendance feed", "Structured cutoff approval workflow", "Cleaner payslip preparation"],
  },
  {
    title: "Food & Beverage Hospitality Businesses",
    description:
      "Cafes, bakeries, commissary-backed dining brands, and hospitality venues managing shift-based frontline teams alongside central production staff.",
    priorities: ["Commissary + outlet rosters", "Shared staff assignment tracking", "Unified cutoff calendars"],
  },
] as const;

export default function WhoItsForPage() {
  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Who It's For", path: "/who-its-for" },
        ])}
      />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Who It's For" }]} />
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl lg:text-5xl">
              Built for Restaurant Decision-Makers Ready to Outgrow Spreadsheets.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)] sm:text-lg">
              Restometry is being designed for restaurant businesses that treat workforce management
              and labor cost control as core operational priorities, starting with Philippine
              operators and built for international expansion.
            </p>
          </div>
        </div>
      </section>

      {/* Segments Grid */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CUSTOMER_SEGMENTS.map((segment) => (
              <article
                key={segment.title}
                className="flex flex-col justify-between rounded-[10px] border border-[var(--border-hairline)] bg-white p-6 sm:p-7"
              >
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[var(--brand-navy-deep)]">
                    {segment.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
                    {segment.description}
                  </p>
                </div>
                <ul className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4">
                  {segment.priorities.map((priority) => (
                    <li
                      key={priority}
                      className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-navy)]"
                    >
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[var(--brand-red)]"
                        aria-hidden="true"
                      />
                      <span>{priority}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Honest Positioning Distinction */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--surface-subtle)] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)] sm:text-3xl">
              What Restometry Is Building, and What It Is Not
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
              Clarity saves everyone time. Restometry focuses exclusively on restaurant workforce
              and compensation operations.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[10px] border border-[var(--border-strong)] bg-white p-6 sm:p-7">
              <h3 className="text-base font-bold text-[var(--brand-navy-deep)]">
                Restometry Is Being Built As
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[var(--brand-slate)]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-success)]" aria-hidden="true" />
                  <span>A dedicated restaurant workforce and payroll management platform</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-success)]" aria-hidden="true" />
                  <span>Built around shift rosters, relievers, attendance exceptions, and service charge pools</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-success)]" aria-hidden="true" />
                  <span>A paid B2B tool designed for operators seeking dependable labor cost control</span>
                </li>
              </ul>
            </div>

            <div className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-6 sm:p-7">
              <h3 className="text-base font-bold text-[var(--brand-navy-deep)]">
                Restometry Is Not
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[var(--brand-slate)]">
                <li className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-muted)]" aria-hidden="true" />
                  <span>A point-of-sale (POS) register or kitchen ordering system</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-muted)]" aria-hidden="true" />
                  <span>A generic office HRIS built around nine-to-five salaried teams</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-muted)]" aria-hidden="true" />
                  <span>A permanently free spreadsheet template or barebones payroll add-on</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[var(--border-strong)] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-bold text-[var(--brand-navy-deep)]">
                Does this match your restaurant operation?
              </h2>
              <p className="mt-1 text-sm text-[var(--brand-slate)]">
                Join the waitlist for our Founding Restaurant Program and help shape our first
                release.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <TrackedLink
                href="/waitlist"
                ctaLocation="who_its_for_bottom"
                ctaLabel="Join the Waitlist"
                trackAsEarlyAccess
                className="btn-tactile inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
              >
                Join the Waitlist
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
              <Link
                href="/#before-after"
                className="btn-tactile inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--brand-navy-deep)] hover:bg-[var(--surface-subtle)]"
              >
                See What Solved Looks Like
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
