"use client";

import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  FastForward,
  Package,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type ChatPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

interface TypingState {
  actor: "agent" | "chef";
  label: string;
}

const MAX_PHASE: ChatPhase = 11;

export function AgenticHeroPreview() {
  const [phase, setPhase] = useState<ChatPhase>(1);
  const [typing, setTyping] = useState<TypingState | null>({
    actor: "agent",
    label: "Nexo preparing morning briefing",
  });
  const [runId, setRunId] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const frame = window.requestAnimationFrame(() => {
        setPhase(MAX_PHASE);
        setTyping(null);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const timers: number[] = [];

    const startFrame = window.requestAnimationFrame(() => {
      setPhase(0);
      setTyping({ actor: "agent", label: "Nexo compiling yesterday's report" });
    });

    const schedule: Array<{
      delayMs: number;
      nextPhase: ChatPhase;
      nextTyping: TypingState | null;
    }> = [
      {
        delayMs: 650,
        nextPhase: 1,
        nextTyping: { actor: "agent", label: "Nexo checking nearby weekend events" },
      },
      {
        delayMs: 2900,
        nextPhase: 2,
        nextTyping: { actor: "agent", label: "Nexo calculating manning & prep" },
      },
      {
        delayMs: 5100,
        nextPhase: 3,
        nextTyping: { actor: "chef", label: "Head Chef replying" },
      },
      {
        delayMs: 7800,
        nextPhase: 4,
        nextTyping: { actor: "agent", label: "Nexo checking nearby branch rosters" },
      },
      {
        delayMs: 10000,
        nextPhase: 5,
        nextTyping: { actor: "chef", label: "Head Chef replying" },
      },
      {
        delayMs: 12800,
        nextPhase: 6,
        nextTyping: { actor: "agent", label: "Nexo drafting roster & prep queue" },
      },
      {
        delayMs: 15100,
        nextPhase: 7,
        nextTyping: { actor: "chef", label: "Head Chef replying" },
      },
      {
        delayMs: 17900,
        nextPhase: 8,
        nextTyping: { actor: "agent", label: "Nexo logging OT approval & shift tweak" },
      },
      {
        delayMs: 20100,
        nextPhase: 9,
        nextTyping: { actor: "chef", label: "Head Chef replying" },
      },
      {
        delayMs: 22400,
        nextPhase: 10,
        nextTyping: { actor: "agent", label: "Nexo scheduling Saturday check-in" },
      },
      {
        delayMs: 24000,
        nextPhase: 11,
        nextTyping: null,
      },
    ];

    for (const item of schedule) {
      timers.push(
        window.setTimeout(() => {
          setPhase(item.nextPhase);
          setTyping(item.nextTyping);
        }, item.delayMs),
      );
    }

    return () => {
      window.cancelAnimationFrame(startFrame);
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [runId]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [phase, typing]);

  function handleReplay() {
    setRunId((current) => current + 1);
  }

  function handleShowAll() {
    setPhase(MAX_PHASE);
    setTyping(null);
  }

  return (
    <div
      className="overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-white"
      style={{ boxShadow: "var(--shadow-preview)" }}
      aria-label="Simulated Nexo assistant conversation with a Head Chef"
    >
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--brand-navy-deep)] px-4 py-3 text-white sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
            <Image
              src="/assets/conneqly-logo-mark.webp"
              alt="Nexo avatar"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
          </span>
          <div>
            <p className="text-xs font-semibold leading-tight text-white">Nexo</p>
            <p className="text-[11px] leading-tight text-white/75">
              Downtown Branch | Daily Briefing &amp; Surge Advisory
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10.5px] font-medium text-white/90">
            Concept Preview
          </span>
          {phase < MAX_PHASE ? (
            <button
              type="button"
              onClick={handleShowAll}
              aria-label="Show full conversation"
              className="btn-tactile inline-flex h-7 items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 text-[11px] font-semibold text-white hover:bg-white/20"
            >
              <FastForward className="h-3 w-3" aria-hidden="true" />
              <span>Full chat</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay chat simulation"
              className="btn-tactile inline-flex h-7 items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 text-[11px] font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          )}
        </div>
      </div>

      {/* Fixed-Height Chat Viewport (Zero CLS) */}
      <div
        ref={scrollContainerRef}
        className="h-[465px] space-y-3.5 overflow-y-auto bg-[var(--surface-page)] p-4 sm:p-5"
        aria-live="polite"
      >
        <div className="text-center">
          <span className="inline-block rounded-md bg-[var(--surface-tint)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--brand-muted)]">
            Thursday, 08:30 AM | Morning Operations Briefing
          </span>
        </div>

        {/* Turn 1: Yesterday's Operations Morning Briefing Report */}
        {phase >= 1 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white text-[var(--brand-navy-deep)]">
              <ClipboardCheck className="h-3.5 w-3.5 text-[var(--brand-navy)]" aria-hidden="true" />
            </span>
            <div className="w-full max-w-[88%] rounded-lg border border-[var(--border-strong)] bg-white p-3.5 text-xs text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Good morning, Chef. Here is your briefing from Wednesday&apos;s service:
              </p>

              <dl className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-md bg-[var(--surface-subtle)] px-2.5 py-2">
                  <dt className="text-[10px] font-medium text-[var(--brand-muted)]">
                    Dinner &amp; Lunch Covers
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-[var(--brand-navy-deep)]">
                    214 (+6% vs avg)
                  </dd>
                </div>
                <div className="rounded-md bg-[var(--surface-subtle)] px-2.5 py-2">
                  <dt className="text-[10px] font-medium text-[var(--brand-muted)]">
                    Actual Labor Cost
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-[var(--brand-success)]">
                    24.8% (Target 26%)
                  </dd>
                </div>
              </dl>

              <ul className="mt-2.5 space-y-1 text-[11px] leading-relaxed text-[var(--brand-slate)]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-red)]" />
                  <span>
                    <strong className="font-semibold text-[var(--brand-navy-deep)]">
                      1 OT exception:
                    </strong>{" "}
                    Closing dish station stayed +35 min past schedule (pending review).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-navy)]" />
                  <span>
                    <strong className="font-semibold text-[var(--brand-navy-deep)]">
                      Kitchen note:
                    </strong>{" "}
                    Attendance was 17/18 on time; signature grilled platter sold out at 9:15 PM.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        ) : null}

        {/* Turn 2: Proactive Nearby Celebration & Surge Alert */}
        {phase >= 2 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white text-[var(--brand-navy-deep)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-red)]" aria-hidden="true" />
            </span>
            <div className="max-w-[88%] rounded-lg border border-[var(--border-hairline)] bg-white p-3.5 text-xs leading-relaxed text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Also flagging a major weekend surge for Saturday.
              </p>
              <p className="mt-1.5 text-[var(--brand-slate)]">
                The{" "}
                <strong className="font-semibold text-[var(--brand-navy-deep)]">
                  Annual City Waterfront Festival &amp; Fireworks
                </strong>{" "}
                is scheduled 300m away (5:00 PM - 11:00 PM). During last year&apos;s festival
                weekend, dinner covers jumped{" "}
                <strong className="font-mono font-semibold text-[var(--brand-red)]">+38%</strong>{" "}
                between 6:30 PM and 9:30 PM.
              </p>
            </div>
          </div>
        ) : null}

        {/* Turn 3: Historical Manning & Inventory Recommendation */}
        {phase >= 3 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-white p-0.5">
              <Image
                src="/assets/conneqly-logo-mark.webp"
                alt=""
                width={22}
                height={22}
                className="h-5 w-5 object-contain"
              />
            </span>
            <div className="w-full max-w-[88%] rounded-lg border border-[var(--border-strong)] bg-white p-3.5 text-xs text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Recommended Saturday prep based on prior festival sales:
              </p>

              <div className="mt-2.5 space-y-2">
                <div className="flex items-start gap-2 rounded-md bg-[var(--surface-subtle)] p-2.5">
                  <Users
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-red)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[var(--brand-navy-deep)]">
                      Manning Adjustment (5:00 PM - 11:00 PM)
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--brand-slate)]">
                      Add 2 Line Cooks + 1 Dishwasher. Keeps projected Saturday labor at{" "}
                      <span className="font-mono font-semibold text-[var(--brand-navy-deep)]">
                        25.4%
                      </span>{" "}
                      (target 26.0%).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-md bg-[var(--surface-subtle)] p-2.5">
                  <Package
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-navy)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[var(--brand-navy-deep)]">
                      Expected Inventory &amp; Prep Buffer
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--brand-slate)]">
                      Prep +35% grill proteins, +40% house sauces and sides, and bump Friday
                      produce delivery by +25% to avoid mid-rush 86s.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Turn 4: Chef asks about overtime & cross-branch relievers */}
        {phase >= 4 ? (
          <div className="chat-msg-enter flex items-start justify-end gap-2.5">
            <div className="max-w-[82%] rounded-lg bg-[var(--brand-navy)] px-3.5 py-2.5 text-xs leading-relaxed text-white">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
                <ChefHat className="h-3 w-3" aria-hidden="true" />
                Head Chef
              </p>
              <p className="mt-1 font-medium">
                Wait, if we add two line cooks on Saturday night, won&apos;t our regulars hit
                overtime before closing? Who is available from nearby branches?
              </p>
            </div>
          </div>
        ) : null}

        {/* Turn 5: Agent checks nearby branches and eliminates OT via shift stagger */}
        {phase >= 5 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-white p-0.5">
              <Image
                src="/assets/conneqly-logo-mark.webp"
                alt=""
                width={22}
                height={22}
                className="h-5 w-5 object-contain"
              />
            </span>
            <div className="max-w-[88%] rounded-lg border border-[var(--border-hairline)] bg-white p-3.5 text-xs leading-relaxed text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Checked nearby outlets. Two cooks are off Saturday and under 38 weekly hours:
              </p>
              <p className="mt-1.5 text-[var(--brand-slate)]">
                Pulling 1 reliever from Uptown Branch and staggering two Downtown regulars to a
                3:00 PM start avoids overtime completely and brings projected Saturday labor down to{" "}
                <strong className="font-mono font-semibold text-[var(--brand-navy-deep)]">
                  25.1%
                </strong>
                .
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10.5px] font-semibold">
                <span className="rounded-md bg-[var(--brand-success-soft)] px-2 py-0.5 text-[var(--brand-navy-deep)]">
                  0 hrs projected OT
                </span>
                <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--brand-navy)]">
                  Cost billed to Downtown
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Turn 6: Chef approves staffing + adds supplier cutoff instruction */}
        {phase >= 6 ? (
          <div className="chat-msg-enter flex items-start justify-end gap-2.5">
            <div className="max-w-[82%] rounded-lg bg-[var(--brand-navy)] px-3.5 py-2.5 text-xs leading-relaxed text-white">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
                <ChefHat className="h-3 w-3" aria-hidden="true" />
                Head Chef
              </p>
              <p className="mt-1 font-medium">
                That works. Pull the Uptown line cook, add the extra dishwasher, and stagger the
                3:00 PM starts. Also flag the protein bump before our 2:00 PM supplier cutoff today.
              </p>
            </div>
          </div>
        ) : null}

        {/* Turn 7: Agent prepares roster, supplier note, prep list, and payroll link */}
        {phase >= 7 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-success-soft)] text-[var(--brand-success)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="max-w-[88%] rounded-lg border-l-[3px] border-[var(--brand-success)] bg-white p-3.5 text-xs leading-relaxed text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Done, Chef. Everything is queued for quick approval:
              </p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-[var(--brand-slate)]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-success)]" />
                  <span>
                    Updated Saturday roster drafted (1 Uptown reliever + staggered 3:00 PM shifts,
                    billed to Downtown Branch)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-success)]" />
                  <span>
                    +35% protein top-up note drafted ahead of today&apos;s 2:00 PM supplier cutoff
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--brand-success)]" />
                  <span>
                    Friday morning prep quantities shared with kitchen lead and linked to cutoff
                    payroll tracking
                  </span>
                </li>
              </ul>
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10.5px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-success-soft)] px-2 py-0.5 text-[var(--brand-navy-deep)]">
                  <CalendarClock className="h-3 w-3 text-[var(--brand-success)]" aria-hidden="true" />
                  Roster Drafted
                </span>
                <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--brand-navy)]">
                  Supplier Flagged
                </span>
                <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--brand-navy)]">
                  Est. Labor 25.1%
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Turn 8: Chef resolves yesterday's dish OT & tweaks weekend closing shift */}
        {phase >= 8 ? (
          <div className="chat-msg-enter flex items-start justify-end gap-2.5">
            <div className="max-w-[82%] rounded-lg bg-[var(--brand-navy)] px-3.5 py-2.5 text-xs leading-relaxed text-white">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
                <ChefHat className="h-3 w-3" aria-hidden="true" />
                Head Chef
              </p>
              <p className="mt-1 font-medium">
                Also, approve yesterday&apos;s 35-minute dish station overtime since we had a late
                14-top table, and shift weekend closing dish start 30 minutes later.
              </p>
            </div>
          </div>
        ) : null}

        {/* Turn 9: Agent logs OT approval with audit trail & updates weekend template */}
        {phase >= 9 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-success-soft)] text-[var(--brand-success)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="max-w-[88%] rounded-lg border border-[var(--border-hairline)] bg-white p-3.5 text-xs leading-relaxed text-[var(--brand-navy)]">
              <p className="font-semibold text-[var(--brand-navy-deep)]">
                Logged and updated, Chef.
              </p>
              <p className="mt-1 text-[var(--brand-slate)]">
                Approved Wednesday&apos;s +35 min dish overtime for cutoff payroll with your
                late-table note, and adjusted weekend closing dish start from 1:30 PM to 2:00 PM so
                washdown finishes within regular hours.
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10.5px] font-semibold">
                <span className="rounded-md bg-[var(--brand-success-soft)] px-2 py-0.5 text-[var(--brand-navy-deep)]">
                  OT Approved (Audited)
                </span>
                <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--brand-navy)]">
                  Weekend Shift Updated
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Turn 10: Chef requests Saturday check-in */}
        {phase >= 10 ? (
          <div className="chat-msg-enter flex items-start justify-end gap-2.5">
            <div className="max-w-[82%] rounded-lg bg-[var(--brand-navy)] px-3.5 py-2.5 text-xs leading-relaxed text-white">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
                <ChefHat className="h-3 w-3" aria-hidden="true" />
                Head Chef
              </p>
              <p className="mt-1 font-medium">
                Perfect. Send me a 4:00 PM check-in on Saturday once the evening team clocks in.
              </p>
            </div>
          </div>
        ) : null}

        {/* Turn 11: Agent confirms scheduled check-in */}
        {phase >= 11 ? (
          <div className="chat-msg-enter flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-white text-[var(--brand-navy-deep)]">
              <BellRing className="h-3.5 w-3.5 text-[var(--brand-red)]" aria-hidden="true" />
            </span>
            <div className="max-w-[88%] rounded-lg border border-[var(--border-hairline)] bg-white px-3.5 py-2.5 text-xs text-[var(--brand-navy)]">
              <strong className="font-semibold text-[var(--brand-navy-deep)]">Scheduled:</strong>{" "}
              Saturday 4:00 PM attendance, reliever arrival, and prep readiness briefing. Have a
              smooth prep day, Chef.
            </div>
          </div>
        ) : null}

        {/* Typing Indicator */}
        {typing ? (
          <div
            className={`flex items-center gap-2 ${
              typing.actor === "chef" ? "justify-end" : "justify-start"
            }`}
            aria-label={typing.label}
          >
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-medium ${
                typing.actor === "chef"
                  ? "bg-[var(--brand-navy)]/15 text-[var(--brand-navy)]"
                  : "border border-[var(--border-hairline)] bg-white text-[var(--brand-muted)]"
              }`}
            >
              <span>{typing.label}</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-current" />
                <span className="typing-dot typing-dot-2 h-1.5 w-1.5 rounded-full bg-current" />
                <span className="typing-dot typing-dot-3 h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Honest Preview Disclosure Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2 text-[11px] text-[var(--brand-muted)] sm:px-5">
        <span>Simulated agentic workflow using illustrative historical event data.</span>
        <span className="font-mono text-[10.5px] font-medium text-[var(--brand-navy)]">
          {phase < MAX_PHASE ? `${phase}/${MAX_PHASE} messages` : "Completed"}
        </span>
      </div>
    </div>
  );
}
