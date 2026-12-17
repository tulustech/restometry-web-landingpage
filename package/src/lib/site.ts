import type { Metadata } from "next";

const DEFAULT_SITE_URL = "https://restometry.com";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_NAME = "Restometry";
export const SITE_TAGLINE = "Workforce & Payroll. Built for Restaurants.";
export const SITE_EMAIL = "hello@restometry.com";

export const PRIMARY_NAV_ITEMS = [
  { label: "Who It's For", href: "/who-its-for" },
  { label: "Articles", href: "/articles" },
  { label: "Free Tools", href: "/free-tools" },
  { label: "About", href: "/about" },
] as const;

export function buildCanonicalUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const canonical = buildCanonicalUrl(path);
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: canonical,
      locale: "en_PH",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: SITE_NAME,
    url: buildCanonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/restometry-logo.png`,
      width: 2000,
      height: 2000,
    },
    description:
      "Restometry is building workforce and payroll management software specifically for restaurants, multi-branch operators, and food and beverage groups.",
    areaServed: ["PH", "Worldwide"],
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
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: SITE_NAME,
    url: buildCanonicalUrl("/"),
    description:
      "Workforce and payroll management platform in development for restaurants.",
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(
  faqs: ReadonlyArray<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildArticleJsonLd({
  slug,
  title,
  description,
  imageUrl,
  imageWidth,
  imageHeight,
  authorName,
  authorUrl,
  authorImage,
  publishedAt,
  updatedAt,
  topics,
  keywords,
}: {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  imageWidth?: number;
  imageHeight?: number;
  authorName: string;
  authorUrl: string;
  authorImage: string;
  publishedAt: string;
  updatedAt: string;
  topics: ReadonlyArray<string>;
  keywords: ReadonlyArray<string>;
}) {
  const siteUrl = getSiteUrl();
  const articleUrl = buildCanonicalUrl(`/articles/${slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: {
      "@type": "ImageObject",
      url: buildCanonicalUrl(imageUrl),
      ...(imageWidth ? { width: imageWidth } : {}),
      ...(imageHeight ? { height: imageHeight } : {}),
    },
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    datePublished: publishedAt,
    dateModified: updatedAt,
    articleSection: topics[0] ?? "Restaurant Operations",
    keywords: keywords.join(", "),
    author: {
      "@type": "Person",
      name: authorName,
      url: buildCanonicalUrl(authorUrl),
      image: buildCanonicalUrl(authorImage),
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: SITE_NAME,
      url: buildCanonicalUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/restometry-logo.png`,
      },
    },
  };
}
