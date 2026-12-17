import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer as createHttpServer, request as httpRequest } from "node:http";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";

const REGIONAL_ROUTES = [
  "/restaurant-payroll-software-philippines",
];

const HUB_ROUTES = [
  "/who-its-for",
  "/articles",
  "/free-tools",
  "/about",
  "/waitlist",
  "/privacy",
];

const ARTICLE_SLUGS = [
  "why-restaurant-labor-cost-leaks-between-schedules-and-payroll",
  "philippine-restaurant-payroll-and-service-charge-challenges",
  "mcp-and-telegram-agents-for-restaurant-operations",
];

const TOPIC_SLUGS = [
  "labor-cost-control",
  "restaurant-payroll",
  "philippine-operations",
  "multi-branch-operations",
  "ai-and-automation",
];

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function textContent(value) {
  return decodeHtmlEntities(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function visibleBodyText(html) {
  const withoutScripts = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ");
  return textContent(withoutScripts);
}

async function availablePort() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const address = socket.address();
  assert.notEqual(address, null);
  assert.equal(typeof address, "object");
  await new Promise((resolve, reject) =>
    socket.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

async function stopServer(server) {
  if (server.exitCode !== null) return;

  const exited = once(server, "exit");
  server.kill("SIGTERM");
  await Promise.race([
    exited,
    delay(2_000).then(() => {
      if (server.exitCode === null) server.kill("SIGKILL");
    }),
  ]);
  if (server.exitCode === null) await exited;
}

test("production site serves problem-centric homepage, MCP integration, SQLite articles, SEO pages, and waitlist API", async (t) => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "restometry-test-"));
  const dataFile = path.join(tempDir, "early-access-applications.jsonl");
  const sqliteFile = path.join(tempDir, "restometry-articles.sqlite");
  t.after(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  const build = spawnSync("npm", ["run", "build"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      NEXT_PUBLIC_SITE_URL: "https://restometry.com",
    },
  });

  assert.equal(
    build.status,
    0,
    `next build failed:\n${build.stdout}\n${build.stderr}`,
  );

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_SITE_URL: "https://restometry.com",
        FIREBASE_SERVICE_ACCOUNT_JSON: "",
        FIREBASE_PROJECT_ID: "",
        FIREBASE_CLIENT_EMAIL: "",
        FIREBASE_PRIVATE_KEY: "",
        GOOGLE_APPLICATION_CREDENTIALS: "",
        FIRESTORE_EMULATOR_HOST: "",
        TURNSTILE_SECRET_KEY: "",
        EARLY_ACCESS_DATA_FILE: dataFile,
        ARTICLE_VIEWS_DB_FILE: sqliteFile,
      },
      stdio: "ignore",
    },
  );
  const serverExited = once(server, "exit").then(([code, signal]) => ({ code, signal }));
  t.after(() => stopServer(server));

  let homeResponse;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const result = await Promise.race([
      fetch(baseUrl).then((value) => ({ response: value })).catch(() => ({})),
      serverExited.then((exit) => ({ exit })),
    ]);
    if (result.exit) {
      assert.fail(`production server exited before readiness: ${JSON.stringify(result.exit)}`);
    }
    if (result.response) {
      homeResponse = result.response;
      break;
    }
    await delay(250);
  }

  assert.ok(homeResponse, "production server did not become ready");
  assert.equal(homeResponse.status, 200);
  const homeHtml = await homeResponse.text();

  // 1. Homepage core structure, metadata, and problem-centric positioning
  assert.match(homeHtml, /<main\b[^>]*data-restometry-page="landing"/i);
  assert.match(
    homeHtml,
    /<title>Restaurant Workforce (&amp;|&) Payroll Software \| Restometry<\/title>/i,
  );
  assert.match(homeHtml, /<meta\b[^>]*name="description"[^>]*content="[^"]*workforce and payroll software for restaurants[^"]*"/i);
  assert.match(homeHtml, /<link\b[^>]*rel="canonical"[^>]*href="https:\/\/restometry\.com"/i);
  assert.match(homeHtml, /<meta\b[^>]*name="robots"[^>]*content="index, follow"/i);
  assert.match(homeHtml, /<meta\b[^>]*property="og:site_name"[^>]*content="Restometry"/i);
  assert.match(homeHtml, /<meta\b[^>]*property="og:locale"[^>]*content="en_PH"/i);
  assert.match(homeHtml, /<meta\b[^>]*property="og:image"/i);
  assert.match(homeHtml, /<link\b[^>]*rel="icon"[^>]*href="\/favicon\.svg"/i);
  assert.match(homeHtml, /<img\b[^>]*alt="Restometry shield logo"/i);
  assert.match(
    homeResponse.headers.get("strict-transport-security") ?? "",
    /max-age=31536000/i,
  );
  assert.equal(
    (homeResponse.headers.get("cache-control") ?? "").includes("no-store"),
    false,
    "homepage should be cacheable via ISR instead of no-store",
  );

  const homeH1s = [...homeHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(homeH1s.length, 1, "homepage should render exactly one h1");
  assert.equal(textContent(homeH1s[0][1]), "Workforce & Payroll. Built for Restaurants.");

  const homeVisible = visibleBodyText(homeHtml);
  for (const requiredPhrase of [
    "WORKFORCE MANAGEMENT FOR RESTAURANTS",
    "Join the Waitlist",
    "Running a Restaurant Is Hard Enough. Managing Your Workforce Shouldn't Be.",
    "What Your Week Looks Like When the Problem Is Solved.",
    "Every Employee. Every Shift. Every Branch.",
    "Check Your Stores From Telegram or Your Own AI Assistant.",
    "Practical Guides on Restaurant Workforce & Labor Control.",
    "Help Shape the Future of Restaurant Workforce Management.",
    "Concept Preview",
  ]) {
    assert.ok(
      homeVisible.includes(requiredPhrase),
      `homepage missing required copy: ${requiredPhrase}`,
    );
  }
  assert.equal(
    homeHtml.includes('href="/solutions'),
    false,
    "homepage should not link to removed /solutions pages",
  );
  assert.match(homeHtml, /placeholder="e\.g\. John Doe"/);
  assert.equal(homeHtml.includes("Marco Reyes"), false, "placeholder should use John Doe, not Marco Reyes");
  assert.equal(
    homeVisible.toLowerCase().includes("join early access"),
    false,
    "homepage should use Join the Waitlist instead of Join Early Access",
  );

  // Zero em-dash / en-dash discipline check
  assert.equal(homeVisible.includes("\u2014"), false, "homepage should contain zero em-dashes");
  assert.equal(homeVisible.includes("\u2013"), false, "homepage should contain zero en-dashes");

  // Verify every internal link and anchor on homepage resolves cleanly
  const homeHrefs = [...homeHtml.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)].map((m) => m[1]);
  const checkedPaths = new Set();
  for (const href of homeHrefs) {
    if (href.startsWith("#")) {
      const targetId = href.slice(1);
      assert.match(homeHtml, new RegExp(`id="${targetId}"`), `homepage anchor #${targetId} must exist`);
    } else if (href.startsWith("/")) {
      const cleanPath = href.split("#")[0];
      if (!checkedPaths.has(cleanPath)) {
        checkedPaths.add(cleanPath);
        const linkRes = await fetch(`${baseUrl}${cleanPath}`, {
          headers: { purpose: "prefetch" },
        });
        assert.equal(linkRes.status, 200, `internal link ${cleanPath} should return 200`);
      }
    }
  }

  // Structured data presence
  assert.match(homeHtml, /"@type":"Organization"/);
  assert.match(homeHtml, /"@id":"https:\/\/restometry\.com\/#organization"/);
  assert.match(homeHtml, /"@type":"WebSite"/);
  assert.match(homeHtml, /"@type":"FAQPage"/);

  function assertSeoMetaLength(route, html) {
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    assert.ok(titleMatch, `${route} should have a title`);
    const title = textContent(titleMatch[1]);
    assert.ok(title.length <= 62, `${route} title too long (${title.length}): ${title}`);
    assert.ok(
      (title.match(/Restometry/g) ?? []).length <= 1,
      `${route} title repeats brand name: ${title}`,
    );
    const descMatch =
      html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i) ??
      html.match(/<meta\b[^>]*content="([^"]*)"[^>]*name="description"/i);
    assert.ok(descMatch, `${route} should have a meta description`);
    const desc = decodeHtmlEntities(descMatch[1]);
    assert.ok(desc.length <= 160, `${route} description too long (${desc.length}): ${desc}`);
    return title;
  }

  assertSeoMetaLength("/", homeHtml);

  // 2. Regional SEO landing page
  const seenTitles = new Set();
  for (const route of REGIONAL_ROUTES) {
    const res = await fetch(`${baseUrl}${route}`);
    assert.equal(res.status, 200, `${route} should return HTTP 200`);
    const html = await res.text();
    const pageTitle = assertSeoMetaLength(route, html);
    assert.equal(seenTitles.has(pageTitle), false, `${route} title must be unique: ${pageTitle}`);
    seenTitles.add(pageTitle);

    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1s.length, 1, `${route} should render exactly one h1`);
    assert.match(
      html,
      new RegExp(
        `<link\\b[^>]*rel="canonical"[^>]*href="https://restometry\\.com${route.replaceAll("/", "\\/")}"`,
        "i",
      ),
    );
    assert.match(html, /"@type":"BreadcrumbList"/);
    assert.match(html, /"@type":"FAQPage"/);

    const visible = visibleBodyText(html);
    assert.equal(visible.includes("\u2014"), false, `${route} should contain zero em-dashes`);
    assert.equal(visible.includes("\u2013"), false, `${route} should contain zero en-dashes`);
  }

  // 3. Hub & utility routes
  for (const route of HUB_ROUTES) {
    const res = await fetch(`${baseUrl}${route}`);
    assert.equal(res.status, 200, `${route} should return HTTP 200`);
    const html = await res.text();
    const pageTitle = assertSeoMetaLength(route, html);
    assert.equal(seenTitles.has(pageTitle), false, `${route} title must be unique: ${pageTitle}`);
    seenTitles.add(pageTitle);
    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1s.length, 1, `${route} should render exactly one h1`);
    const visible = visibleBodyText(html);
    assert.equal(visible.includes("\u2014"), false, `${route} should contain zero em-dashes`);
    assert.equal(visible.includes("\u2013"), false, `${route} should contain zero en-dashes`);
    if (route === "/about") {
      assert.ok(visible.includes("Marco Mejia"), "/about should mention Marco Mejia");
      assert.ok(visible.includes("Conneqly"), "/about should mention Conneqly");
      assert.equal(visible.includes("Systems Architect"), false, "/about should not include Systems Architect");
      assert.match(html, /href="https:\/\/conneqly\.com"/i);
      assert.match(html, /alt="Marco Mejia, founder of Conneqly and Restometry"/i);
      assert.match(html, /alt="Conneqly logo mark"/i);
      const [marcoAsset, conneqlyAsset] = await Promise.all([
        fetch(`${baseUrl}/assets/marco-mejia.webp`),
        fetch(`${baseUrl}/assets/conneqly-logo-mark.webp`),
      ]);
      assert.equal(marcoAsset.status, 200);
      assert.match(marcoAsset.headers.get("content-type") ?? "", /^image\/webp/i);
      assert.equal(conneqlyAsset.status, 200);
      assert.match(conneqlyAsset.headers.get("content-type") ?? "", /^image\/webp/i);
    }
  }

  // 4. Articles framework & protected SQLite server-side view counter
  const targetSlug = "mcp-and-telegram-agents-for-restaurant-operations";
  const articleUrl = `${baseUrl}/articles/${targetSlug}`;
  const browserUa =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

  // Bot / crawler request must NOT increment the SQLite counter
  const botRes = await fetch(articleUrl, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" },
  });
  assert.equal(botRes.status, 200);
  assert.match(await botRes.text(), /data-article-views="0"/);

  // First real human browser view increments counter to 1
  const firstViewRes = await fetch(articleUrl, {
    headers: {
      "user-agent": browserUa,
      "cf-connecting-ip": "203.0.113.10",
    },
  });
  assert.equal(firstViewRes.status, 200);
  const firstViewHtml = await firstViewRes.text();
  assert.match(firstViewHtml, /data-article-views="1"/);
  assertSeoMetaLength(`/articles/${targetSlug}`, firstViewHtml);
  assert.match(firstViewHtml, /"@type":"Article"/);
  assert.match(firstViewHtml, /"image":\{"@type":"ImageObject","url":"https:\/\/restometry\.com\//);
  assert.match(firstViewHtml, /"@type":"BreadcrumbList"/);
  assert.match(firstViewHtml, /dateTime="2026-12-08"/i);
  const firstArticleVisible = visibleBodyText(firstViewHtml);
  assert.ok(firstArticleVisible.includes("Nexo Conneqly"));
  assert.ok(firstArticleVisible.includes("AI & Automation"));
  assert.equal(firstArticleVisible.includes("\u2014"), false, "article should have zero em-dashes");

  // Refreshing the same article from the same visitor must NOT increment within the 24h window
  const refreshRes = await fetch(articleUrl, {
    headers: {
      "user-agent": browserUa,
      "cf-connecting-ip": "203.0.113.10",
    },
  });
  assert.equal(refreshRes.status, 200);
  assert.match(await refreshRes.text(), /data-article-views="1"/);

  // Prefetch request (even from a new visitor) must NOT increment the SQLite counter
  const prefetchRes = await fetch(articleUrl, {
    headers: {
      "user-agent": browserUa,
      "cf-connecting-ip": "203.0.113.20",
      purpose: "prefetch",
    },
  });
  assert.equal(prefetchRes.status, 200);
  assert.match(await prefetchRes.text(), /data-article-views="1"/);

  // Second distinct human visitor increments SQLite counter to 2
  const secondViewRes = await fetch(articleUrl, {
    headers: {
      "user-agent": browserUa,
      "cf-connecting-ip": "203.0.113.20",
    },
  });
  assert.equal(secondViewRes.status, 200);
  assert.match(await secondViewRes.text(), /data-article-views="2"/);

  // Topic page reflects live SQLite views and stays noindex while thin (< 3 articles)
  const topicRes = await fetch(`${baseUrl}/articles/topic/ai-and-automation`);
  assert.equal(topicRes.status, 200);
  const topicHtml = await topicRes.text();
  assert.match(topicHtml, /<meta\b[^>]*name="robots"[^>]*content="noindex, follow"/i);
  const topicVisible = visibleBodyText(topicHtml);
  assert.ok(topicVisible.includes("2 views"), "topic archive should display live SQLite view count");
  assert.equal(topicVisible.includes("\u2014"), false, "topic page should have zero em-dashes");

  // 5. Sitemap, robots.txt, OG image, static assets, and redirects
  const [
    sitemapRes,
    robotsRes,
    ogRes,
    logoRes,
    faviconRes,
    faviconIcoRes,
    iconPngRes,
    redirectRes,
    solutionsRedirectRes,
  ] = await Promise.all([
    fetch(`${baseUrl}/sitemap.xml`),
    fetch(`${baseUrl}/robots.txt`),
    fetch(`${baseUrl}/opengraph-image`),
    fetch(`${baseUrl}/restometry-logo.png`),
    fetch(`${baseUrl}/favicon.svg`),
    fetch(`${baseUrl}/favicon.ico`),
    fetch(`${baseUrl}/icon.png`),
    fetch(`${baseUrl}/early-access`, { redirect: "manual" }),
    fetch(`${baseUrl}/solutions`, { redirect: "manual" }),
  ]);

  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.equal(sitemapXml.includes("/solutions"), false, "sitemap should not contain removed /solutions routes");
  assert.ok(sitemapXml.includes("<loc>https://restometry.com</loc>"), "sitemap should include canonical root URL");
  for (const route of [
    ...REGIONAL_ROUTES,
    ...HUB_ROUTES,
    ...ARTICLE_SLUGS.map((slug) => `/articles/${slug}`),
  ]) {
    assert.ok(sitemapXml.includes(`https://restometry.com${route}`), `sitemap missing ${route}`);
  }
  for (const topic of TOPIC_SLUGS) {
    assert.equal(
      sitemapXml.includes(`https://restometry.com/articles/topic/${topic}`),
      false,
      `thin topic /articles/topic/${topic} should be excluded from sitemap`,
    );
  }

  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  assert.match(robotsTxt, /Disallow:\s*\/api\//i);
  assert.match(robotsTxt, /Sitemap:\s*https:\/\/restometry\.com\/sitemap\.xml/i);

  assert.equal(ogRes.status, 200);
  assert.match(ogRes.headers.get("content-type") ?? "", /^image\/png/i);

  assert.equal(logoRes.status, 200);
  assert.match(logoRes.headers.get("content-type") ?? "", /^image\/png/i);
  assert.ok((await logoRes.arrayBuffer()).byteLength > 1_000);

  assert.equal(faviconRes.status, 200);
  assert.match(faviconRes.headers.get("content-type") ?? "", /^image\/svg\+xml/i);

  assert.equal(faviconIcoRes.status, 200);
  assert.match(faviconIcoRes.headers.get("content-type") ?? "", /^image\/x-icon/i);

  assert.equal(iconPngRes.status, 200);
  assert.match(iconPngRes.headers.get("content-type") ?? "", /^image\/png/i);

  assert.ok([301, 307, 308].includes(redirectRes.status));
  assert.match(redirectRes.headers.get("location") ?? "", /\/waitlist$/);
  assert.ok([301, 307, 308].includes(solutionsRedirectRes.status));
  assert.match(solutionsRedirectRes.headers.get("location") ?? "", /\/#before-after$/);

  // www host 301 redirect to apex domain
  const wwwRedirect = await new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        hostname: "127.0.0.1",
        port,
        path: "/waitlist",
        method: "GET",
        headers: { Host: "www.restometry.com" },
      },
      (res) => {
        res.resume();
        resolve({ status: res.statusCode, location: res.headers.location });
      },
    );
    req.on("error", reject);
    req.end();
  });
  assert.equal(wwwRedirect.status, 301);
  assert.equal(wwwRedirect.location, "https://restometry.com/waitlist");

  // 6. Waitlist API validation, spam protection, persistence, and duplicate prevention
  const invalidRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fullName: "A", businessEmail: "bad-email" }),
  });
  assert.equal(invalidRes.status, 400);
  const invalidJson = await invalidRes.json();
  assert.equal(invalidJson.confirmed, false);
  assert.ok(invalidJson.errors.businessEmail);

  const validPayload = {
    fullName: "Elena Morales",
    businessEmail: "elena@bistromorales.ph",
    companyName: "Bistro Morales Group",
    role: "Restaurant Owner / Founder",
    country: "Philippines",
    locationCount: "4-10 locations",
    employeeCount: "50-149 employees",
    currentPayrollProcess: "Spreadsheets (Excel / Google Sheets)",
    featureInterests: [
      "payroll-management",
      "service-charge-management",
      "multi-branch-workforce-management",
      "mcp-agent-telegram-integration",
    ],
    paidPilotInterest: "yes_paid_pilot",
    heardAbout: "Google Search",
    privacyConsent: true,
    website: "",
    formLoadedAt: Date.now() - 10_000,
    submissionToken: "test-token-1234",
    attribution: {
      landingPage: "/restaurant-payroll-software-philippines",
      referrerHost: "www.google.com",
      utmSource: "organic",
      utmMedium: "search",
      utmCampaign: "ph_launch",
      submittedFromPath: "/waitlist",
    },
  };

  // Honeypot test
  const spamRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...validPayload, website: "https://bot.example" }),
  });
  assert.equal(spamRes.status, 400);
  assert.equal((await spamRes.json()).confirmed, false);

  // Valid creation test
  const createRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(validPayload),
  });
  assert.equal(createRes.status, 201);
  const createJson = await createRes.json();
  assert.equal(createJson.confirmed, true);
  assert.match(createJson.applicationId, /^RST-[A-F0-9]{8}$/);

  const savedContent = await readFile(dataFile, "utf8");
  const savedRecord = JSON.parse(savedContent.trim());
  assert.equal(savedRecord.applicationId, createJson.applicationId);
  assert.equal(savedRecord.normalizedEmail, "elena@bistromorales.ph");
  assert.equal(savedRecord.heardAbout, "Google Search");
  assert.equal(savedRecord.attribution.landingPage, "/restaurant-payroll-software-philippines");

  // Duplicate prevention test (also verifies /api/early-access backward-compatible alias)
  const dupRes = await fetch(`${baseUrl}/api/early-access`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...validPayload,
      businessEmail: "ELENA@BISTROMORALES.PH",
      submissionToken: "test-token-5678",
    }),
  });
  assert.equal(dupRes.status, 409);
  const dupJson = await dupRes.json();
  assert.equal(dupJson.confirmed, false);
  assert.equal(dupJson.duplicate, true);
  assert.equal(dupJson.applicationId, createJson.applicationId);
});

