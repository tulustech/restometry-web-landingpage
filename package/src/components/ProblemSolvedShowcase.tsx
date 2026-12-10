"use client";

import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface OperationalMoment {
  id: string;
  moment: string;
  shortLabel: string;
  problemTitle: string;
  todayPain: string;
  todayConsequences: ReadonlyArray<string>;
  solvedTitle: string;
  solvedVision: string;
  solvedSnapshotLabel: string;
  solvedMetrics: ReadonlyArray<{ label: string; value: string; status?: "ok" | "flag" }>;
  relatedSolutionHref: string;
  relatedSolutionLabel: string;
}

const MOMENTS: ReadonlyArray<OperationalMoment> = [
  {
    id: "sunday-roster",
    moment: "Sunday Night: Planning Next Week's Roster",
    shortLabel: "Sunday Roster",
    problemTitle: "Building shifts blind in Excel",
    todayPain:
      "Branch managers copy last week's spreadsheet late at night, guess peak kitchen and dining overlap, and text another store for a reliever without knowing what the roster actually costs.",
    todayConsequences: [
      "Overstaffed slow weekday afternoons quietly drain margin",
      "Cross-branch reliever shifts disappear into chat threads",
      "No view of projected labor % before schedules are posted",
    ],
    solvedTitle: "Cost-aware schedules before service starts",
    solvedVision:
      "Managers build shifts by role against expected daily demand, see projected labor cost percentage live, and log cross-branch relievers cleanly to the branch they cover.",
    solvedSnapshotLabel: "Concept Preview | BGC Flagship Next-Week Roster",
    solvedMetrics: [
      { label: "Projected Weekly Sales", value: "PHP 1,180,000" },
      { label: "Scheduled Labor Cost", value: "25.1% (Target 26.0%)", status: "ok" },
      { label: "Cross-Branch Relievers Logged", value: "2 shifts (Makati -> BGC)", status: "ok" },
    ],
    relatedSolutionHref: "/waitlist?interest=employee-scheduling",
    relatedSolutionLabel: "Join waitlist for scheduling",
  },
  {
    id: "midweek-overtime",
    moment: "Thursday Closing: Catching Overtime Drift",
    shortLabel: "Overtime Drift",
    problemTitle: "Unplanned overtime discovered two weeks late",
    todayPain:
      "Early clock-ins and slow closing handovers add 30 minutes across dozens of shifts. Nobody catches it until HR exports biometric files during cutoff week, when the payroll cost is already locked in.",
    todayConsequences: [
      "Silent overtime creep across closing teams",
      "Forgotten clock-outs investigated two weeks after the shift",
      "No manager accountability on shift-by-shift exceptions",
    ],
    solvedTitle: "Same-day attendance exception review",
    solvedVision:
      "Actual clock logs are matched directly against posted shifts. Managers spend two minutes reviewing flagged late clock-outs and missing punches while the shift is still fresh.",
    solvedSnapshotLabel: "Concept Preview | Daily Exception Queue (3 Branches)",
    solvedMetrics: [
      { label: "Shifts Matched to Schedule", value: "40 / 42 on plan", status: "ok" },
      { label: "Unapproved Closing OT", value: "2 flags at Ortigas", status: "flag" },
      { label: "Manager Sign-Off Status", value: "Resolved same day", status: "ok" },
    ],
    relatedSolutionHref: "/waitlist?interest=time-and-attendance",
    relatedSolutionLabel: "Join waitlist for timekeeping",
  },
  {
    id: "cutoff-payroll",
    moment: "Cutoff Day: Payroll & Service Charge",
    shortLabel: "Cutoff & Service Charge",
    problemTitle: "Two-day spreadsheet fire drills every 15th and 30th",
    todayPain:
      "HR chases branch logs, checks Philippine holiday and night differential formulas by hand, and calculates service charge shares in a separate spreadsheet. One formula mistake sparks payday disputes.",
    todayConsequences: [
      "Hours lost reconciling raw biometric files across stores",
      "Service charge pools disconnected from real attendance",
      "Staff questioning how their payout and shares were computed",
    ],
    solvedTitle: "Verified hours flowing straight into cutoff drafts",
    solvedVision:
      "Approved branch attendance and collected service charge pools feed directly into structured payroll preparation, manager approvals, and clear itemized employee payslips.",
    solvedSnapshotLabel: "Concept Preview | Semi-Monthly Cutoff (May 1-15)",
    solvedMetrics: [
      { label: "Consolidated Branch Hours", value: "3,420 regular / 118 OT", status: "ok" },
      { label: "Service Charge Pool Linked", value: "PHP 94,600 (42 staff)", status: "ok" },
      { label: "Approval Trail", value: "Branch -> HR -> Finance", status: "ok" },
    ],
    relatedSolutionHref: "/restaurant-payroll-software-philippines",
    relatedSolutionLabel: "Philippines Restaurant Payroll",
  },
  {
    id: "monday-owner-view",
    moment: "Monday Morning: Multi-Branch Owner Control",
    shortLabel: "Owner Visibility",
    problemTitle: "Waiting for month-end accounting to see labor %",
    todayPain:
      "Owners run multiple branches without an apples-to-apples view of which store kept labor disciplined and which store let overtime slip until the monthly P&L arrives weeks later.",
    todayConsequences: [
      "Slow feedback loop between store sales and labor spending",
      "Shared staff costs misattributed to the wrong branch P&L",
      "Opening new branches multiplies back-office headaches",
    ],
    solvedTitle: "Calm, branch-by-branch labor clarity every week",
    solvedVision:
      "Owners and ops directors see planned versus actual labor percentage per branch side by side, or ask their connected Telegram bot or AI agent for an instant briefing.",
    solvedSnapshotLabel: "Concept Preview | Weekly Multi-Branch Labor Pulse",
    solvedMetrics: [
      { label: "BGC Flagship", value: "25.1% actual vs 24.5% plan", status: "ok" },
      { label: "Makati Salcedo", value: "24.2% actual vs 25.0% plan", status: "ok" },
      { label: "Ortigas East", value: "27.8% actual (+1.8% OT drift)", status: "flag" },
    ],
    relatedSolutionHref: "/waitlist?interest=multi-branch-workforce-management",
    relatedSolutionLabel: "Join waitlist for multi-branch",
  },
];

