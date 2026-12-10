"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TrackedLink } from "@/components/TrackedLink";
import { PRIMARY_NAV_ITEMS } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 site-header-glass">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Restometry home"
          className="inline-flex shrink-0 items-center gap-2.5 py-1.5"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/restometry-logo.png"
            alt="Restometry shield logo"
            width={38}
            height={38}
            priority
            className="h-[38px] w-[38px] object-contain"
          />
          <span className="font-wordmark text-[1.45rem] leading-none text-[var(--brand-navy-deep)]">
            Restometry
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === "/articles" && pathname.startsWith("/articles/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-[var(--brand-red)]"
                    : "text-[var(--brand-navy)] hover:text-[var(--brand-navy-deep)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center md:flex">
          <TrackedLink
            href="/waitlist"
            ctaLocation="header_nav"
            ctaLabel="Join the Waitlist"
            trackAsEarlyAccess
            className="btn-tactile inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--brand-red)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
          >
            Join the Waitlist
          </TrackedLink>
        </div>

        <button
          type="button"
          className="btn-tactile inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white text-[var(--brand-navy-deep)] md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[var(--border-hairline)] bg-[var(--surface-page)] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-base font-semibold transition-colors ${
                    isActive
                      ? "bg-[var(--brand-red-soft)] text-[var(--brand-red)]"
                      : "text-[var(--brand-navy-deep)] hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <TrackedLink
              href="/waitlist"
              ctaLocation="mobile_nav"
              ctaLabel="Join the Waitlist"
              trackAsEarlyAccess
              onClick={() => setMobileOpen(false)}
              className="btn-tactile mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--brand-red)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
            >
              Join the Waitlist
            </TrackedLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