test("waitlist API persists submissions to Firebase Cloud Firestore and handles duplicates and outages", async (t) => {
  const storedDocs = new Map();
  let forceFirestoreFailure = false;

  const mockFirestore = createHttpServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (forceFirestoreFailure) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { code: 500, message: "Simulated Firestore outage" } }));
      return;
    }

    const prefix = "/v1/projects/restometry-demo/databases/(default)/documents/waitlist_applications";
    if (req.method === "POST" && url.pathname === prefix) {
      const docId = url.searchParams.get("documentId") ?? "";
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        if (storedDocs.has(docId)) {
          res.writeHead(409, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: { code: 409, status: "ALREADY_EXISTS" } }));
          return;
        }
        const parsed = JSON.parse(body);
        storedDocs.set(docId, parsed);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ name: `${prefix}/${docId}`, fields: parsed.fields }));
      });
      return;
    }

    if (req.method === "GET" && url.pathname.startsWith(`${prefix}/`)) {
      const docId = url.pathname.slice(prefix.length + 1);
      const existing = storedDocs.get(docId);
      if (!existing) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { code: 404, status: "NOT_FOUND" } }));
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ name: `${prefix}/${docId}`, fields: existing.fields }));
      return;
    }

    res.writeHead(404);
    res.end();
  });

  mockFirestore.listen(0, "127.0.0.1");
  await once(mockFirestore, "listening");
  const firestoreAddr = mockFirestore.address();
  assert.ok(firestoreAddr && typeof firestoreAddr === "object");
  t.after(() => new Promise((resolve) => mockFirestore.close(() => resolve())));

  const secretTempDir = await mkdtemp(path.join(os.tmpdir(), "restometry-firebase-sa-"));
  const serviceAccountPath = path.join(secretTempDir, "mock-firebase-adminsdk.json");
  await writeFile(serviceAccountPath, JSON.stringify({ project_id: "restometry-demo" }), "utf8");
  t.after(async () => {
    await rm(secretTempDir, { recursive: true, force: true });
  });

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_SITE_URL: "https://restometry.com",
        FIREBASE_SERVICE_ACCOUNT_JSON: serviceAccountPath,
        FIREBASE_PROJECT_ID: "",
        FIREBASE_CLIENT_EMAIL: "",
        FIREBASE_PRIVATE_KEY: "",
        GOOGLE_APPLICATION_CREDENTIALS: "",
        TURNSTILE_SECRET_KEY: "",
        FIRESTORE_EMULATOR_HOST: `127.0.0.1:${firestoreAddr.port}`,
      },
      stdio: "ignore",
    },
  );
  t.after(() => stopServer(server));

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const ok = await fetch(`${baseUrl}/waitlist`)
      .then((r) => r.ok)
      .catch(() => false);
    if (ok) break;
    await delay(200);
  }

  const payload = {
    fullName: "Carlo Mendoza",
    businessEmail: "carlo@grillhouse.ph",
    companyName: "Grillhouse Hospitality",
    role: "Restaurant Owner / Founder",
    country: "Philippines",
    locationCount: "4-10 locations",
    employeeCount: "50-149 employees",
    currentPayrollProcess: "Spreadsheets (Excel / Google Sheets)",
    featureInterests: ["payroll-management", "mcp-agent-telegram-integration"],
    paidPilotInterest: "yes_paid_pilot",
    heardAbout: "Google Search",
    privacyConsent: true,
    website: "",
    formLoadedAt: Date.now() - 8_000,
    submissionToken: "fb-token-1",
    attribution: {
      landingPage: "/",
      utmSource: "google",
      submittedFromPath: "/waitlist",
    },
  };

  // 1. Creates document in Firestore
  const createRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.confirmed, true);
  assert.equal(storedDocs.size, 1);

  const savedDoc = [...storedDocs.values()][0];
  assert.equal(savedDoc.fields.fullName.stringValue, "Carlo Mendoza");
  assert.equal(savedDoc.fields.normalizedEmail.stringValue, "carlo@grillhouse.ph");
  assert.equal(savedDoc.fields.applicationId.stringValue, created.applicationId);
  assert.equal(savedDoc.fields.heardAbout.stringValue, "Google Search");
  assert.ok(savedDoc.fields.submittedAt.timestampValue);
  assert.equal(savedDoc.fields.featureInterests.arrayValue.values.length, 2);

  // 2. Duplicate email returns 409 with original applicationId
  const dupRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, submissionToken: "fb-token-2" }),
  });
  assert.equal(dupRes.status, 409);
  const dupJson = await dupRes.json();
  assert.equal(dupJson.duplicate, true);
  assert.equal(dupJson.applicationId, created.applicationId);

  // 3. Firestore outage returns 503 with confirmed: false (never fakes success)
  forceFirestoreFailure = true;
  const failRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...payload,
      businessEmail: "newowner@bistro.ph",
      submissionToken: "fb-token-3",
    }),
  });
  assert.equal(failRes.status, 503);
  const failJson = await failRes.json();
  assert.equal(failJson.confirmed, false);
});

