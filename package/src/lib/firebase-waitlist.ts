import crypto from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { StoredEarlyAccessRecord } from "./early-access-store";

interface FirebaseConfig {
  projectId: string;
  databaseId: string;
  collection: string;
  emulatorHost?: string;
  clientEmail?: string;
  privateKey?: string;
}

interface FirestoreValue {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields: Record<string, FirestoreValue> };
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
  cacheKey: string;
}

let cachedAccessToken: CachedToken | null = null;

function resolveCandidateJsonStrings(raw: string): string[] {
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  if (!trimmed) return [];

  const candidates = [trimmed];

  if (!trimmed.startsWith("{")) {
    const fileCandidates = [
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), trimmed),
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), "..", trimmed),
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), "secrets", trimmed),
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), "..", "secrets", trimmed),
      path.resolve(/*turbopackIgnore: true*/ process.cwd(), "data", trimmed),
    ];
    for (const filePath of fileCandidates) {
      try {
        if (existsSync(/*turbopackIgnore: true*/ filePath)) {
          candidates.push(readFileSync(/*turbopackIgnore: true*/ filePath, "utf8"));
          break;
        }
      } catch {
        // Ignore unreadable paths.
      }
    }

    try {
      candidates.push(Buffer.from(trimmed, "base64").toString("utf8"));
    } catch {
      // Ignore base64 decode errors.
    }
  }

  return candidates;
}

function parseServiceAccountJson(raw: string): {
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
} | null {
  const candidates = resolveCandidateJsonStrings(raw);
  if (candidates.length === 0) return null;

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Record<string, unknown>;
      const projectId =
        typeof parsed.project_id === "string"
          ? parsed.project_id.trim()
          : typeof parsed.projectId === "string"
            ? parsed.projectId.trim()
            : undefined;
      const clientEmail =
        typeof parsed.client_email === "string"
          ? parsed.client_email.trim()
          : typeof parsed.clientEmail === "string"
            ? parsed.clientEmail.trim()
            : undefined;
      const privateKeyRaw =
        typeof parsed.private_key === "string"
          ? parsed.private_key
          : typeof parsed.privateKey === "string"
            ? parsed.privateKey
            : undefined;

      if (projectId || clientEmail || privateKeyRaw) {
        return {
          projectId,
          clientEmail,
          privateKey: privateKeyRaw?.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // Try next candidate.
    }
  }

  return null;
}

export function getFirebaseConfig(): FirebaseConfig | null {
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST?.trim() || undefined;
  const rawServiceAccount =
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
  const serviceAccount = parseServiceAccountJson(rawServiceAccount);
  if (rawServiceAccount.trim() && !serviceAccount) {
    console.error(
      "[firebase] FIREBASE_SERVICE_ACCOUNT_JSON / GOOGLE_APPLICATION_CREDENTIALS is set but could not be parsed as JSON or resolved to a readable file.",
    );
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    serviceAccount?.projectId ||
    "";
  const clientEmail =
    process.env.FIREBASE_CLIENT_EMAIL?.trim() ||
    serviceAccount?.clientEmail ||
    undefined;
  const privateKeyRaw =
    process.env.FIREBASE_PRIVATE_KEY ||
    serviceAccount?.privateKey ||
    undefined;
  const privateKey = privateKeyRaw ? privateKeyRaw.replace(/\\n/g, "\n") : undefined;

  if (!projectId) {
    return null;
  }

  if (!emulatorHost && (!clientEmail || !privateKey)) {
    return null;
  }

  return {
    projectId,
    databaseId: process.env.FIREBASE_DATABASE_ID?.trim() || "(default)",
    collection: process.env.FIREBASE_WAITLIST_COLLECTION?.trim() || "waitlist_applications",
    emulatorHost,
    clientEmail,
    privateKey,
  };
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

async function getGoogleAccessToken(config: FirebaseConfig): Promise<string> {
  if (config.emulatorHost) {
    return "owner";
  }

  if (!config.clientEmail || !config.privateKey) {
    throw new Error("Missing Firebase service account credentials");
  }

  const cacheKey = `${config.projectId}:${config.clientEmail}`;
  const nowMs = Date.now();
  if (
    cachedAccessToken &&
    cachedAccessToken.cacheKey === cacheKey &&
    cachedAccessToken.expiresAtMs - 60_000 > nowMs
  ) {
    return cachedAccessToken.accessToken;
  }

  const nowSec = Math.floor(nowMs / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: config.clientEmail,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );

  const signingInput = `${header}.${claimSet}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(config.privateKey, "base64url");
  const assertion = `${signingInput}.${signature}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`OAuth token exchange failed with status ${response.status}`);
    }

    const tokenJson = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
    };

    if (!tokenJson.access_token) {
      throw new Error("OAuth token response missing access_token");
    }

    const expiresInMs = (tokenJson.expires_in ?? 3600) * 1000;
    cachedAccessToken = {
      accessToken: tokenJson.access_token,
      expiresAtMs: Date.now() + expiresInMs,
      cacheKey,
    };

    return tokenJson.access_token;
  } finally {
    clearTimeout(timeout);
  }
}

