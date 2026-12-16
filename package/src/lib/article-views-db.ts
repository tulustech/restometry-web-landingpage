import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { NodeSqliteModule, SqliteDatabaseSync } from "@/types/node-sqlite";

const SAFE_SLUG_PATTERN = /^[a-z0-9-]+$/;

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
`;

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

export function incrementArticleView(slug: string): number {
  if (!isSafeSlug(slug)) return 0;

  const now = new Date().toISOString();
  const db = getBuiltinDatabase();

  if (db) {
    try {
      const row = db
        .prepare(
          `INSERT INTO article_views (slug, views, updated_at)
           VALUES (?, 1, ?)
           ON CONFLICT(slug) DO UPDATE SET
             views = views + 1,
             updated_at = excluded.updated_at
           RETURNING views`,
        )
        .get(slug, now);

      return typeof row?.views === "number" ? row.views : Number(row?.views ?? 0);
    } catch (error) {
      logSqliteError("incrementArticleView", resolveSqliteDbPath(), error);
      cachedDb = null;
      return 0;
    }
  }

  // Fallback for Node < 22.5 (e.g. Node 20 dev environments) using local sqlite3 CLI.
  const output = runSqliteCli(
    `PRAGMA busy_timeout = 5000;
     INSERT INTO article_views (slug, views, updated_at)
     VALUES ('${slug}', 1, '${now}')
     ON CONFLICT(slug) DO UPDATE SET
       views = views + 1,
       updated_at = excluded.updated_at
     RETURNING views;`,
  );
  if (!output) return 0;
  const parsed = Number.parseInt(output.trim().split("\n").pop() ?? "0", 10);
  return Number.isFinite(parsed) ? parsed : 0;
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
