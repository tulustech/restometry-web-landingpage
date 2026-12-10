import { ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import foundingTeamBriefingImg from "@/assets/founding-team-briefing.jpg";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { buildBreadcrumbJsonLd, buildPageMetadata, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "About Restometry | Built & Run by Conneqly",
  description:
    "Learn about Restometry, founded by Marco Mejia of Conneqly (conneqly.com) to help restaurants care for their people while taking control of labor costs.",
  path: "/about",
});

export default function AboutPage() {
  const siteUrl = getSiteUrl();
  const aboutOrganizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Restometry",
    url: siteUrl,
    founder: {
      "@type": "Person",
      name: "Marco Mejia",
      image: `${siteUrl}/assets/marco-mejia.webp`,
    },
    parentOrganization: {
      "@type": "Organization",
      name: "Conneqly",
      url: "https://conneqly.com",
      logo: `${siteUrl}/assets/conneqly-logo-mark.webp`,
    },
  };

  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <JsonLd data={aboutOrganizationJsonLd} />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "About" }]} />
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl lg:text-5xl">
              Helping Restaurants Care for Their People and Control Labor Costs.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--brand-slate)] sm:text-lg">
              Restometry is being built from the ground up around one conviction: technology should
              adapt to how restaurants actually operate rather than forcing hospitality teams to
              overhaul floor workflows around generic office software.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-8 lg:col-span-7">
              <div>
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)]">
                  Why We Are Building Restometry
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  Restaurants run on tight margins and human energy. Yet most owners and payroll
                  managers still bridge weekly shift schedules, store time logs, cross-branch
                  relievers, overtime approvals, and service charge pools through disconnected
                  spreadsheets.
                </p>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  When workforce administration is messy, everybody loses. Owners discover labor
                  cost overruns weeks too late, store managers lose evenings to paperwork, and
                  frontline staff wait for answers about their pay and service charge shares.
                </p>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-8">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)]">
                  Founded by Marco Mejia, Run by Conneqly
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  Restometry is another platform maintained and run by{" "}
                  <a
                    href="https://conneqly.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--brand-navy-deep)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--brand-red)]"
                  >
                    Conneqly
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  , founded by{" "}
                  <strong className="font-semibold text-[var(--brand-navy-deep)]">
                    Marco Mejia
                  </strong>
                  . Conneqly builds practical operational software and workflow automation tools
                  designed to connect fragmented business processes without forcing teams to rip
                  out the systems they already rely on.
                </p>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  Marco Mejia brings solid experience in mission-critical enterprise systems,
                  including 10 years in quick-service restaurant technology, work across digital
                  telecommunications and fintech, and most recently 4 years in end-to-end logistics
                  operations and technology. Restometry applies that operational and engineering
                  background directly to restaurants: turning shift scheduling, attendance
                  consolidation, payroll preparation, and labor cost tracking into one dependable
                  platform.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-white p-4">
                    <Image
                      src="/assets/marco-mejia.webp"
                      alt="Marco Mejia, founder of Conneqly and Restometry"
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-lg border border-[var(--border-hairline)] object-cover"
                    />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--brand-muted)]">
                        Founder
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[var(--brand-navy-deep)]">
                        Marco Mejia
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--brand-slate)]">
                        Founder of Conneqly
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-white p-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2">
                      <Image
                        src="/assets/conneqly-logo-mark.webp"
                        alt="Conneqly logo mark"
                        width={48}
                        height={48}
                        className="h-11 w-11 object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--brand-muted)]">
                        Maintained &amp; Run By
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[var(--brand-navy-deep)]">
                        <a
                          href="https://conneqly.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-[var(--brand-red)]"
                        >
                          conneqly.com
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--brand-slate)]">
                        Operational software &amp; workflow platforms
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-8">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)]">
                  Where Restometry Stands Today
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  We believe in earning trust through honesty. Restometry is currently in its early
                  validation and product design phase. Rather than launching bloated software behind
                  closed doors, we are working directly with restaurant owners, operations
                  directors, and HR managers through our Founding Restaurant Program.
                </p>
                <p className="mt-3 text-base leading-relaxed text-[var(--brand-slate)]">
                  We are starting with Philippine restaurant groups where semi-monthly cutoffs,
                  holiday pay layers, and service charge distribution create urgent daily friction,
                  while building a clean architecture ready for international hospitality brands.
                </p>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-8">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--brand-navy-deep)]">
                  Our Product Principles
                </h2>
                <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-5">
                    <dt className="text-sm font-bold text-[var(--brand-navy-deep)]">
                      Built for non-technical operators
                    </dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-[var(--brand-slate)]">
                      Clear language, practical screens, and calm workflows that store managers can
                      use between services without IT training.
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-5">
                    <dt className="text-sm font-bold text-[var(--brand-navy-deep)]">
                      Measured, not hyped
                    </dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-[var(--brand-slate)]">
                      No invented savings percentages or premature compliance claims. Every module
                      is validated against real restaurant workflows first.
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-5">
                    <dt className="text-sm font-bold text-[var(--brand-navy-deep)]">
                      Respect your existing stack
                    </dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-[var(--brand-slate)]">
                      Restometry is not trying to rip out your POS. It focuses deeply on planning
                      your workforce and paying your people accurately.
                    </dd>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-hairline)] bg-white p-5">
                    <dt className="text-sm font-bold text-[var(--brand-navy-deep)]">
                      Sustainable paid software
                    </dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-[var(--brand-slate)]">
                      Built as a serious paid business platform so we can invest in long-term
                      reliability, support, and accuracy for our clients.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <figure className="overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-white">
                <Image
                  src={foundingTeamBriefingImg}
                  alt="Restaurant manager conducting a calm pre-shift huddle with dining and kitchen staff"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-auto w-full object-cover"
                />
                <figcaption className="border-t border-[var(--border-hairline)] px-4 py-3 text-xs text-[var(--brand-muted)]">
                  Designed around the real pace of restaurant teams, from pre-shift huddles to
                  payday.
                </figcaption>
              </figure>

              <div className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-subtle)] p-6">
                <h2 className="text-lg font-bold text-[var(--brand-navy-deep)]">
                  Work With Our Product Team
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--brand-slate)]">
                  If you manage staffing or payroll for a growing restaurant or multi-branch group,
                  we would value learning how your team runs today.
                </p>
                <div className="mt-5">
                  <TrackedLink
                    href="/waitlist"
                    ctaLocation="about_sidebar"
                    ctaLabel="Join the Waitlist"
                    trackAsEarlyAccess
                    className="btn-tactile inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-red)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
                  >
                    Join the Waitlist
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