function toFirestoreValue(value: unknown, key?: string): FirestoreValue {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }
  if (typeof value === "boolean") {
    return { booleanValue: value };
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === "string") {
    if (key === "submittedAt" && !Number.isNaN(Date.parse(value))) {
      return { timestampValue: value };
    }
    return { stringValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof value === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
      fields[childKey] = toFirestoreValue(childValue, childKey);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function buildDocumentId(normalizedEmail: string): string {
  return crypto.createHash("sha256").update(normalizedEmail).digest("hex").slice(0, 40);
}

function buildFirestoreBaseUrl(config: FirebaseConfig): string {
  const host = config.emulatorHost
    ? config.emulatorHost.startsWith("http://") || config.emulatorHost.startsWith("https://")
      ? config.emulatorHost.replace(/\/+$/, "")
      : `http://${config.emulatorHost}`
    : "https://firestore.googleapis.com";

  return `${host}/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(config.databaseId)}/documents/${encodeURIComponent(config.collection)}`;
}

export interface FirebasePersistResult {
  status: "created" | "duplicate" | "error";
  applicationId?: string;
}

export async function saveWaitlistToFirestore(
  record: StoredEarlyAccessRecord,
): Promise<FirebasePersistResult> {
  const config = getFirebaseConfig();
  if (!config) {
    return { status: "error" };
  }

  let accessToken: string;
  try {
    accessToken = await getGoogleAccessToken(config);
  } catch (error) {
    console.error(
      "[firebase] Failed to obtain OAuth access token:",
      error instanceof Error ? error.message : "unknown error",
    );
    return { status: "error" };
  }

  const docId = buildDocumentId(record.normalizedEmail);
  const collectionUrl = buildFirestoreBaseUrl(config);
  const createUrl = `${collectionUrl}?documentId=${encodeURIComponent(docId)}`;

  const fields: Record<string, FirestoreValue> = {};
  for (const [key, value] of Object.entries(record)) {
    fields[key] = toFirestoreValue(value, key);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(createUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ fields }),
      signal: controller.signal,
    });

    if (response.ok) {
      return { status: "created", applicationId: record.applicationId };
    }

    if (response.status === 409) {
      let existingApplicationId: string | undefined;
      try {
        const existingRes = await fetch(`${collectionUrl}/${encodeURIComponent(docId)}`, {
          headers: { authorization: `Bearer ${accessToken}` },
        });
        if (existingRes.ok) {
          const doc = (await existingRes.json()) as {
            fields?: { applicationId?: { stringValue?: string } };
          };
          existingApplicationId = doc.fields?.applicationId?.stringValue;
        }
      } catch {
        // Fallback if existing document lookup fails.
      }
      return {
        status: "duplicate",
        applicationId: existingApplicationId ?? record.applicationId,
      };
    }

    const errorText = await response.text().catch(() => "");
    console.error(
      `[firebase] Firestore write failed with HTTP ${response.status}:`,
      errorText.slice(0, 300),
    );
    return { status: "error" };
  } catch (error) {
    console.error(
      "[firebase] Network error while writing to Firestore:",
      error instanceof Error ? error.message : "unknown error",
    );
    return { status: "error" };
  } finally {
    clearTimeout(timeout);
  }
}
