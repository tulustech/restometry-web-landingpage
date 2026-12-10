import Image from "next/image";
import Link from "next/link";
import { TrackedLink } from "@/components/TrackedLink";

const EXPLORE_LINKS = [
  { label: "What Solved Looks Like", href: "/#before-after" },
  { label: "Multi-Branch Control", href: "/#multi-branch" },
  { label: "Telegram & AI Assistants", href: "/#mcp-ready" },
  { label: "Philippines Restaurant Payroll", href: "/restaurant-payroll-software-philippines" },
  { label: "Articles & Guides", href: "/articles" },
  { label: "Free Tools", href: "/free-tools" },
] as const;

const COMPANY_LINKS = [
  { label: "Who It's For", href: "/who-its-for" },
  { label: "About Restometry", href: "/about" },
  { label: "Join the Waitlist", href: "/waitlist" },
  { label: "Privacy Policy", href: "/privacy" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--brand-navy)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/restometry-logo.png"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="font-wordmark text-[1.4rem] leading-none text-[var(--brand-navy-deep)]">
                Restometry
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--brand-slate)]">
              Workforce and payroll management software being built specifically for restaurants,
              multi-branch operators, and food and beverage groups.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[var(--brand-muted)]">
              Currently in early validation and founding client discovery. Planned capabilities
              shown on this site are in development.
            </p>
            <div className="mt-5">
              <TrackedLink
                href="/waitlist"
                ctaLocation="footer"
                ctaLabel="Join the Waitlist"
                trackAsEarlyAccess
                className="btn-tactile inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
              >
                Join the Waitlist
              </TrackedLink>
            </div>
          </div>

          <div className="md:col-span-4 lg:col-span-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-muted)]">
              Explore
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-y-2.5 gap-x-6 sm:grid-cols-2">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-[var(--brand-navy)] transition-colors hover:text-[var(--brand-red)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-muted)]">
              Company
            </h2>
            <ul className="mt-4 space-y-2.5">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-[var(--brand-navy)] transition-colors hover:text-[var(--brand-red)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--brand-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Restometry. Built for restaurant teams in the Philippines and growing markets.
          </p>
          <p>Workforce &amp; Payroll. Built for Restaurants.</p>
        </div>
      </div>
    </footer>
  );
}
