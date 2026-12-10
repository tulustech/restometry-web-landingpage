export const FEATURE_INTEREST_OPTIONS = [
  { key: "workforce-planning", label: "Workforce planning" },
  { key: "employee-scheduling", label: "Employee scheduling" },
  { key: "time-and-attendance", label: "Time and attendance" },
  { key: "payroll-management", label: "Payroll management" },
  { key: "service-charge-management", label: "Service charge management" },
  { key: "labor-cost-intelligence", label: "Labor cost intelligence" },
  { key: "multi-branch-workforce-management", label: "Multi-branch workforce management" },
  { key: "mcp-agent-telegram-integration", label: "MCP / AI agent & Telegram bot integration" },
] as const;

export type FeatureInterestKey = (typeof FEATURE_INTEREST_OPTIONS)[number]["key"];

export const ROLE_OPTIONS = [
  "Restaurant Owner / Founder",
  "Operations Director / General Manager",
  "HR / Payroll Manager",
  "Franchise Owner / Operator",
  "Finance / Admin Manager",
  "Other Decision-Maker",
] as const;

export const COUNTRY_OPTIONS = [
  "Philippines",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Thailand",
  "United Arab Emirates",
  "United States",
  "United Kingdom",
  "Australia",
  "Other",
] as const;

export const LOCATION_COUNT_OPTIONS = [
  "1 location",
  "2-3 locations",
  "4-10 locations",
  "11-25 locations",
  "26+ locations",
] as const;

export const EMPLOYEE_COUNT_OPTIONS = [
  "Under 15 employees",
  "15-49 employees",
  "50-149 employees",
  "150-499 employees",
  "500+ employees",
] as const;

export const PAYROLL_PROCESS_OPTIONS = [
  "Spreadsheets (Excel / Google Sheets)",
  "Local payroll software",
  "External accountant or bookkeeper",
  "Generic HRIS platform",
  "POS add-on or timeclock export",
  "Manual paper logs and calculation",
  "Other",
] as const;

export const HEARD_ABOUT_OPTIONS = [
  "Google Search",
  "Facebook / Instagram",
  "LinkedIn",
  "TikTok / YouTube",
  "Friend or restaurant owner referral",
  "Conneqly / Marco Mejia",
  "Article or blog post",
  "Industry event or community",
  "Other",
] as const;

export const PAID_PILOT_OPTIONS = [
  {
    value: "yes_paid_pilot",
    label: "Yes, I am open to a paid founding client pilot",
  },
  {
    value: "maybe_after_walkthrough",
    label: "Possibly, after reviewing a product walkthrough",
  },
  {
    value: "updates_only",
    label: "Not right now, keep me updated on availability",
  },
] as const;

export type PaidPilotValue = (typeof PAID_PILOT_OPTIONS)[number]["value"];

export interface EarlyAccessSubmissionInput {
  fullName: string;
  businessEmail: string;
  companyName: string;
  role: string;
  country: string;
  locationCount: string;
  employeeCount: string;
  currentPayrollProcess: string;
  featureInterests: string[];
  paidPilotInterest: string;
  heardAbout: string;
  privacyConsent: boolean;
  turnstileToken?: string;
  website?: string;
  formLoadedAt?: number;
  submissionToken?: string;
  attribution?: {
    landingPage?: string;
    referrerHost?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
    submittedFromPath?: string;
  };
}

export interface ValidatedEarlyAccessPayload {
  fullName: string;
  businessEmail: string;
  normalizedEmail: string;
  companyName: string;
  role: string;
  country: string;
  locationCount: string;
  employeeCount: string;
  currentPayrollProcess: string;
  featureInterests: FeatureInterestKey[];
  paidPilotInterest: PaidPilotValue;
  heardAbout: string;
  privacyConsent: true;
  submissionToken: string;
  attribution: {
    landingPage: string;
    referrerHost: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    utmTerm: string;
    utmContent: string;
    submittedFromPath: string;
  };
}

export type FieldErrorMap = Partial<Record<keyof EarlyAccessSubmissionInput, string>>;

