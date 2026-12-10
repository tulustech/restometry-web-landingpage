export interface OperationalChallengeCluster {
  title: string;
  consequence: string;
  challenges: ReadonlyArray<string>;
}

export interface MultiBranchBenefit {
  title: string;
  detail: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const PROBLEM_CLUSTERS: ReadonlyArray<OperationalChallengeCluster> = [
  {
    title: "Scheduling friction before service starts",
    consequence:
      "Branch managers lose hours rebuilding rosters every week while still ending up short-handed during peak dinner rush or overstaffed on slow afternoons.",
    challenges: [
      "Complicated shift scheduling across kitchen and dining roles",
      "Employees working across multiple branches and reliever swaps",
    ],
  },
  {
    title: "Attendance leaks that drive up unplanned overtime",
    consequence:
      "When time logs live in separate files or biometric exports, late clock-outs and unapproved overtime only surface after payroll is already due.",
    challenges: [
      "Manual attendance consolidation from every store",
      "Unplanned overtime expenses eroding shift margins",
    ],
  },
  {
    title: "Cutoff week payroll pressure and staff distrust",
    consequence:
      "HR and payroll teams spend days checking formulas by hand. One missed holiday rate or service charge mistake creates employee disputes on payday.",
    challenges: [
      "Inaccurate payroll preparation under tight cutoff deadlines",
      "Service charge distribution calculations and transparency",
    ],
  },
  {
    title: "Labor costs discovered weeks too late",
    consequence:
      "Owners see total payroll on a monthly accounting report long after the shifts happened, with no clear link back to daily branch sales.",
    challenges: [
      "Limited visibility into actual labor costs by store",
      "Fragmented spreadsheets and repetitive administrative workflows",
    ],
  },
];

export const MULTI_BRANCH_BENEFITS: ReadonlyArray<MultiBranchBenefit> = [
  {
    title: "Centralized workforce visibility",
    detail: "See scheduled coverage, attendance exceptions, and staffing gaps across all stores from one view.",
  },
  {
    title: "Employee assignments across branches",
    detail: "Track relievers and shared team members accurately so hours and costs follow the branch they actually served.",
  },
  {
    title: "Consolidated attendance records",
    detail: "Eliminate chasing separate spreadsheets and store-level exports every cutoff week.",
  },
  {
    title: "Branch-level labor cost monitoring",
    detail: "Compare planned and actual labor costs per location to spot overtime drift early.",
  },
  {
    title: "Consistent payroll preparation",
    detail: "Apply unified pay rules, holiday policies, and cutoff calendars across every outlet.",
  },
  {
    title: "Standardized approval workflows",
    detail: "Give branch managers clear review steps before HR and finance finalize payroll.",
  },
];

export const FOUNDING_PROGRAM_BENEFITS: ReadonlyArray<string> = [
  "Priority waitlist access as upcoming modules enter testing",
  "Direct communication with the Restometry product team",
  "Personalized workforce and payroll workflow assessment",
  "Assisted onboarding when the product becomes available",
  "Preferential founding client pricing for participating groups",
  "Direct opportunity to influence product priorities and workflows",
];

export const HOMEPAGE_FAQS: ReadonlyArray<FaqItem> = [
  {
    question: "What is restaurant workforce management software?",
    answer:
      "Restaurant workforce management software connects staffing demand, shift scheduling, time and attendance tracking, and labor cost monitoring in one system built around food service operations, split shifts, peak windows, and multi-branch teams.",
  },
  {
    question: "What is restaurant payroll software?",
    answer:
      "Restaurant payroll software prepares compensation using actual shift attendance, overtime approvals, holiday rules, and hospitality-specific items such as service charge pools and cross-branch assignments, reducing manual spreadsheet recalculation every cutoff.",
  },
  {
    question: "How does Restometry differ from traditional payroll software?",
    answer:
      "Traditional payroll systems focus on fixed office schedules and treat payroll as an isolated back-office task. Restometry is being designed specifically for restaurants, connecting daily staffing plans, shift rosters, relievers, attendance exceptions, service charge distribution, and labor cost visibility in one workflow.",
  },
  {
    question: "Is Restometry designed for multi-branch restaurants?",
    answer:
      "Yes. Multi-branch visibility is a core design focus, including centralized attendance consolidation, cross-branch reliever tracking, standardized approval steps, and branch-level labor cost comparisons for restaurant groups and franchise operators.",
  },
  {
    question: "Will Restometry support service charge management?",
    answer:
      "Service charge computation, distribution tracking, and transparent employee breakdowns are planned core capabilities. We are designing these workflows around real restaurant practices and applicable local regulations before general release.",
  },
  {
    question: "Will Restometry support Philippine payroll requirements?",
    answer:
      "Restometry is initially prioritizing Philippine restaurant operators while keeping its architecture suitable for international expansion. Planned payroll preparation workflows are being designed to accommodate local cutoff structures, statutory contributions, overtime and holiday rules, and service charge distribution.",
  },
  {
    question: "Do I need to replace my existing POS system?",
    answer:
      "No. Restometry is not a POS system. It is being built to work alongside your existing point-of-sale setup rather than forcing your restaurant team to replace registers or overhaul floor operations.",
  },
  {
    question: "Is Restometry currently available?",
    answer:
      "Restometry is currently in its early validation and product development stage. Features described on this website represent planned capabilities in development, and we are inviting founding restaurant operators to help shape the first release.",
  },
  {
    question: "Will Restometry be a paid subscription?",
    answer:
      "Yes. Restometry is being built as a paid B2B software solution for serious restaurant businesses, not a permanently free product. Participants in the Founding Restaurant Program will receive preferential founding client pricing when the product launches.",
  },
  {
    question: "Will Restometry support MCP, AI agents, and Telegram bots?",
    answer:
      "Yes. Restometry is being architected to be MCP-ready (Model Context Protocol) so approved AI agents and Telegram bots can query branch labor percentages, attendance exceptions, shift coverage, and cutoff readiness under strict role-based permissions and audit trails.",
  },
  {
    question: "How can I join the Founding Restaurant Program?",
    answer:
      "Join the waitlist on this page or at /waitlist with your restaurant profile, feature priorities, and pilot interest. Our team reviews every waitlist submission and reaches out to qualified operators for workflow discovery and founding client onboarding.",
  },
];
