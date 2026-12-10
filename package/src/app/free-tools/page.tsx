import { ArrowRight, Calculator, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { PLANNED_FREE_TOOLS } from "@/data/free-tools";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Restaurant Labor & Payroll Calculators (Upcoming)",
  description:
    "Explore Restometry's upcoming free calculators for restaurant owners: labor cost, manpower requirements, service charge distribution, overtime, payroll, and prime cost.",
  path: "/free-tools",
  keywords: [
    "restaurant labor cost calculator",
    "restaurant service charge calculator",
    "restaurant payroll calculator",
    "restaurant overtime calculator",
    "restaurant prime cost calculator",
    "restaurant manpower calculator",
  ],
});

export default function FreeToolsPage() {
  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Free Tools", path: "/free-tools" },
        ])}
      />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Free Tools" }]} />
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl lg:text-5xl">
              Practical Calculators Built for Restaurant Operators.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)] sm:text-lg">
              We are preparing a focused library of free operational calculators to help owners,
              branch managers, and HR leads sanity-check staffing, overtime, service charge pools,
              and labor margins.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-start gap-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-subtle)] p-5">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-navy)]"
              aria-hidden="true"
            />
            <div className="text-sm leading-relaxed text-[var(--brand-slate)]">
              <strong className="font-semibold text-[var(--brand-navy-deep)]">
                Accuracy before speed:
              </strong>{" "}
              Calculators involving Philippine payroll tables, overtime multipliers, or service
              charge distribution rules are being validated against current local regulations before
              publication. Join the waitlist to vote on which tool we release first.
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {PLANNED_FREE_TOOLS.map((tool) => (
              <article
                id={tool.slug}
                key={tool.slug}
                className="flex flex-col justify-between rounded-[10px] border border-[var(--border-hairline)] bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]">
                      <Calculator
                        className="h-5 w-5 text-[var(--brand-navy-deep)]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-muted)]">
                      Planned Tool
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold tracking-tight text-[var(--brand-navy-deep)]">
                    {tool.name}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
                    {tool.summary}
                  </p>
                  <p className="mt-3 text-xs text-[var(--brand-navy)]">
                    <strong className="font-semibold">Planned output:</strong>{" "}
                    {tool.whatItEstimates}
                  </p>
                  {tool.regulatoryNote ? (
                    <p className="mt-3 rounded-md border-l-2 border-[var(--brand-navy)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--brand-muted)]">
                      {tool.regulatoryNote}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                  <Link
                    href={tool.relatedSolutionHref}
                    className="text-xs font-semibold text-[var(--brand-navy)] hover:text-[var(--brand-red)]"
                  >
                    Related: {tool.relatedSolutionLabel}
                  </Link>
                  <TrackedLink
                    href={`/waitlist?interest=${encodeURIComponent(tool.featureInterestKey)}`}
                    ctaLocation={`free_tools_${tool.slug}`}
                    ctaLabel="Join the Waitlist"
                    trackAsEarlyAccess
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-red)] hover:text-[var(--brand-red-hover)]"
                  >
                    Join the waitlist
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
