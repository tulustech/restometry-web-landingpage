import { Check } from "lucide-react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { JsonLd } from "@/components/JsonLd";
import { FOUNDING_PROGRAM_BENEFITS } from "@/data/homepage";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Join the Waitlist | Restometry Founding Restaurant Program",
  description:
    "Join the Restometry waitlist. Help shape workforce and payroll software built for restaurants and receive priority founding client access and preferential launch pricing.",
  path: "/waitlist",
});

export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string; pilot?: string }>;
}) {
  const params = await searchParams;

  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Join the Waitlist", path: "/waitlist" },
        ])}
      />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Join the Waitlist" }]} />

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-red)]">
                WAITLIST &amp; FOUNDING RESTAURANT PROGRAM
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl">
                Join the Restometry Waitlist.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)]">
                We have an active waitlist for restaurant owners, operations directors, and
                HR/payroll leads ahead of our initial rollout. Join now to reserve priority access
                and help shape Restometry around real restaurant operations.
              </p>

              <div className="mt-6 rounded-[10px] border border-[var(--border-hairline)] bg-white p-5">
                <h2 className="text-sm font-bold text-[var(--brand-navy-deep)]">
                  What Waitlist &amp; Founding Clients Receive
                </h2>
                <ul className="mt-3.5 space-y-2.5">
                  {FOUNDING_PROGRAM_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm text-[var(--brand-slate)]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-red)]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[var(--brand-muted)]">
                Restometry is being built as a paid B2B software platform, not a permanently free
                tool. Joining the waitlist carries no financial obligation today and helps us
                prioritize onboarding for qualified restaurant groups.
              </p>
            </div>

            <div className="lg:col-span-7">
              <EarlyAccessForm
                formLocation="early_access_page"
                initialFeatureInterest={params.interest}
                initialPilotInterest={params.pilot}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
