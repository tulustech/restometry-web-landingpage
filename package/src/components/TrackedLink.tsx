"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface TrackedLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  ctaLocation: string;
  ctaLabel: string;
  trackAsEarlyAccess?: boolean;
  onClick?: () => void;
}

export function TrackedLink({
  href,
  children,
  className,
  ctaLocation,
  ctaLabel,
  trackAsEarlyAccess = false,
  onClick,
}: TrackedLinkProps) {
  function handleClick() {
    if (trackAsEarlyAccess) {
      trackEvent("early_access_cta_clicked", {
        cta_location: ctaLocation,
        cta_label: ctaLabel,
      });
    }
    onClick?.();
  }

  return (
    <Link href={href} className={className} onClick={handleClick}>
      {children}
    </Link>
  );
}
