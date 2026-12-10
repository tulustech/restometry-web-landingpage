"use client";

export interface AttributionSnapshot {
  landingPage: string;
  referrerHost: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
}

const STORAGE_KEY = "restometry_attribution_v1";

const EMPTY_ATTRIBUTION: AttributionSnapshot = {
  landingPage: "",
  referrerHost: "",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmTerm: "",
  utmContent: "",
};

let cachedAttribution: AttributionSnapshot | null = null;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function sanitizeParam(value: string | null | undefined, maxLength = 120): string {
  if (!value) return "";
  return value.trim().slice(0, maxLength);
}

function extractReferrerHost(referrer: string): string {
  if (!referrer) return "";
  try {
    const parsed = new URL(referrer);
    if (typeof window !== "undefined" && parsed.hostname === window.location.hostname) {
      return "";
    }
    return parsed.hostname.slice(0, 120);
  } catch {
    return "";
  }
}

export function captureAttributionOnce(): AttributionSnapshot {
  if (typeof window === "undefined") return EMPTY_ATTRIBUTION;
  if (cachedAttribution) return cachedAttribution;

  try {
    const existingRaw = window.sessionStorage.getItem(STORAGE_KEY);
    if (existingRaw) {
      const parsed = JSON.parse(existingRaw) as Partial<AttributionSnapshot>;
      cachedAttribution = {
        landingPage: sanitizeParam(parsed.landingPage, 200),
        referrerHost: sanitizeParam(parsed.referrerHost, 120),
        utmSource: sanitizeParam(parsed.utmSource),
        utmMedium: sanitizeParam(parsed.utmMedium),
        utmCampaign: sanitizeParam(parsed.utmCampaign),
        utmTerm: sanitizeParam(parsed.utmTerm),
        utmContent: sanitizeParam(parsed.utmContent),
      };
      return cachedAttribution;
    }
  } catch {
    // Ignore storage read errors in restricted browsing modes.
  }

  const params = new URLSearchParams(window.location.search);
  const snapshot: AttributionSnapshot = {
    landingPage: sanitizeParam(window.location.pathname, 200),
    referrerHost: extractReferrerHost(document.referrer),
    utmSource: sanitizeParam(params.get("utm_source")),
    utmMedium: sanitizeParam(params.get("utm_medium")),
    utmCampaign: sanitizeParam(params.get("utm_campaign")),
    utmTerm: sanitizeParam(params.get("utm_term")),
    utmContent: sanitizeParam(params.get("utm_content")),
  };

  cachedAttribution = snapshot;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage write errors in restricted browsing modes.
  }
  return snapshot;
}

export function getAttributionSnapshot(): AttributionSnapshot {
  if (typeof window === "undefined") return EMPTY_ATTRIBUTION;
  return cachedAttribution ?? captureAttributionOnce();
}

export type AnalyticsEventName =
  | "early_access_cta_clicked"
  | "early_access_application_started"
  | "early_access_application_completed"
  | "solution_page_visited"
  | "feature_interest_selected"
  | "paid_pilot_interest_indicated";

type EventPayload = Record<string, string | number | boolean | undefined>;

// Explicitly disallow any PII keys from reaching analytics platforms.
const BLOCKED_PII_KEYS = new Set([
  "email",
  "businessemail",
  "business_email",
  "name",
  "fullname",
  "full_name",
  "company",
  "companyname",
  "company_name",
  "phone",
  "challenge",
  "biggestchallenge",
  "biggest_challenge",
]);

function stripEmptyAndPii(payload: EventPayload): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === "") continue;
    if (BLOCKED_PII_KEYS.has(key.toLowerCase())) continue;
    clean[key] = value;
  }
  return clean;
}

export function trackEvent(name: AnalyticsEventName, params: EventPayload = {}): void {
  if (typeof window === "undefined") return;

  const attribution = getAttributionSnapshot();
  const payload = stripEmptyAndPii({
    ...params,
    page_path: window.location.pathname,
    landing_page: attribution.landingPage,
    referrer_host: attribution.referrerHost,
    utm_source: attribution.utmSource,
    utm_medium: attribution.utmMedium,
    utm_campaign: attribution.utmCampaign,
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", name, payload);
  }

  window.dispatchEvent(
    new CustomEvent("restometry:analytics", {
      detail: { event: name, params: payload },
    }),
  );
}
