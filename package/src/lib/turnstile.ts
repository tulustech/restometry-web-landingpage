export interface TurnstileVerificationResult {
  enabled: boolean;
  ok: boolean;
  statusCode?: number;
  message?: string;
}

const DEFAULT_TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<TurnstileVerificationResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return { enabled: false, ok: true };
  }

  const trimmedToken = typeof token === "string" ? token.trim() : "";
  if (!trimmedToken) {
    return {
      enabled: true,
      ok: false,
      statusCode: 400,
      message: "Please complete the verification check before joining the waitlist.",
    };
  }

  const verifyUrl = process.env.TURNSTILE_VERIFY_URL?.trim() || DEFAULT_TURNSTILE_VERIFY_URL;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: trimmedToken,
    });
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const response = await fetch(verifyUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal,
    });

    const json = (await response.json().catch(() => null)) as {
      success?: boolean;
      "error-codes"?: string[];
    } | null;

    if (response.ok && json?.success === true) {
      return { enabled: true, ok: true };
    }

    const errorCodes = Array.isArray(json?.["error-codes"]) ? json["error-codes"] : [];

    if (
      errorCodes.includes("invalid-input-secret") ||
      errorCodes.includes("missing-input-secret")
    ) {
      console.error(
        "[turnstile] Cloudflare rejected TURNSTILE_SECRET_KEY:",
        errorCodes.join(", "),
      );
      return {
        enabled: true,
        ok: false,
        statusCode: 503,
        message:
          "Bot verification is misconfigured on the server (invalid Turnstile secret key). Please contact support.",
      };
    }

    if (response.status >= 500) {
      return {
        enabled: true,
        ok: false,
        statusCode: 503,
        message: "Verification service is temporarily unavailable. Please try again shortly.",
      };
    }

    return {
      enabled: true,
      ok: false,
      statusCode: 400,
      message: "Verification check expired or failed. Please try again.",
    };
  } catch {
    return {
      enabled: true,
      ok: false,
      statusCode: 503,
      message: "Could not reach the verification service. Please try again.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
