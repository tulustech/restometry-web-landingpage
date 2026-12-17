import type { StaticImageData } from "next/image";
import foundingTeamBriefingImg from "@/assets/founding-team-briefing.jpg";
import multiBranchOperationsImg from "@/assets/multi-branch-operations.jpg";
import telegramOwnerBriefingImg from "@/assets/telegram-owner-briefing.jpg";

export interface ArticleAuthor {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio: string;
  profilePath: string;
}

export interface ArticleTopic {
  slug: string;
  label: string;
  description: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: ReadonlyArray<string>;
  bullets?: ReadonlyArray<string>;
}

export interface Article {
  slug: string;
  title: string;
  seoTitle?: string;
  description: string;
  excerpt: string;
  authorId: string;
  topicSlugs: ReadonlyArray<string>;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  keywords: string[];
  coverImage: StaticImageData;
  coverAlt: string;
  relatedSolutionHref: string;
  relatedSolutionLabel: string;
  sections: ReadonlyArray<ArticleSection>;
}

export const DEFAULT_ARTICLE_AUTHOR_ID = "nexo-conneqly";

export const ARTICLE_AUTHORS: Record<string, ArticleAuthor> = {
  "nexo-conneqly": {
    id: "nexo-conneqly",
    name: "Nexo Conneqly",
    role: "Restometry by Conneqly",
    avatar: "/assets/conneqly-logo-mark.webp",
    bio: "Practical workforce, payroll, and restaurant operations guides published by the team behind Conneqly and Restometry.",
    profilePath: "/about",
  },
  "marco-mejia": {
    id: "marco-mejia",
    name: "Marco Mejia",
    role: "Founder of Conneqly",
    avatar: "/assets/marco-mejia.webp",
    bio: "Founder of Conneqly with experience across mission-critical enterprise systems, 10 years in quick-service restaurant technology, digital telecommunications, fintech, and 4 years in end-to-end logistics operations and technology.",
    profilePath: "/about",
  },
};

export const ARTICLE_TOPICS: ReadonlyArray<ArticleTopic> = [
  {
    slug: "labor-cost-control",
    label: "Labor Cost Control",
    description:
      "Practical guidance on connecting shift planning, overtime discipline, and branch sales to keep restaurant labor costs visible before month-end.",
  },
  {
    slug: "restaurant-payroll",
    label: "Restaurant Payroll",
    description:
      "Operational guides for preparing cleaner cutoff pay runs, shift attendance reconciliation, and service charge distribution.",
  },
  {
    slug: "philippine-operations",
    label: "Philippine Operations",
    description:
      "Workforce and payroll considerations tailored for Philippine restaurant groups, semi-monthly cutoffs, and multi-branch operators.",
  },
  {
    slug: "multi-branch-operations",
    label: "Multi-Branch Operations",
    description:
      "How restaurant groups and franchise operators standardize staffing, cross-branch relievers, and payroll approvals without scaling admin overhead.",
  },
  {
    slug: "ai-and-automation",
    label: "AI & Automation",
    description:
      "How MCP-ready platforms, AI agents, and Telegram bots bring real-time restaurant workforce visibility into tools owners already use.",
  },
];

export const ARTICLE_TOPICS_BY_SLUG: ReadonlyMap<string, ArticleTopic> = new Map(
  ARTICLE_TOPICS.map((topic) => [topic.slug, topic]),
);