test("waitlist API enforces Cloudflare Turnstile verification when TURNSTILE_SECRET_KEY is configured", async (t) => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "restometry-turnstile-"));
  const dataFile = path.join(tempDir, "waitlist.jsonl");
  t.after(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  const mockTurnstile = createHttpServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const params = new URLSearchParams(body);
      const token = params.get("response");
      const secret = params.get("secret");
      const ok = secret === "test-turnstile-secret" && token === "valid-turnstile-token";
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ success: ok }));
    });
  });

  mockTurnstile.listen(0, "127.0.0.1");
  await once(mockTurnstile, "listening");
  const tsAddr = mockTurnstile.address();
  assert.ok(tsAddr && typeof tsAddr === "object");
  t.after(() => new Promise((resolve) => mockTurnstile.close(() => resolve())));

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_SITE_URL: "https://restometry.com",
        FIREBASE_SERVICE_ACCOUNT_JSON: "",
        FIREBASE_PROJECT_ID: "",
        FIREBASE_CLIENT_EMAIL: "",
        FIREBASE_PRIVATE_KEY: "",
        GOOGLE_APPLICATION_CREDENTIALS: "",
        FIRESTORE_EMULATOR_HOST: "",
        EARLY_ACCESS_DATA_FILE: dataFile,
        TURNSTILE_SECRET_KEY: "test-turnstile-secret",
        TURNSTILE_VERIFY_URL: `http://127.0.0.1:${tsAddr.port}/siteverify`,
      },
      stdio: "ignore",
    },
  );
  t.after(() => stopServer(server));

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const ok = await fetch(`${baseUrl}/waitlist`)
      .then((r) => r.ok)
      .catch(() => false);
    if (ok) break;
    await delay(200);
  }

  const basePayload = {
    fullName: "John Doe",
    businessEmail: "john@dininggroup.ph",
    companyName: "Dining Group PH",
    role: "Restaurant Owner / Founder",
    country: "Philippines",
    locationCount: "2-3 locations",
    employeeCount: "15-49 employees",
    currentPayrollProcess: "Spreadsheets (Excel / Google Sheets)",
    featureInterests: ["payroll-management"],
    paidPilotInterest: "yes_paid_pilot",
    heardAbout: "Conneqly / Marco Mejia",
    privacyConsent: true,
    website: "",
    formLoadedAt: Date.now() - 8_000,
    submissionToken: "ts-token-1",
    attribution: { landingPage: "/", submittedFromPath: "/waitlist" },
  };

  // Missing Turnstile token rejected
  const missingRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(basePayload),
  });
  assert.equal(missingRes.status, 400);
  assert.equal((await missingRes.json()).confirmed, false);

  // Invalid Turnstile token rejected
  const badRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...basePayload, turnstileToken: "bad-token" }),
  });
  assert.equal(badRes.status, 400);
  assert.equal((await badRes.json()).confirmed, false);

  // Valid Turnstile token succeeds
  const okRes = await fetch(`${baseUrl}/api/waitlist`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...basePayload, turnstileToken: "valid-turnstile-token" }),
  });
  assert.equal(okRes.status, 201);
  assert.equal((await okRes.json()).confirmed, true);
});