export function ProblemSolvedShowcase() {
  const [activeId, setActiveId] = useState<string>(MOMENTS[0].id);
  const current = MOMENTS.find((item) => item.id === activeId) ?? MOMENTS[0];

  return (
    <div className="mt-10">
      {/* Moment Selector Tabs */}
      <div
        role="tablist"
        aria-label="Compare today's manual restaurant workflow against the solved state"
        className="flex flex-wrap gap-2"
      >
        {MOMENTS.map((moment) => {
          const active = moment.id === current.id;
          return (
            <button
              key={moment.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(moment.id)}
              className={`btn-tactile rounded-lg px-4 py-2.5 text-sm font-semibold ${
                active
                  ? "bg-[var(--brand-navy-deep)] text-white"
                  : "border border-[var(--border-strong)] bg-white text-[var(--brand-navy)] hover:border-[var(--brand-navy)] hover:text-[var(--brand-navy-deep)]"
              }`}
            >
              {moment.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Today vs Solved Panel */}
      <div className="mt-6 overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-white">
        <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-page)] px-6 py-4">
          <h3 className="text-base font-bold text-[var(--brand-navy-deep)] sm:text-lg">
            {current.moment}
          </h3>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: Today's Pain */}
          <div className="p-6 sm:p-7 lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-md border-l-2 border-[var(--brand-red)] bg-[var(--brand-red-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-navy-deep)]">
              <AlertTriangle className="h-3.5 w-3.5 text-[var(--brand-red)]" aria-hidden="true" />
              <span>Today (Fragmented Spreadsheets)</span>
            </div>

            <h4 className="mt-4 text-lg font-bold text-[var(--brand-navy-deep)]">
              {current.problemTitle}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
              {current.todayPain}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
              {current.todayConsequences.map((consequence) => (
                <li
                  key={consequence}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--brand-slate)]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-red)]"
                  />
                  <span>{consequence}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: What Solved Looks Like */}
          <div className="bg-[var(--surface-subtle)]/70 p-6 sm:p-7 lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-success-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-navy-deep)]">
              <CheckCircle2
                className="h-3.5 w-3.5 text-[var(--brand-success)]"
                aria-hidden="true"
              />
              <span>When Solved With Restometry (Planned)</span>
            </div>

            <h4 className="mt-4 text-lg font-bold text-[var(--brand-navy-deep)]">
              {current.solvedTitle}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-slate)]">
              {current.solvedVision}
            </p>

            {/* Concrete Illustrative Outcome Snapshot */}
            <div className="mt-5 overflow-hidden rounded-lg border border-[var(--border-strong)] bg-white">
              <div className="bg-[var(--brand-navy-deep)] px-4 py-2 font-mono text-[11px] font-medium text-white/90">
                {current.solvedSnapshotLabel}
              </div>
              <dl className="divide-y divide-[var(--border-hairline)]">
                {current.solvedMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs ${
                      metric.status === "flag" ? "bg-[var(--brand-red-soft)]" : "bg-white"
                    }`}
                  >
                    <dt className="font-medium text-[var(--brand-slate)]">{metric.label}</dt>
                    <dd
                      className={`font-mono font-semibold tabular-nums ${
                        metric.status === "flag"
                          ? "text-[var(--brand-red)]"
                          : "text-[var(--brand-navy-deep)]"
                      }`}
                    >
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-[11px] text-[var(--brand-muted)]">
                Illustrative sample workflow in active development.
              </span>
              <Link
                href={current.relatedSolutionHref}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-navy-deep)] hover:text-[var(--brand-red)]"
              >
                {current.relatedSolutionLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