export const ARTICLES: ReadonlyArray<Article> = [
  {
    slug: "why-restaurant-labor-cost-leaks-between-schedules-and-payroll",
    title: "Why Restaurant Labor Costs Leak Between Weekly Schedules and Payroll Cutoff",
    seoTitle: "Why Restaurant Labor Costs Leak Before Payroll",
    description:
      "Restaurant labor overruns accumulate quietly between Excel rosters, store time logs, and payroll cutoffs. Learn where leaks happen and how to close them.",
    excerpt:
      "When weekly rosters, biometric logs, and payroll sheets sit in separate files, unplanned overtime and branch imbalances stay invisible until payroll has already left the bank.",
    authorId: "nexo-conneqly",
    topicSlugs: ["labor-cost-control", "multi-branch-operations"],
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-08",
    readingTimeMinutes: 5,
    keywords: [
      "restaurant labor cost management",
      "restaurant workforce management",
      "control restaurant overtime",
      "multi-branch restaurant labor cost",
    ],
    coverImage: multiBranchOperationsImg,
    coverAlt: "Restaurant operations manager reviewing daily branch staffing schedules at a wooden pass counter",
    relatedSolutionHref: "/#before-after",
    relatedSolutionLabel: "how Restometry solves labor leakage",
    sections: [
      {
        heading: "The gap nobody owns between Monday and payday",
        paragraphs: [
          "Walk into almost any growing restaurant group with three to fifteen locations and you will find capable store managers, hardworking HR coordinators, and an owner who checks daily sales religiously. Yet when the monthly profit-and-loss statement arrives, labor cost percentage still surprises everyone.",
          "The root cause is rarely negligence. It is structural disconnection. Scheduling happens in a store-level Excel workbook or chat thread. Attendance sits inside a biometric terminal or logbook. Payroll preparation happens two weeks later inside a separate accounting spreadsheet. Because those three steps do not talk to each other, drift goes unseen while it can still be fixed.",
        ],
      },
      {
        heading: "Four silent leaks that compound every cutoff",
        paragraphs: [
          "When planned shifts are never compared against actual clock-ins on the same day, small operational habits quietly add up across every outlet:",
        ],
        bullets: [
          "Early clock-ins and slow closing handovers add 20 to 40 unapproved minutes per shift across dozens of staff.",
          "Afternoon lulls carry full lunch overlap simply because last week's roster was copied without checking weekday covers.",
          "Cross-branch relievers cover an urgent dinner rush, but their hours stay billed to their home outlet or get entered manually on cutoff day.",
          "Missing punches are chased two weeks later when managers no longer remember who actually stayed late.",
        ],
      },
      {
        heading: "What daily operations look like when the loop is closed",
        paragraphs: [
          "Solving labor cost leakage does not require turning branch managers into accountants. It requires showing the right comparison at the moment a decision still matters.",
          "Before posting next week's roster, a manager sees scheduled labor cost beside expected daily sales. During the week, actual clock logs automatically surface exceptions (tardiness, missed punches, and unapproved overtime) in a two-minute daily review queue. By cutoff day, payroll starts from verified hours rather than raw detective work.",
        ],
      },
    ],
  },
  {
    slug: "philippine-restaurant-payroll-and-service-charge-challenges",
    title: "Preparing Philippine Restaurant Payroll and Service Charge Without Spreadsheet Fire Drills",
    seoTitle: "Philippine Restaurant Payroll & Service Charge",
    description:
      "Why semi-monthly cutoffs, holiday pay, cross-branch relievers, and service charge pools overwhelm Philippine restaurant HR teams, and how to fix them.",
    excerpt:
      "Every 15th and 30th, Philippine restaurant payroll teams face the same crunch: cleaning store time logs, checking holiday multipliers, and defending manual service charge sheets.",
    authorId: "nexo-conneqly",
    topicSlugs: ["restaurant-payroll", "philippine-operations"],
    publishedAt: "2026-12-05",
    updatedAt: "2026-12-08",
    readingTimeMinutes: 6,
    keywords: [
      "restaurant payroll software Philippines",
      "restaurant service charge management",
      "Philippine restaurant cutoff payroll",
      "multi-branch restaurant timekeeping Philippines",
    ],
    coverImage: foundingTeamBriefingImg,
    coverAlt: "Restaurant branch manager leading a pre-shift huddle with kitchen and dining staff",
    relatedSolutionHref: "/restaurant-payroll-software-philippines",
    relatedSolutionLabel: "Restaurant Payroll Software Philippines",
    sections: [
      {
        heading: "Why generic payroll tools fall short in Philippine hospitality",
        paragraphs: [
          "Office payroll software assumes fixed Monday-to-Friday hours and one permanent work site. Philippine restaurants operate seven days a week across split shifts, late closings, regular holidays, special non-working days, night shift differentials, and frequent reliever movements across branches.",
          "Because generic systems cannot model store rosters or daily attendance exceptions cleanly, HR teams fall back on massive Excel workbooks before uploading final figures for payout. One broken cell reference can trigger staff disputes across an entire branch on payday.",
        ],
      },
      {
        heading: "Where service charge creates avoidable staff friction",
        paragraphs: [
          "For full-service casual and fine-dining teams, service charge is a critical component of take-home pay. Yet in many restaurant groups, service charge distribution is still calculated in a standalone spreadsheet separate from verified attendance records.",
          "When employees receive a lump figure without seeing how worked days, absences, or reliever shifts factored into their share, small misunderstandings turn into distrust and higher staff turnover.",
        ],
        bullets: [
          "Track collected branch service charge pools alongside verified period attendance.",
          "Reflect cross-branch reliever shifts consistently so coverage is rewarded fairly.",
          "Present clear, itemized payslip breakdowns so staff understand their pay without chasing HR.",
        ],
      },
      {
        heading: "Designing a calmer semi-monthly cutoff",
        paragraphs: [
          "A calmer cutoff starts days before the 15th or 30th. When branch managers sign off attendance exceptions daily and HR reviews standardized branch summaries rather than raw device exports, cutoff week becomes a structured approval workflow rather than an all-night emergency.",
          "At Restometry, we are validating these workflows directly with Philippine restaurant operators first so that payroll preparation, statutory records, and service charge transparency fit real local practices before general launch.",
        ],
      },
    ],
  },
  {
    slug: "mcp-and-telegram-agents-for-restaurant-operations",
    title: "Why Restaurant Workforce Software Should Be MCP-Ready for AI Agents and Telegram Bots",
    seoTitle: "MCP & Telegram Bots for Restaurant Operations",
    description:
      "Learn how Model Context Protocol (MCP) lets approved AI agents and Telegram bots surface live restaurant staffing, overtime, and labor insights safely.",
    excerpt:
      "Between supplier deliveries and dinner service, nobody wants another dashboard to log into. Making Restometry MCP-ready brings permission-scoped operational answers straight into Telegram and internal AI agents.",
    authorId: "nexo-conneqly",
    topicSlugs: ["ai-and-automation", "multi-branch-operations"],
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-09",
    readingTimeMinutes: 5,
    keywords: [
      "MCP restaurant software",
      "Telegram bot restaurant operations",
      "AI agent workforce management",
      "Model Context Protocol hospitality",
    ],
    coverImage: telegramOwnerBriefingImg,
    coverAlt: "Restaurant owner reviewing a quick store status update on a smartphone before evening service",
    relatedSolutionHref: "/#mcp-ready",
    relatedSolutionLabel: "Telegram & AI assistant support",
    sections: [
      {
        heading: "Operators live in messaging apps, not back-office dashboards",
        paragraphs: [
          "Anyone who has spent years in quick-service restaurant technology or multi-branch logistics knows the same truth: software fails when it demands ten browser clicks from people who are standing on an active floor.",
          "Most restaurant owners, area managers, and store leads already coordinate urgent shift swaps, branch openings, and daily sales updates inside chat apps like Telegram. Expecting them to open a desktop BI dashboard every afternoon to spot overtime drift creates friction that guarantees low adoption.",
        ],
      },
      {
        heading: "What an MCP-ready workforce platform enables",
        paragraphs: [
          "Model Context Protocol (MCP) provides a clean, standardized way for approved AI assistants and automated bots to read structured operational context and trigger permission-scoped workflows without brittle screen-scraping or custom glue code.",
          "With an MCP-ready Restometry platform in development, restaurant groups can connect their own internal AI agents or Telegram bots to handle real operational questions in seconds:",
        ],
        bullets: [
          "Morning readiness checks: ask a Telegram bot which branches have unfilled shifts or late clock-ins before lunch opens.",
          "Overtime intervention: receive structured alerts when a store's closing team trends past scheduled hours, and inspect details immediately.",
          "Multi-branch owner briefings: ask an AI assistant to compare planned versus actual labor percentage across all branches for the week.",
          "Cutoff approval readiness: check which branch managers still have unreviewed attendance exceptions before payroll runs.",
        ],
      },
      {
        heading: "Guardrails first: role-scoped access and full audit trails",
        paragraphs: [
          "Operational automation only builds trust when permissions are strict. An MCP integration for payroll and workforce data cannot be an open free-for-all.",
          "Restometry is designing MCP tool boundaries around explicit branch-level permissions, separation between read-only queries and approval actions, and complete audit trails showing who approved every change and through which channel.",
        ],
      },
    ],
  },
];

