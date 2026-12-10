"use client";

import { Bot, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";

type ScenarioId = "labor" | "overtime" | "reliever";

interface McpScenario {
  id: ScenarioId;
  label: string;
  channel: string;
  userPrompt: string;
  mcpToolCall: string;
  botSummary: string;
  botRows: ReadonlyArray<{ label: string; value: string; alert?: boolean }>;
  followUpHint: string;
}

const SCENARIOS: ReadonlyArray<McpScenario> = [
  {
    id: "labor",
    label: "Daily Labor Check",
    channel: "Telegram Owner Bot",
    userPrompt: "How is labor looking across all 3 branches today?",
    mcpToolCall: "Connected via MCP | Checking today's branch labor status",
    botSummary: "All-branch snapshot as of 18:15 PHT (sample data):",
    botRows: [
      { label: "BGC Flagship", value: "25.1% labor (18/18 clocked in)" },
      { label: "Makati Salcedo", value: "24.2% labor (12/13 clocked in)" },
      { label: "Ortigas East", value: "27.8% labor (2 OT flags)", alert: true },
    ],
    followUpHint: "Reply 'review ortigas' to inspect closing shift logs.",
  },
  {
    id: "overtime",
    label: "Overtime Review",
    channel: "Telegram Ops Alert",
    userPrompt: "Show unapproved overtime flags before cutoff closes.",
    mcpToolCall: "Connected via MCP | Checking pending overtime exceptions",
    botSummary: "2 closing overtime exceptions awaiting manager review:",
    botRows: [
      { label: "A. Mendoza (Sous Chef, Ortigas)", value: "+1.5 hrs past 19:00", alert: true },
      { label: "T. Garcia (Server, Ortigas)", value: "+1.0 hr past 20:30", alert: true },
      { label: "Impact if approved", value: "+PHP 1,420 to Ortigas cutoff" },
    ],
    followUpHint: "Permission-scoped managers can approve or request justification with full audit log.",
  },
  {
    id: "reliever",
    label: "Reliever Coverage",
    channel: "Internal AI Agent via MCP",
    userPrompt: "Which cross-branch relievers are covering dinner tonight?",
    mcpToolCall: "Connected via MCP | Checking tonight's reliever roster",
    botSummary: "1 active cross-branch reliever assignment tonight:",
    botRows: [
      { label: "J. Bautista (Server)", value: "Home: Makati -> Working: BGC" },
      { label: "Shift Window", value: "14:00 - 23:00 (Clocked in 13:54)" },
      { label: "Payroll Cost Attribution", value: "Charged to BGC Flagship" },
    ],
    followUpHint: "No manual spreadsheet edits needed on cutoff day.",
  },
];

export function McpAgentPreview() {
  const [activeId, setActiveId] = useState<ScenarioId>("labor");
  const scenario = SCENARIOS.find((item) => item.id === activeId) ?? SCENARIOS[0];

  return (
    <div
      className="overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-white"
      style={{ boxShadow: "var(--shadow-card)" }}
      aria-label="Restometry MCP and Telegram bot conceptual integration preview"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--brand-navy-deep)] px-4 py-3 text-white sm:px-5">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-white" aria-hidden="true" />
          <span className="text-xs font-semibold">{scenario.channel}</span>
        </div>
        <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/90">
          Concept Preview | Planned MCP
        </span>
      </div>

      {/* Scenario Switcher */}
      <div
        className="flex flex-wrap gap-1.5 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 sm:px-5"
        role="tablist"
        aria-label="Sample MCP agent and Telegram queries"
      >
        {SCENARIOS.map((item) => {
          const active = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(item.id)}
              className={`btn-tactile rounded-md px-2.5 py-1 text-xs font-semibold ${
                active
                  ? "bg-[var(--brand-navy)] text-white"
                  : "border border-[var(--border-hairline)] bg-white text-[var(--brand-slate)] hover:border-[var(--brand-navy)]/40 hover:text-[var(--brand-navy-deep)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Conversation Body */}
      <div className="space-y-4 p-4 sm:p-5">
        {/* User message */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-lg bg-[var(--brand-navy)] px-3.5 py-2.5 text-xs leading-relaxed text-white">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/70">
              <Send className="h-3 w-3" aria-hidden="true" />
              Restaurant Owner
            </p>
            <p className="mt-1 font-medium">{scenario.userPrompt}</p>
          </div>
        </div>

        {/* Plain-English MCP connection status */}
        <div className="flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-page)] px-3 py-2 text-xs font-medium text-[var(--brand-muted)]">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--brand-red)]" aria-hidden="true" />
          <span>{scenario.mcpToolCall}</span>
        </div>

        {/* Agent reply */}
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4">
          <p className="text-xs font-semibold text-[var(--brand-navy-deep)]">
            {scenario.botSummary}
          </p>
          <dl className="mt-3 divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-white">
            {scenario.botRows.map((row) => (
              <div
                key={row.label}
                className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs ${
                  row.alert ? "bg-[var(--brand-red-soft)]" : "bg-white"
                }`}
              >
                <dt className="font-medium text-[var(--brand-navy)]">{row.label}</dt>
                <dd
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    row.alert ? "text-[var(--brand-red)]" : "text-[var(--brand-navy-deep)]"
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] text-[var(--brand-slate)]">{scenario.followUpHint}</p>
        </div>
      </div>

      {/* Security & Honest Disclosure Footer */}
      <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-page)] px-4 py-2.5 text-[11px] text-[var(--brand-muted)] sm:px-5">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--brand-navy)]" aria-hidden="true" />
        <span>
          Planned MCP support keeps branch permissions strict and logs every approved action.
        </span>
      </div>
    </div>
  );
}
