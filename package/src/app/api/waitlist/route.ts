import { NextRequest, NextResponse } from "next/server";
import {
  validateFullSubmission,
  type EarlyAccessSubmissionInput,
} from "@/lib/early-access-schema";
import { checkRateLimit, persistEarlyAccessSubmission } from "@/lib/early-access-store";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const runtime = "nodejs";

const MIN_HUMAN_FILL_MS = 1200;

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      {
        confirmed: false,
        message: "Too many submissions in a short period. Please wait a few minutes and try again.",
      },
      { status: 429 },
    );
  }

  let body: Partial<EarlyAccessSubmissionInput>;
  try {
    body = (await request.json()) as Partial<EarlyAccessSubmissionInput>;
  } catch {
    return NextResponse.json(
      {
        confirmed: false,
        message: "Invalid request payload.",
      },
      { status: 400 },
    );
  }

  // Honeypot spam protection
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      {
        confirmed: false,
        message: "Unable to process this submission.",
      },
      { status: 400 },
    );
  }

  // Timing-based bot check (only enforced when client supplies formLoadedAt)
  if (typeof body.formLoadedAt === "number" && Number.isFinite(body.formLoadedAt)) {
    const elapsed = Date.now() - body.formLoadedAt;
    if (elapsed >= 0 && elapsed < MIN_HUMAN_FILL_MS) {
      return NextResponse.json(
        {
          confirmed: false,
          message: "Please take a moment to review your waitlist details before submitting.",
        },
        { status: 400 },
      );
    }
  }

  const validation = validateFullSubmission(body);
  if (!validation.data) {
    return NextResponse.json(
      {
        confirmed: false,
        message: "Please check the required fields and try again.",
        errors: validation.errors,
      },
      { status: 400 },
    );
  }

  const turnstileResult = await verifyTurnstileToken(body.turnstileToken, clientIp);
  if (!turnstileResult.ok) {
    return NextResponse.json(
      {
        confirmed: false,
        message: turnstileResult.message ?? "Verification check failed. Please try again.",
        errors:
          turnstileResult.statusCode === 400
            ? { turnstileToken: turnstileResult.message ?? "Complete the verification check." }
            : undefined,
      },
      { status: turnstileResult.statusCode ?? 400 },
    );
  }

  const persisted = await persistEarlyAccessSubmission(validation.data);

  if (persisted.status === "duplicate") {
    return NextResponse.json(
      {
        confirmed: false,
        duplicate: true,
        applicationId: persisted.applicationId,
        message: persisted.message,
      },
      { status: 409 },
    );
  }

  if (persisted.status !== "created" || !persisted.applicationId) {
    return NextResponse.json(
      {
        confirmed: false,
        message:
          persisted.message ??
          "We could not confirm your spot on the waitlist right now. Please try again.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      confirmed: true,
      applicationId: persisted.applicationId,
      message:
        "You are on the Restometry waitlist. Our team has recorded your restaurant details and will reach out directly as spots open.",
    },
    { status: 201 },
  );
}