export const ARTICLES_BY_SLUG: ReadonlyMap<string, Article> = new Map(
  ARTICLES.map((article) => [article.slug, article]),
);

export function getArticleAuthor(authorId?: string): ArticleAuthor {
  if (authorId && ARTICLE_AUTHORS[authorId]) {
    return ARTICLE_AUTHORS[authorId];
  }
  return ARTICLE_AUTHORS[DEFAULT_ARTICLE_AUTHOR_ID];
}

export const MIN_INDEXABLE_TOPIC_ARTICLES = 3;

export function getArticlesByTopic(topicSlug: string): ReadonlyArray<Article> {
  return ARTICLES.filter((article) => article.topicSlugs.includes(topicSlug));
}

export function isIndexableTopic(topicSlug: string): boolean {
  return getArticlesByTopic(topicSlug).length >= MIN_INDEXABLE_TOPIC_ARTICLES;
}

export function getLatestArticleUpdatedAt(
  articles: ReadonlyArray<Article> = ARTICLES,
): Date {
  const latestTimestamp = articles.reduce((latest, article) => {
    const parsed = Date.parse(article.updatedAt);
    return Number.isFinite(parsed) && parsed > latest ? parsed : latest;
  }, 0);
  return new Date(latestTimestamp || Date.parse("2026-12-10T00:00:00.000Z"));
}

export function formatArticleDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
