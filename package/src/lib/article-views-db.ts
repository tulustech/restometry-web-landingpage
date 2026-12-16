import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { NodeSqliteModule, SqliteDatabaseSync } from "@/types/node-sqlite";

const SAFE_SLUG_PATTERN = /^[a-z0-9-]+$/;
const DEFAULT_DEDUP_WINDOW_SECONDS = 24 * 60 * 60; // 24 hours per unique visitor per article

const BOT_USER_AGENT_PATTERN =
  /(?:bot|crawler|spider|slurp|mediapartners|facebookexternalhit|facebot|whatsapp|telegram|slackbot|discordbot|linkedinbot|twitterbot|applebot|pinterest|embedly|quora link preview|outbrain|vkshare|w3c_validator|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|datadog|newrelic|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|httpie|python-requests|python-urllib|go-http-client|java\/|okhttp|axios\/|node-fetch|undici|libwww|scrapy|ahrefs|semrush|mj12bot|dotbot|bytespider|petalbot|gptbot|claudebot|anthropic-ai|oai-searchbot|perplexitybot|ccbot|yandex|baiduspider|sogou|duckduckbot|bingpreview)/i;

interface HeaderLookup {
  get(name: string): string | null;
}

let cachedDb: SqliteDatabaseSync | null = null;
let cachedDbPath = "";
let initializedCliDbPath = "";
const loggedErrors = new Set<string>();

function logSqliteError(context: string, dbPath: string, error: unknown): void {
  const err = error as NodeJS.ErrnoException | undefined;
  const code = err?.code ?? "ERR";
  const message = err?.message ?? String(error);
  const key = `${context}:${dbPath}:${code}:${message}`;
  if (loggedErrors.has(key)) return;
  loggedErrors.add(key);
  const uid = typeof process.getuid === "function" ? process.getuid() : "unknown";
  console.error(
    `[article-views] ${context} failed (path=${dbPath}, uid=${uid}, node=${process.version}): ${code} ${message}`,
  );
}

