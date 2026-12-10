"use client";

import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { getAttributionSnapshot, trackEvent } from "@/lib/analytics";
import {
  COUNTRY_OPTIONS,
  EMPLOYEE_COUNT_OPTIONS,
  FEATURE_INTEREST_OPTIONS,
  HEARD_ABOUT_OPTIONS,
  LOCATION_COUNT_OPTIONS,
  PAID_PILOT_OPTIONS,
  PAYROLL_PROCESS_OPTIONS,
  ROLE_OPTIONS,
  validateFullSubmission,
  validateStepOne,
  type EarlyAccessSubmissionInput,
  type FieldErrorMap,
} from "@/lib/early-access-schema";

interface EarlyAccessFormProps {
  formLocation: "homepage" | "early_access_page";
  initialFeatureInterest?: string;
  initialPilotInterest?: string;
}

const VALID_FEATURE_SET = new Set<string>(FEATURE_INTEREST_OPTIONS.map((item) => item.key));
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

function createSubmissionToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tok-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EarlyAccessForm({
  formLocation,
  initialFeatureInterest,
  initialPilotInterest,
}: EarlyAccessFormProps) {
  const formId = useId();
  const [step, setStep] = useState<1 | 2>(1);
  const [formLoadedAt] = useState<number>(() => Date.now());
  const [turnstileResetCounter, setTurnstileResetCounter] = useState(0);
  const submissionTokenRef = useRef<string>(createSubmissionToken());
  const startedTrackedRef = useRef(false);

  const [values, setValues] = useState<EarlyAccessSubmissionInput>(() => ({
    fullName: "",
    businessEmail: "",
    companyName: "",
    role: "",
    country: "Philippines",
    locationCount: "",
    employeeCount: "",
    currentPayrollProcess: "",
    featureInterests:
      initialFeatureInterest && VALID_FEATURE_SET.has(initialFeatureInterest)
        ? [initialFeatureInterest]
        : [],
    paidPilotInterest:
      initialPilotInterest === "yes_paid_pilot" ? "yes_paid_pilot" : "",
    heardAbout: "",
    privacyConsent: false,
    turnstileToken: "",
    website: "",
  }));

  const [errors, setErrors] = useState<FieldErrorMap>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    applicationId: string;
    duplicate?: boolean;
    message: string;
  } | null>(null);

  function markStarted() {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackEvent("early_access_application_started", {
      form_location: formLocation,
    });
  }

  function updateField<K extends keyof EarlyAccessSubmissionInput>(
    field: K,
    value: EarlyAccessSubmissionInput[K],
  ) {
    markStarted();
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError(null);
  }

  function toggleFeature(featureKey: string) {
    markStarted();
    const alreadySelected = values.featureInterests.includes(featureKey);
    const nextFeatures = alreadySelected
      ? values.featureInterests.filter((item) => item !== featureKey)
      : [...values.featureInterests, featureKey];

    updateField("featureInterests", nextFeatures);
    trackEvent("feature_interest_selected", {
      feature_key: featureKey,
      selected: !alreadySelected,
      form_location: formLocation,
    });
  }

  function handlePilotSelect(pilotValue: string) {
    updateField("paidPilotInterest", pilotValue);
    if (pilotValue === "yes_paid_pilot" || pilotValue === "maybe_after_walkthrough") {
      trackEvent("paid_pilot_interest_indicated", {
        pilot_interest: pilotValue,
        location_count: values.locationCount,
        form_location: formLocation,
      });
    }
  }

  function handleContinueStep() {
    markStarted();
    const stepOneErrors = validateStepOne(values);
    if (Object.keys(stepOneErrors).length > 0) {
      setErrors(stepOneErrors);
      return;
    }
    setErrors({});
    setStep(2);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const validation = validateFullSubmission(values);
    if (!validation.data) {
      setErrors(validation.errors);
      const stepOneKeys: ReadonlyArray<keyof EarlyAccessSubmissionInput> = [
        "fullName",
        "businessEmail",
        "companyName",
        "role",
        "country",
        "locationCount",
        "employeeCount",
      ];
      if (stepOneKeys.some((key) => validation.errors[key])) {
        setStep(1);
      }
      return;
    }

    if (TURNSTILE_SITE_KEY && !values.turnstileToken) {
      setErrors((prev) => ({
        ...prev,
        turnstileToken: "Please complete the security check before joining the waitlist.",
      }));
      return;
    }

    setSubmitting(true);
    setServerError(null);

    const attribution = getAttributionSnapshot();

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          formLoadedAt,
          submissionToken: submissionTokenRef.current,
          attribution: {
            ...attribution,
            submittedFromPath: typeof window !== "undefined" ? window.location.pathname : "",
          },
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        confirmed?: boolean;
        duplicate?: boolean;
        applicationId?: string;
        message?: string;
        errors?: FieldErrorMap;
      };

      if (response.status === 400 && body.errors) {
        setErrors(body.errors);
        setServerError(body.message ?? "Please review the highlighted fields and try again.");
        if (TURNSTILE_SITE_KEY) {
          setValues((prev) => ({ ...prev, turnstileToken: "" }));
          setTurnstileResetCounter((c) => c + 1);
        }
        setSubmitting(false);
        return;
      }

      if (response.status === 409 && body.duplicate && body.applicationId) {
        setConfirmation({
          applicationId: body.applicationId,
          duplicate: true,
          message:
            body.message ??
            "This business email is already on the Restometry waitlist.",
        });
        setSubmitting(false);
        return;
      }

      if (!response.ok || body.confirmed !== true || !body.applicationId) {
        setServerError(
          body.message ??
            "We could not confirm your spot on the waitlist right now. Please try submitting again.",
        );
        if (TURNSTILE_SITE_KEY) {
          setValues((prev) => ({ ...prev, turnstileToken: "" }));
          setTurnstileResetCounter((c) => c + 1);
        }
        setSubmitting(false);
        return;
      }

      trackEvent("early_access_application_completed", {
        form_location: formLocation,
        location_count: values.locationCount,
        employee_count: values.employeeCount,
        country: values.country,
        paid_pilot_interest: values.paidPilotInterest,
        heard_about: values.heardAbout,
        feature_count: values.featureInterests.length,
        features: values.featureInterests.join(","),
      });

      setConfirmation({
        applicationId: body.applicationId,
        message:
          body.message ??
          "You are on the Restometry waitlist. Our product team will review your restaurant profile and reach out as spots open.",
      });
    } catch {
      setServerError(
        "Network error while submitting your application. Your entries are still here so you can try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[10px] border border-[var(--border-strong)] bg-white p-6 sm:p-8"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--brand-success-soft)] text-[var(--brand-success)]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold tracking-tight text-[var(--brand-navy-deep)]">
          {confirmation.duplicate
            ? "Already on the waitlist"
            : "You are on the waitlist"}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
          {confirmation.message}
        </p>
        <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--brand-slate)]">
          <span className="font-semibold text-[var(--brand-navy-deep)]">Reference ID:</span>{" "}
          <span className="font-mono font-semibold text-[var(--brand-navy-deep)]">
            {confirmation.applicationId}
          </span>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--brand-muted)]">
          Restometry is currently conducting founding client workflow assessments ahead of early
          product rollout. We prioritize multi-branch operators and active decision-makers looking
          for a dedicated restaurant workforce and payroll system.
        </p>
      </div>
    );
  }

  const inputBaseClass =
    "mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[var(--brand-navy-deep)] placeholder:text-[var(--brand-muted)]/80 focus:border-[var(--brand-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-navy)]/15";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[10px] border border-[var(--border-strong)] bg-white p-6 sm:p-8"
      style={{ boxShadow: "var(--shadow-card)" }}
      aria-label="Restometry Waitlist Application"
    >
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[var(--brand-navy-deep)]">
            {step === 1 ? "Restaurant & Contact Details" : "Workforce Priorities & Pilot Fit"}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--brand-muted)]">
            {step === 1
              ? "Part 1 of 2: Tell us about your business and team size."
              : "Part 2 of 2: Share your current workflow and priorities."}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-[var(--brand-navy)]">
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
              step === 1
                ? "bg-[var(--brand-navy)] text-white"
                : "bg-[var(--brand-success-soft)] text-[var(--brand-success)]"
            }`}
          >
            1
          </span>
          <span className="text-[var(--brand-muted)]">/</span>
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
              step === 2
                ? "bg-[var(--brand-navy)] text-white"
                : "bg-[var(--surface-subtle)] text-[var(--brand-muted)]"
            }`}
          >
            2
          </span>
        </div>
      </div>

      {/* Honeypot field hidden from human visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Company Website</label>
        <input
          id={`${formId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website ?? ""}
          onChange={(event) => updateField("website", event.target.value)}
        />
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border-l-[3px] border-[var(--brand-red)] bg-[var(--brand-red-soft)] p-3.5 text-xs leading-relaxed text-[var(--brand-navy-deep)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-red)]" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${formId}-fullName`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Full name <span className="text-[var(--brand-red)]">*</span>
              </label>
              <input
                id={`${formId}-fullName`}
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={(event) => updateField("fullName", event.target.value)}
                placeholder="e.g. John Doe"
                aria-invalid={Boolean(errors.fullName)}
                className={`${inputBaseClass} ${
                  errors.fullName ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              />
              {errors.fullName ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">{errors.fullName}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${formId}-businessEmail`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Business email <span className="text-[var(--brand-red)]">*</span>
              </label>
              <input
                id={`${formId}-businessEmail`}
                name="businessEmail"
                type="email"
                autoComplete="email"
                required
                value={values.businessEmail}
                onChange={(event) => updateField("businessEmail", event.target.value)}
                placeholder="name@yourrestaurant.com"
                aria-invalid={Boolean(errors.businessEmail)}
                className={`${inputBaseClass} ${
                  errors.businessEmail ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              />
              {errors.businessEmail ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                  {errors.businessEmail}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${formId}-companyName`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Restaurant or company name <span className="text-[var(--brand-red)]">*</span>
              </label>
              <input
                id={`${formId}-companyName`}
                name="companyName"
                type="text"
                autoComplete="organization"
                required
                value={values.companyName}
                onChange={(event) => updateField("companyName", event.target.value)}
                placeholder="e.g. Salcedo Kitchen Group"
                aria-invalid={Boolean(errors.companyName)}
                className={`${inputBaseClass} ${
                  errors.companyName ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              />
              {errors.companyName ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                  {errors.companyName}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${formId}-role`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Position or role <span className="text-[var(--brand-red)]">*</span>
              </label>
              <select
                id={`${formId}-role`}
                name="role"
                required
                value={values.role}
                onChange={(event) => updateField("role", event.target.value)}
                aria-invalid={Boolean(errors.role)}
                className={`${inputBaseClass} ${
                  errors.role ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              >
                <option value="">Select your role</option>
                {ROLE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.role ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">{errors.role}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={`${formId}-country`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Country <span className="text-[var(--brand-red)]">*</span>
              </label>
              <select
                id={`${formId}-country`}
                name="country"
                required
                value={values.country}
                onChange={(event) => updateField("country", event.target.value)}
                aria-invalid={Boolean(errors.country)}
                className={`${inputBaseClass} ${
                  errors.country ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              >
                {COUNTRY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.country ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">{errors.country}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${formId}-locationCount`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Locations <span className="text-[var(--brand-red)]">*</span>
              </label>
              <select
                id={`${formId}-locationCount`}
                name="locationCount"
                required
                value={values.locationCount}
                onChange={(event) => updateField("locationCount", event.target.value)}
                aria-invalid={Boolean(errors.locationCount)}
                className={`${inputBaseClass} ${
                  errors.locationCount ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              >
                <option value="">Select count</option>
                {LOCATION_COUNT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.locationCount ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                  {errors.locationCount}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${formId}-employeeCount`}
                className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
              >
                Employees <span className="text-[var(--brand-red)]">*</span>
              </label>
              <select
                id={`${formId}-employeeCount`}
                name="employeeCount"
                required
                value={values.employeeCount}
                onChange={(event) => updateField("employeeCount", event.target.value)}
                aria-invalid={Boolean(errors.employeeCount)}
                className={`${inputBaseClass} ${
                  errors.employeeCount ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
                }`}
              >
                <option value="">Select team size</option>
                {EMPLOYEE_COUNT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.employeeCount ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                  {errors.employeeCount}
                </p>
              ) : null}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleContinueStep}
              className="btn-tactile inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-red)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)]"
            >
              Continue to Workforce Details
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div>
            <label
              htmlFor={`${formId}-currentPayrollProcess`}
              className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
            >
              Current payroll system or process <span className="text-[var(--brand-red)]">*</span>
            </label>
            <select
              id={`${formId}-currentPayrollProcess`}
              name="currentPayrollProcess"
              required
              value={values.currentPayrollProcess}
              onChange={(event) => updateField("currentPayrollProcess", event.target.value)}
              aria-invalid={Boolean(errors.currentPayrollProcess)}
              className={`${inputBaseClass} ${
                errors.currentPayrollProcess
                  ? "border-[var(--brand-red)]"
                  : "border-[var(--border-strong)]"
              }`}
            >
              <option value="">Select your current process</option>
              {PAYROLL_PROCESS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.currentPayrollProcess ? (
              <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                {errors.currentPayrollProcess}
              </p>
            ) : null}
          </div>

          <fieldset>
            <legend className="block text-xs font-semibold text-[var(--brand-navy-deep)]">
              Capabilities you are most interested in <span className="text-[var(--brand-red)]">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FEATURE_INTEREST_OPTIONS.map((feature) => {
                const checked = values.featureInterests.includes(feature.key);
                return (
                  <label
                    key={feature.key}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      checked
                        ? "border-[var(--brand-navy)] bg-[var(--surface-subtle)] text-[var(--brand-navy-deep)]"
                        : "border-[var(--border-hairline)] bg-white text-[var(--brand-slate)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="featureInterests"
                      value={feature.key}
                      checked={checked}
                      onChange={() => toggleFeature(feature.key)}
                      className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--brand-red)]"
                    />
                    <span>{feature.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.featureInterests ? (
              <p className="mt-1.5 text-xs font-medium text-[var(--brand-red)]">
                {errors.featureInterests}
              </p>
            ) : null}
          </fieldset>

          <fieldset>
            <legend className="block text-xs font-semibold text-[var(--brand-navy-deep)]">
              Interest in a paid founding client pilot <span className="text-[var(--brand-red)]">*</span>
            </legend>
            <p className="mt-0.5 text-[11px] text-[var(--brand-muted)]">
              Restometry is being developed as a paid business platform with preferential founding
              client pricing.
            </p>
            <div className="mt-2 space-y-2">
              {PAID_PILOT_OPTIONS.map((option) => {
                const selected = values.paidPilotInterest === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-[var(--brand-navy)] bg-[var(--surface-subtle)] text-[var(--brand-navy-deep)]"
                        : "border-[var(--border-hairline)] bg-white text-[var(--brand-slate)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paidPilotInterest"
                      value={option.value}
                      checked={selected}
                      onChange={() => handlePilotSelect(option.value)}
                      className="h-4 w-4 accent-[var(--brand-red)]"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.paidPilotInterest ? (
              <p className="mt-1.5 text-xs font-medium text-[var(--brand-red)]">
                {errors.paidPilotInterest}
              </p>
            ) : null}
          </fieldset>

          <div>
            <label
              htmlFor={`${formId}-heardAbout`}
              className="block text-xs font-semibold text-[var(--brand-navy-deep)]"
            >
              Where did you hear about Restometry? <span className="text-[var(--brand-red)]">*</span>
            </label>
            <select
              id={`${formId}-heardAbout`}
              name="heardAbout"
              required
              value={values.heardAbout}
              onChange={(event) => updateField("heardAbout", event.target.value)}
              aria-invalid={Boolean(errors.heardAbout)}
              className={`${inputBaseClass} ${
                errors.heardAbout ? "border-[var(--brand-red)]" : "border-[var(--border-strong)]"
              }`}
            >
              <option value="">Select how you found us</option>
              {HEARD_ABOUT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.heardAbout ? (
              <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                {errors.heardAbout}
              </p>
            ) : null}
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--brand-slate)]">
              <input
                type="checkbox"
                name="privacyConsent"
                checked={values.privacyConsent}
                onChange={(event) => updateField("privacyConsent", event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--border-strong)] accent-[var(--brand-red)]"
              />
              <span>
                I agree that Restometry may store this waitlist submission and contact me regarding
                product availability and founding client discovery, in accordance with the{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-[var(--brand-navy-deep)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--brand-red)]"
                >
                  Privacy Policy
                </Link>
                . <span className="text-[var(--brand-red)]">*</span>
              </span>
            </label>
            {errors.privacyConsent ? (
              <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                {errors.privacyConsent}
              </p>
            ) : null}
          </div>

          {TURNSTILE_SITE_KEY ? (
            <div>
              <TurnstileWidget
                siteKey={TURNSTILE_SITE_KEY}
                resetCounter={turnstileResetCounter}
                onToken={(token) => updateField("turnstileToken", token)}
                onError={(message) =>
                  setErrors((prev) => ({ ...prev, turnstileToken: message }))
                }
              />
              {errors.turnstileToken ? (
                <p className="mt-1 text-xs font-medium text-[var(--brand-red)]">
                  {errors.turnstileToken}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setStep(1)}
              disabled={submitting}
              className="btn-tactile inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--brand-navy-deep)] hover:bg-[var(--surface-subtle)] disabled:opacity-60"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--brand-red)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-red-hover)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Joining waitlist..." : "Join the Waitlist"}
            </button>
          </div>
        </div>
      )}

      <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[var(--brand-muted)]">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Your details are used only to manage your spot on the Restometry waitlist and are never
          shared with analytics platforms.
        </span>
      </p>
    </form>
  );
}
