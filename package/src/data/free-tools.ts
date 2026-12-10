export interface PlannedFreeTool {
  slug: string;
  name: string;
  targetKeyword: string;
  summary: string;
  whatItEstimates: string;
  regulatoryNote?: string;
  relatedSolutionHref: string;
  relatedSolutionLabel: string;
  featureInterestKey: string;
}

export const PLANNED_FREE_TOOLS: ReadonlyArray<PlannedFreeTool> = [
  {
    slug: "labor-cost-calculator",
    name: "Restaurant Labor Cost Calculator",
    targetKeyword: "restaurant labor cost calculator",
    summary:
      "Calculate labor cost as a percentage of restaurant sales by shift, week, or month, including regular wages, overtime, and payroll overhead.",
    whatItEstimates: "Labor cost percentage, hourly labor burn, and variance against branch target.",
    relatedSolutionHref: "/#before-after",
    relatedSolutionLabel: "See What Solved Looks Like",
    featureInterestKey: "labor-cost-intelligence",
  },
  {
    slug: "manpower-requirements-calculator",
    name: "Restaurant Manpower Requirements Calculator",
    targetKeyword: "restaurant manpower requirements calculator",
    summary:
      "Estimate required kitchen, bar, and dining headcount based on seating capacity, service windows, expected guest covers, and operating hours.",
    whatItEstimates: "Recommended headcount per role across opening, peak, and closing windows.",
    relatedSolutionHref: "/#before-after",
    relatedSolutionLabel: "See What Solved Looks Like",
    featureInterestKey: "workforce-planning",
  },
  {
    slug: "service-charge-calculator",
    name: "Restaurant Service Charge Calculator",
    targetKeyword: "restaurant service charge calculator",
    summary:
      "Model period service charge pools and individual employee shares based on attendance records and eligible team coverage.",
    whatItEstimates: "Per-employee service charge share and branch pool summary.",
    regulatoryNote:
      "Philippine service charge distribution rules and DOLE guidelines are being verified prior to public release.",
    relatedSolutionHref: "/restaurant-payroll-software-philippines",
    relatedSolutionLabel: "Philippines Payroll Overview",
    featureInterestKey: "service-charge-management",
  },
  {
    slug: "overtime-calculator",
    name: "Restaurant Overtime Calculator",
    targetKeyword: "restaurant overtime calculator",
    summary:
      "Estimate the true cost of shift extensions, rest-day overtime, night differentials, and holiday overtime before approving extra hours.",
    whatItEstimates: "Regular vs. overtime pay impact and branch margin effect.",
    regulatoryNote:
      "Philippine Labor Code overtime, holiday, and night-shift multipliers are being verified before publishing.",
    relatedSolutionHref: "/#before-after",
    relatedSolutionLabel: "See What Solved Looks Like",
    featureInterestKey: "time-and-attendance",
  },
  {
    slug: "payroll-calculator",
    name: "Restaurant Payroll Calculator",
    targetKeyword: "restaurant payroll calculator",
    summary:
      "Preview semi-monthly restaurant pay estimates across daily-paid and monthly-paid staff, overtime, and statutory contribution tables.",
    whatItEstimates: "Estimated gross pay, statutory deductions, and employer payroll cost.",
    regulatoryNote:
      "Current Philippine statutory tables (SSS, PhilHealth, Pag-IBIG, and withholding tax) will be validated prior to publication.",
    relatedSolutionHref: "/restaurant-payroll-software-philippines",
    relatedSolutionLabel: "Philippines Restaurant Payroll",
    featureInterestKey: "payroll-management",
  },
  {
    slug: "prime-cost-calculator",
    name: "Restaurant Prime Cost Calculator",
    targetKeyword: "restaurant prime cost calculator",
    summary:
      "Combine food and beverage cost of goods sold with total restaurant labor cost to track your core controllable prime cost percentage.",
    whatItEstimates: "Total prime cost, prime cost percentage of sales, and labor share of prime cost.",
    relatedSolutionHref: "/#before-after",
    relatedSolutionLabel: "See What Solved Looks Like",
    featureInterestKey: "labor-cost-intelligence",
  },
];