const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
CREATE TABLE IF NOT EXISTS article_views (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS article_view_dedup (
  slug TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  viewed_at INTEGER NOT NULL,
  PRIMARY KEY (slug, visitor_hash)
);
CREATE INDEX IF NOT EXISTS idx_article_view_dedup_viewed_at
  ON article_view_dedup (viewed_at);
`;

function hashVisitorKey(visitorKey: string): string {
  const salt =
    process.env.ARTICLE_VIEWS_HASH_SALT?.trim() ||
    process.env.TURNSTILE_SECRET_KEY?.trim() ||
    "restometry-article-views-v1";
  return crypto.createHash("sha256").update(`${salt}:${visitorKey}`).digest("hex").slice(0, 32);
}

export function shouldCountArticleView(reqHeaders: HeaderLookup): boolean {
  if (reqHeaders.get("next-router-prefetch") === "1") return false;
  if (reqHeaders.get("next-router-segment-prefetch")) return false;

  const purpose = (
    reqHeaders.get("purpose") ||
    reqHeaders.get("sec-purpose") ||
    reqHeaders.get("x-purpose") ||
    reqHeaders.get("x-moz") ||
    ""
  ).toLowerCase();
  if (purpose.includes("prefetch") || purpose.includes("prerender") || purpose.includes("preview")) {
    return false;
  }

  const userAgent = (reqHeaders.get("user-agent") || "").trim();
  if (!userAgent || BOT_USER_AGENT_PATTERN.test(userAgent)) {
    return false;
  }

  return true;
}

export function buildArticleVisitorKey(reqHeaders: HeaderLookup): string {
  const cfIp = reqHeaders.get("cf-connecting-ip")?.trim();
  const forwardedFor = reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = reqHeaders.get("x-real-ip")?.trim();
  const clientIp = cfIp || forwardedFor || realIp || "local";
  const userAgent = (reqHeaders.get("user-agent") || "").trim().toLowerCase().slice(0, 200);
  return `${clientIp}|${userAgent}`;
}

function resolveSqliteDbPath(): string {
  const configured = process.env.ARTICLE_VIEWS_DB_FILE?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), "data", "restometry-articles.sqlite");
}

function loadBuiltinSqlite(): NodeSqliteModule | null {
  const proc = process as NodeJS.Process & {
    getBuiltinModule?: (id: string) => unknown;
  };
  if (typeof proc.getBuiltinModule !== "function") {
    return null;
  }
  try {
    const mod = proc.getBuiltinModule("node:sqlite") as Partial<NodeSqliteModule> | undefined;
    if (mod && typeof mod.DatabaseSync === "function") {
      return mod as NodeSqliteModule;
    }
  } catch {
    return null;
  }
  return null;
}

function getBuiltinDatabase(): SqliteDatabaseSync | null {
  const sqlite = loadBuiltinSqlite();
  if (!sqlite) return null;

  const dbPath = resolveSqliteDbPath();
  if (cachedDb && cachedDbPath === dbPath) {
    return cachedDb;
  }

  try {
    mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new sqlite.DatabaseSync(dbPath);
    db.exec(SCHEMA_SQL);
    cachedDb = db;
    cachedDbPath = dbPath;
    return db;
  } catch (error) {
    logSqliteError("node:sqlite open/init", dbPath, error);
    return null;
  }
}

function runSqliteCli(sql: string): string | null {
  const dbPath = resolveSqliteDbPath();
  try {
    mkdirSync(path.dirname(dbPath), { recursive: true });
    if (initializedCliDbPath !== dbPath) {
      execFileSync("sqlite3", [dbPath, SCHEMA_SQL], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      initializedCliDbPath = dbPath;
    }
    return execFileSync("sqlite3", ["-batch", "-noheader", dbPath, sql], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    logSqliteError("sqlite3 CLI", dbPath, error);
    return null;
  }
}

function isSafeSlug(slug: string): boolean {
  return SAFE_SLUG_PATTERN.test(slug);
}

export function recordArticleView(
  slug: string,
  options?: { visitorKey?: string; windowSeconds?: number },
): number {
  if (!isSafeSlug(slug)) return 0;

  const visitorKey = options?.visitorKey?.trim() ?? "";
  const windowSeconds = options?.windowSeconds ?? DEFAULT_DEDUP_WINDOW_SECONDS;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const nowSec = Math.floor(nowMs / 1000);
  const cutoffSec = nowSec - windowSeconds;
  const visitorHash = visitorKey && windowSeconds > 0 ? hashVisitorKey(visitorKey) : "";

  const db = getBuiltinDatabase();

  if (db) {
    try {
      db.exec("BEGIN IMMEDIATE");
      try {
        let shouldIncrement = true;

        if (visitorHash) {
          const existing = db
            .prepare(
              `SELECT viewed_at FROM article_view_dedup
               WHERE slug = ? AND visitor_hash = ?`,
            )
            .get(slug, visitorHash);

          const prevViewedAt =
            typeof existing?.viewed_at === "number"
              ? existing.viewed_at
              : Number(existing?.viewed_at ?? 0);

          if (prevViewedAt > cutoffSec) {
            shouldIncrement = false;
          } else {
            db.prepare(
              `INSERT INTO article_view_dedup (slug, visitor_hash, viewed_at)
               VALUES (?, ?, ?)
               ON CONFLICT(slug, visitor_hash) DO UPDATE SET viewed_at = excluded.viewed_at`,
            ).run(slug, visitorHash, nowSec);
            db.prepare("DELETE FROM article_view_dedup WHERE viewed_at < ?").run(cutoffSec);
          }
        }

        let views = 0;
        if (shouldIncrement) {
          const row = db
            .prepare(
              `INSERT INTO article_views (slug, views, updated_at)
               VALUES (?, 1, ?)
               ON CONFLICT(slug) DO UPDATE SET
                 views = views + 1,
                 updated_at = excluded.updated_at
               RETURNING views`,
            )
            .get(slug, nowIso);
          views = typeof row?.views === "number" ? row.views : Number(row?.views ?? 0);
        } else {
          const row = db
            .prepare("SELECT views FROM article_views WHERE slug = ?")
            .get(slug);
          views = typeof row?.views === "number" ? row.views : Number(row?.views ?? 0);
        }

        db.exec("COMMIT");
        return views;
      } catch (innerError) {
        try {
          db.exec("ROLLBACK");
        } catch {
          // Ignore rollback error if transaction is already closed.
        }
        throw innerError;
      }
    } catch (error) {
      logSqliteError("recordArticleView", resolveSqliteDbPath(), error);
      cachedDb = null;
      return 0;
    }
  }

  // Fallback for Node < 22.13 using local sqlite3 CLI.
  const cliSql = visitorHash
    ? `PRAGMA busy_timeout = 5000;
       BEGIN IMMEDIATE;
       INSERT OR IGNORE INTO article_views (slug, views, updated_at)
       VALUES ('${slug}', 0, '${nowIso}');
       UPDATE article_views
       SET views = views + 1, updated_at = '${nowIso}'
       WHERE slug = '${slug}'
         AND NOT EXISTS (
           SELECT 1 FROM article_view_dedup
           WHERE slug = '${slug}' AND visitor_hash = '${visitorHash}' AND viewed_at > ${cutoffSec}
         );
       INSERT INTO article_view_dedup (slug, visitor_hash, viewed_at)
       VALUES ('${slug}', '${visitorHash}', ${nowSec})
       ON CONFLICT(slug, visitor_hash) DO UPDATE SET viewed_at = excluded.viewed_at
       WHERE article_view_dedup.viewed_at <= ${cutoffSec};
       DELETE FROM article_view_dedup WHERE viewed_at < ${cutoffSec};
       SELECT views FROM article_views WHERE slug = '${slug}';
       COMMIT;`
    : `PRAGMA busy_timeout = 5000;
       INSERT INTO article_views (slug, views, updated_at)
       VALUES ('${slug}', 1, '${nowIso}')
       ON CONFLICT(slug) DO UPDATE SET
         views = views + 1,
         updated_at = excluded.updated_at
       RETURNING views;`;

  const output = runSqliteCli(cliSql);
  if (!output) return 0;
  const parsed = Number.parseInt(output.trim().split("\n").pop() ?? "0", 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function incrementArticleView(slug: string): number {
  return recordArticleView(slug);
}

export function getArticleViews(slug: string): number {
  if (!isSafeSlug(slug)) return 0;

  const db = getBuiltinDatabase();
  if (db) {
    try {
      const row = db.prepare("SELECT views FROM article_views WHERE slug = ?").get(slug);
      return typeof row?.views === "number" ? row.views : Number(row?.views ?? 0);
    } catch (error) {
      logSqliteError("getArticleViews", resolveSqliteDbPath(), error);
      cachedDb = null;
      return 0;
    }
  }

  const output = runSqliteCli(
    `PRAGMA busy_timeout = 5000; SELECT views FROM article_views WHERE slug = '${slug}';`,
  );
  if (!output) return 0;
  const parsed = Number.parseInt(output.trim().split("\n").pop() ?? "0", 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getAllArticleViews(slugs: ReadonlyArray<string>): Record<string, number> {
  const result: Record<string, number> = {};
  const safeSlugs: string[] = [];

  for (const slug of slugs) {
    result[slug] = 0;
    if (isSafeSlug(slug)) safeSlugs.push(slug);
  }

  if (safeSlugs.length === 0) return result;

  const db = getBuiltinDatabase();
  if (db) {
    try {
      const placeholders = safeSlugs.map(() => "?").join(", ");
      const rows = db
        .prepare(`SELECT slug, views FROM article_views WHERE slug IN (${placeholders})`)
        .all(...safeSlugs);

      for (const row of rows) {
        if (typeof row.slug === "string") {
          result[row.slug] = typeof row.views === "number" ? row.views : Number(row.views ?? 0);
        }
      }
    } catch (error) {
      logSqliteError("getAllArticleViews", resolveSqliteDbPath(), error);
      cachedDb = null;
    }
    return result;
  }

  const inClause = safeSlugs.map((slug) => `'${slug}'`).join(", ");
  const output = runSqliteCli(
    `PRAGMA busy_timeout = 5000; SELECT slug, views FROM article_views WHERE slug IN (${inClause});`,
  );
  if (!output) return result;

  for (const line of output.trim().split("\n")) {
    const [slug, viewsRaw] = line.split("|");
    if (slug && viewsRaw !== undefined && slug in result) {
      const parsed = Number.parseInt(viewsRaw, 10);
      result[slug] = Number.isFinite(parsed) ? parsed : 0;
    }
  }

  return result;
}
