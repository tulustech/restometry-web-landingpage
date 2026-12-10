import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Restometry collects, stores, and protects Waitlist application information and website analytics.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <main id="main-content">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />

      <section className="hero-ledger-surface border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Privacy Policy" }]} />
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-[var(--brand-navy-deep)] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[var(--brand-muted)]">
            Last updated: December 2026
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-[var(--brand-slate)] sm:px-6 lg:px-8">
          <div>
            <h2 className="text-lg font-bold text-[var(--brand-navy-deep)]">
              1. Information You Provide
            </h2>
            <p className="mt-2">
              When you submit the Restometry Waitlist or Founding Restaurant Program
              application, we collect the business contact and operational profile details you
              voluntarily enter, including your name, business email, restaurant or company name,
              role, country, branch count, employee count, current payroll process, feature
              priorities, pilot interest, and how you heard about Restometry.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[var(--brand-navy-deep)]">
              2. How We Use Your Information
            </h2>
            <p className="mt-2">
              We use your application solely to evaluate fit for the Founding Restaurant Program,
              prioritize product capabilities based on real operator needs, and contact you
              regarding workflow assessments or product availability as waitlist spots open. We do not sell or rent
              your contact details to third parties.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[var(--brand-navy-deep)]">
              3. Website Analytics &amp; No-PII Policy
            </h2>
            <p className="mt-2">
              Restometry uses aggregate website analytics (such as Google Analytics when configured)
              to understand which solution pages and product capabilities generate interest, along
              with landing page, referrer host, and campaign attribution parameters. We do not send
              personally identifiable information such as your name, email address, company name, or
              free-text messages to analytics platforms.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[var(--brand-navy-deep)]">
              4. Data Retention &amp; Deletion Requests
            </h2>
            <p className="mt-2">
              We retain waitlist submission records only as long as needed to coordinate
              founding client discovery and launch updates. You may request access to, correction
              of, or deletion of your submission at any time by replying to any Restometry email or
              contacting hello@restometry.com.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