const VALID_FEATURE_KEYS = new Set<string>(FEATURE_INTEREST_OPTIONS.map((item) => item.key));
const VALID_ROLES = new Set<string>(ROLE_OPTIONS);
const VALID_COUNTRIES = new Set<string>(COUNTRY_OPTIONS);
const VALID_LOCATIONS = new Set<string>(LOCATION_COUNT_OPTIONS);
const VALID_EMPLOYEES = new Set<string>(EMPLOYEE_COUNT_OPTIONS);
const VALID_PAYROLL_PROCESSES = new Set<string>(PAYROLL_PROCESS_OPTIONS);
const VALID_PILOT_VALUES = new Set<string>(PAID_PILOT_OPTIONS.map((item) => item.value));
const VALID_HEARD_ABOUT = new Set<string>(HEARD_ABOUT_OPTIONS);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateStepOne(input: Partial<EarlyAccessSubmissionInput>): FieldErrorMap {
  const errors: FieldErrorMap = {};

  const fullName = cleanText(input.fullName, 120);
  if (fullName.length < 2) {
    errors.fullName = "Enter your full name.";
  }

  const businessEmail = cleanText(input.businessEmail, 160);
  if (!EMAIL_PATTERN.test(businessEmail)) {
    errors.businessEmail = "Enter a valid business email address.";
  }

  const companyName = cleanText(input.companyName, 140);
  if (companyName.length < 2) {
    errors.companyName = "Enter your restaurant or company name.";
  }

  if (!input.role || !VALID_ROLES.has(input.role)) {
    errors.role = "Select your role.";
  }

  if (!input.country || !VALID_COUNTRIES.has(input.country)) {
    errors.country = "Select your country.";
  }

  if (!input.locationCount || !VALID_LOCATIONS.has(input.locationCount)) {
    errors.locationCount = "Select your number of restaurant locations.";
  }

  if (!input.employeeCount || !VALID_EMPLOYEES.has(input.employeeCount)) {
    errors.employeeCount = "Select your approximate team size.";
  }

  return errors;
}

export function validateFullSubmission(
  input: Partial<EarlyAccessSubmissionInput>,
): { data?: ValidatedEarlyAccessPayload; errors: FieldErrorMap } {
  const errors: FieldErrorMap = validateStepOne(input);

  if (!input.currentPayrollProcess || !VALID_PAYROLL_PROCESSES.has(input.currentPayrollProcess)) {
    errors.currentPayrollProcess = "Select how you currently prepare payroll.";
  }

  const selectedFeatures = Array.isArray(input.featureInterests)
    ? Array.from(new Set(input.featureInterests.filter((item): item is FeatureInterestKey => VALID_FEATURE_KEYS.has(item))))
    : [];
  if (selectedFeatures.length === 0) {
    errors.featureInterests = "Select at least one capability you want to evaluate.";
  }

  if (!input.paidPilotInterest || !VALID_PILOT_VALUES.has(input.paidPilotInterest)) {
    errors.paidPilotInterest = "Indicate whether you are open to a paid founding client pilot.";
  }

  if (!input.heardAbout || !VALID_HEARD_ABOUT.has(input.heardAbout)) {
    errors.heardAbout = "Let us know where you heard about Restometry.";
  }

  if (input.privacyConsent !== true) {
    errors.privacyConsent = "Confirm that Restometry may review and contact you regarding this application.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const fullName = cleanText(input.fullName, 120);
  const businessEmail = cleanText(input.businessEmail, 160);
  const companyName = cleanText(input.companyName, 140);
  const submissionToken = cleanText(input.submissionToken, 80);

  return {
    errors: {},
    data: {
      fullName,
      businessEmail,
      normalizedEmail: normalizeEmail(businessEmail),
      companyName,
      role: input.role as string,
      country: input.country as string,
      locationCount: input.locationCount as string,
      employeeCount: input.employeeCount as string,
      currentPayrollProcess: input.currentPayrollProcess as string,
      featureInterests: selectedFeatures,
      paidPilotInterest: input.paidPilotInterest as PaidPilotValue,
      heardAbout: input.heardAbout as string,
      privacyConsent: true,
      submissionToken,
      attribution: {
        landingPage: cleanText(input.attribution?.landingPage, 200),
        referrerHost: cleanText(input.attribution?.referrerHost, 120),
        utmSource: cleanText(input.attribution?.utmSource, 120),
        utmMedium: cleanText(input.attribution?.utmMedium, 120),
        utmCampaign: cleanText(input.attribution?.utmCampaign, 120),
        utmTerm: cleanText(input.attribution?.utmTerm, 120),
        utmContent: cleanText(input.attribution?.utmContent, 120),
        submittedFromPath: cleanText(input.attribution?.submittedFromPath, 200),
      },
    },
  };
}
