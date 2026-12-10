import crypto from "node:crypto";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { ValidatedEarlyAccessPayload } from "./early-access-schema";
import { isFirebaseConfigured, saveWaitlistToFirestore } from "./firebase-waitlist";

export interface StoredEarlyAccessRecord extends ValidatedEarlyAccessPayload {
  applicationId: string;
  submittedAt: string;
}

export interface PersistenceResult {
  status: "created" | "duplicate" | "storage_error";
  applicationId?: string;
  message?: string;
}

const recentSubmissionsByEmail = new Map<string, { applicationId: string; timestamp: number }>();
const recentSubmissionsByToken = new Map<string, { applicationId: string; timestamp: number }>();
const rateLimitByIp = new Map<string, number[]>();

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const DUPLICATE_MEMORY_WINDOW_MS = 24 * 60 * 60 * 1000;

function resolveStorageFilePath(): string {
  const configured = process.env.EARLY_ACCESS_DATA_FILE?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), "data", "early-access-applications.jsonl");
}

export function checkRateLimit(ipAddress: string): boolean {
  const now = Date.now();
  const key = ipAddress || "unknown";
  const existing = rateLimitByIp.get(key) ?? [];
  const active = existing.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);

  if (active.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitByIp.set(key, active);
    return false;
  }

  active.push(now);
  rateLimitByIp.set(key, active);
  return true;
}

async function findExistingByEmailOrToken(
  filePath: string,
  normalizedEmail: string,
  submissionToken: string,
  checkLocalFile: boolean,
): Promise<string | null> {
  const now = Date.now();

  if (submissionToken) {
    const tokenHit = recentSubmissionsByToken.get(submissionToken);
    if (tokenHit && now - tokenHit.timestamp < DUPLICATE_MEMORY_WINDOW_MS) {
      return tokenHit.applicationId;
    }
  }

  const emailHit = recentSubmissionsByEmail.get(normalizedEmail);
  if (emailHit && now - emailHit.timestamp < DUPLICATE_MEMORY_WINDOW_MS) {
    return emailHit.applicationId;
  }

  if (!checkLocalFile) {
    return null;
  }

  try {
    const raw = await readFile(filePath, "utf8");
    const lines = raw.split("\n");
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const line = lines[i]?.trim();
      if (!line) continue;
      try {
        const record = JSON.parse(line) as Partial<StoredEarlyAccessRecord>;
        if (record.normalizedEmail === normalizedEmail && record.applicationId) {
          return record.applicationId;
        }
        if (submissionToken && record.submissionToken === submissionToken && record.applicationId) {
          return record.applicationId;
        }
      } catch {
        // Skip malformed lines if any exist.
      }
    }
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code !== "ENOENT") {
      throw error;
    }
  }

  return null;
}

async function forwardToWebhook(record: StoredEarlyAccessRecord): Promise<boolean> {
  const webhookUrl = process.env.EARLY_ACCESS_WEBHOOK_URL?.trim();
  if (!webhookUrl) return false;

  const headers: Record<string, string> = {
    "content-type": "application/json",
    "user-agent": "restometry-web-waitlist/1.0",
  };

  const secret = process.env.EARLY_ACCESS_WEBHOOK_SECRET?.trim();
  if (secret) {
    headers.authorization = `Bearer ${secret}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    return response.ok;
  } finally {
    clearTimeout(timeout);
  }
}

export async function persistEarlyAccessSubmission(
  payload: ValidatedEarlyAccessPayload,
): Promise<PersistenceResult> {
  const filePath = resolveStorageFilePath();
  const useFirebase = isFirebaseConfigured();
  const hasWebhook = Boolean(process.env.EARLY_ACCESS_WEBHOOK_URL?.trim());

  let existingId: string | null = null;
  try {
    existingId = await findExistingByEmailOrToken(
      filePath,
      payload.normalizedEmail,
      payload.submissionToken,
      !useFirebase,
    );
  } catch {
    if (!useFirebase && !hasWebhook) {
      return {
        status: "storage_error",
        message: "We could not verify your waitlist entry right now. Please try again shortly.",
      };
    }
  }

  if (existingId) {
    return {
      status: "duplicate",
      applicationId: existingId,
      message:
        "This business email is already on the Restometry waitlist. Our team has your details.",
    };
  }

  const applicationId = `RST-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const record: StoredEarlyAccessRecord = {
    ...payload,
    applicationId,
    submittedAt: new Date().toISOString(),
  };

  // Primary backend: Firebase Cloud Firestore when configured
  let firestoreSaved = false;
  if (useFirebase) {
    const firebaseResult = await saveWaitlistToFirestore(record);
    if (firebaseResult.status === "duplicate") {
      const dupId = firebaseResult.applicationId ?? applicationId;
      recentSubmissionsByEmail.set(payload.normalizedEmail, {
        applicationId: dupId,
        timestamp: Date.now(),
      });
      return {
        status: "duplicate",
        applicationId: dupId,
        message:
          "This business email is already on the Restometry waitlist. Our team has your details.",
      };
    }

    if (firebaseResult.status !== "created") {
      return {
        status: "storage_error",
        message: "We could not save your waitlist submission to Firebase right now. Please try again.",
      };
    }

    firestoreSaved = true;
  }

  // Optional webhook forwarding (e.g. Telegram/Slack/CRM notification)
  let webhookDelivered = false;
  if (hasWebhook) {
    try {
      webhookDelivered = await forwardToWebhook(record);
    } catch {
      webhookDelivered = false;
    }
    if (!webhookDelivered && !firestoreSaved) {
      return {
        status: "storage_error",
        message: "We could not confirm delivery of your waitlist submission. Please try again.",
      };
    }
  }

  // Local durable JSONL backup (primary when neither Firebase nor webhook is configured)
  let fileSaved = false;
  if (!firestoreSaved) {
    try {
      await mkdir(path.dirname(filePath), { recursive: true });
      await appendFile(filePath, `${JSON.stringify(record)}\n`, { encoding: "utf8", mode: 0o600 });
      fileSaved = true;
    } catch {
      fileSaved = false;
    }
  }

  if (!firestoreSaved && !webhookDelivered && !fileSaved) {
    return {
      status: "storage_error",
      message: "We could not save your waitlist submission right now. Please try again in a moment.",
    };
  }

  const now = Date.now();
  recentSubmissionsByEmail.set(payload.normalizedEmail, { applicationId, timestamp: now });
  if (payload.submissionToken) {
    recentSubmissionsByToken.set(payload.submissionToken, { applicationId, timestamp: now });
  }

  return {
    status: "created",
    applicationId,
  };
}
