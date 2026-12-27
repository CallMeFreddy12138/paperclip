import type { RoutineDetail, RoutineTrigger } from "@paperclipai/shared";
import { describeSchedule } from "@/components/ScheduleEditor";
import { t } from "@/i18n";

export type RoutineAutomationState = "active" | "paused" | "draft" | "archived";

/** A routine without a default agent cannot run automatically, whatever its saved status. */
export function routineAutomationState(routine: Pick<RoutineDetail, "status" | "assigneeAgentId">): RoutineAutomationState {
  if (routine.status === "archived") return "archived";
  if (!routine.assigneeAgentId) return "draft";
  return routine.status === "active" ? "active" : "paused";
}

export const ROUTINE_STATE_LABELS: Record<RoutineAutomationState, string> = {
  active: t("routineSummary.stateActive", { defaultValue: "Active" }),
  paused: t("routineSummary.statePaused", { defaultValue: "Paused" }),
  draft: t("routineSummary.stateDraft", { defaultValue: "Draft" }),
  archived: t("routineSummary.stateArchived", { defaultValue: "Archived" }),
};

/** What a paused or draft routine skips; null when it would not run on its own anyway. */
export function routinePausedNotice({
  state,
  hasWebhooks,
  hasSchedule,
}: {
  state: RoutineAutomationState;
  hasWebhooks: boolean;
  hasSchedule: boolean;
}): string | null {
  if (state !== "paused" && state !== "draft") return null;
  if (hasWebhooks && hasSchedule) return t("routineSummary.pausedBoth", { defaultValue: "Scheduled runs are skipped and webhook events are ignored until this routine is on." });
  if (hasWebhooks) return t("routineSummary.pausedWebhook", { defaultValue: "Webhook events are ignored until this routine is on. The sending app gets an error." });
  if (hasSchedule) return t("routineSummary.pausedSchedule", { defaultValue: "Scheduled runs are skipped until this routine is on." });
  return null;
}

/** The line beside the status switch: when the routine runs next, or why it does not. */
export function routineStatusDetail({
  state,
  nextRun,
  hasEnabledWebhook,
  hasStandingCheck,
  now,
}: {
  state: RoutineAutomationState;
  nextRun: Date | null;
  hasEnabledWebhook: boolean;
  hasStandingCheck: boolean;
  now?: Date;
}): string | null {
  if (state === "draft") return null;
  if (state === "archived") return t("routineSummary.noLongerRuns", { defaultValue: "No longer runs" });
  if (state === "paused") return t("routineSummary.runNowStillWorks", { defaultValue: "Run now still works" });
  if (nextRun) return t("routineSummary.nextRun", { time: formatNextRun(nextRun, now), defaultValue: "Next run {{time}}" });
  if (hasEnabledWebhook) return t("routineSummary.runsOnWebhook", { defaultValue: "Runs when a webhook arrives" });
  if (hasStandingCheck) return t("routineSummary.checkedOnWake", { defaultValue: "Checked each time the agent wakes up" });
  return t("routineSummary.onlyWhenStarted", { defaultValue: "Only runs when you start it" });
}

export function nextScheduledRun(triggers: readonly RoutineTrigger[]): Date | null {
  return triggers
    .filter((trigger) => trigger.kind === "schedule" && trigger.enabled && trigger.nextRunAt)
    .map((trigger) => new Date(trigger.nextRunAt as Date))
    .filter((date) => Number.isFinite(date.getTime()))
    .sort((left, right) => left.getTime() - right.getTime())[0] ?? null;
}

/** "today at 9:36 AM", "tomorrow at 2:00 PM", otherwise a short dated form. */
export function formatNextRun(date: Date, now: Date = new Date()): string {
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const startOfDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000);
  if (days === 0) return t("routineSummary.todayAt", { time, defaultValue: "today at {{time}}" });
  if (days === 1) return t("routineSummary.tomorrowAt", { time, defaultValue: "tomorrow at {{time}}" });
  const day = date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  return t("routineSummary.dayAt", { day, time, defaultValue: "{{day}} at {{time}}" });
}

export function describeScheduleTrigger(trigger: Pick<RoutineTrigger, "cronExpression">): string {
  return trigger.cronExpression ? describeSchedule(trigger.cronExpression) : t("routineSummary.schedule", { defaultValue: "Schedule" });
}

export function webhookTitle(trigger: Pick<RoutineTrigger, "signingMode" | "label">): string {
  const kind = trigger.signingMode === "github_hmac" ? t("routineSummary.githubWebhook", { defaultValue: "GitHub webhook" }) : t("routineSummary.webhook", { defaultValue: "Webhook" });
  return trigger.label ? `${kind} · ${trigger.label}` : kind;
}

export type WebhookHealth = "setup" | "testing" | "paused" | "rejected" | "receiving" | "waiting";

/** A webhook that went live before and was put back into test mode (it has a real delivery on record). */
export function webhookRetesting(trigger: Pick<RoutineTrigger, "setupPending" | "lastWebhookDelivery">): boolean {
  const delivery = trigger.lastWebhookDelivery;
  if (!trigger.setupPending || !delivery) return false;
  return delivery.test ? delivery.previous != null : true;
}

export function webhookHealth(trigger: RoutineTrigger): WebhookHealth {
  if (trigger.setupPending) return webhookRetesting(trigger) ? "testing" : "setup";
  if (!trigger.enabled) return "paused";
  if (trigger.lastWebhookDelivery?.status === "rejected") return "rejected";
  if (trigger.lastWebhookDelivery?.status === "received" && !trigger.lastWebhookDelivery.test) return "receiving";
  return "waiting";
}

export const WEBHOOK_HEALTH_LABELS: Record<WebhookHealth, string> = {
  setup: t("routineSummary.healthSetup", { defaultValue: "Setup unfinished" }),
  testing: t("routineSummary.healthTesting", { defaultValue: "Testing · events don't run" }),
  paused: t("routineSummary.healthPaused", { defaultValue: "Paused" }),
  rejected: t("routineSummary.healthRejected", { defaultValue: "Key rejected" }),
  receiving: t("routineSummary.healthReceiving", { defaultValue: "Receiving events" }),
  waiting: t("routineSummary.healthWaiting", { defaultValue: "Waiting for the first event" }),
};

/** Which status the webhook dialog shows; each key has one entry in WEBHOOK_STATUS_COPY. */
export type WebhookStatusKey =
  | WebhookHealth
  | "setup_testing"
  | "test_received"
  | "test_rejected"
  | "ignored_while_paused";

export function webhookStatusKey(
  trigger: RoutineTrigger,
  { routineActive, testing }: { routineActive: boolean; testing: boolean },
): WebhookStatusKey {
  const health = webhookHealth(trigger);
  // Only test deliveries count: a webhook put back into test mode still carries its last real delivery.
  const testDelivery = trigger.setupPending && trigger.lastWebhookDelivery?.test ? trigger.lastWebhookDelivery : null;
  if (testDelivery?.status === "received") return "test_received";
  if (testDelivery?.status === "rejected") return "test_rejected";
  if (!routineActive && health !== "setup" && health !== "testing") return "ignored_while_paused";
  if (health === "setup" && testing) return "setup_testing";
  return health;
}

export const WEBHOOK_STATUS_COPY: Record<WebhookStatusKey, { title: string; detail: string }> = {
  setup: { title: t("routineSummary.copySetupTitle", { defaultValue: "Waiting for a test event" }), detail: t("routineSummary.copySetupDetail", { defaultValue: "Send one from your app. Test events never start the routine." }) },
  setup_testing: {
    title: t("routineSummary.copySetupTitle", { defaultValue: "Waiting for a test event" }),
    detail: t("routineSummary.copySetupTestingDetail", { defaultValue: "Send one from your app. It won't start the routine. Real events are ignored until you finish testing." }),
  },
  testing: {
    title: t("routineSummary.copyTestingTitle", { defaultValue: "Testing" }),
    detail: t("routineSummary.copyTestingDetail", { defaultValue: "Send an event from your app. It won't start the routine. Real events are ignored until you finish testing." }),
  },
  waiting: { title: t("routineSummary.copyWaitingTitle", { defaultValue: "Ready" }), detail: t("routineSummary.copyWaitingDetail", { defaultValue: "The next event starts this routine." }) },
  receiving: { title: t("routineSummary.copyReceivingTitle", { defaultValue: "Receiving events" }), detail: t("routineSummary.copyReceivingDetail", { defaultValue: "Each event starts this routine." }) },
  rejected: {
    title: t("routineSummary.copyRejectedTitle", { defaultValue: "The last event was rejected" }),
    detail: t("routineSummary.copyRejectedDetail", { defaultValue: "The key didn't match. Replace the key, then paste the new one into your app." }),
  },
  test_rejected: {
    title: t("routineSummary.copyRejectedTitle", { defaultValue: "The last event was rejected" }),
    detail: t("routineSummary.copyRejectedDetail", { defaultValue: "The key didn't match. Replace the key, then paste the new one into your app." }),
  },
  test_received: { title: t("routineSummary.copyTestReceivedTitle", { defaultValue: "Test event received" }), detail: t("routineSummary.copyTestReceivedDetail", { defaultValue: "The connection works. No task was created." }) },
  ignored_while_paused: {
    title: t("routineSummary.copyIgnoredPausedTitle", { defaultValue: "Ignoring events while the routine is paused" }),
    detail: t("routineSummary.copyIgnoredPausedDetail", { defaultValue: "Turn the routine on to start it from this webhook. Until then the sending app gets an error." }),
  },
  paused: { title: t("routineSummary.copyPausedTitle", { defaultValue: "Paused" }), detail: t("routineSummary.copyPausedDetail", { defaultValue: "Events are ignored until you resume this webhook." }) },
};

/** Plain-language lines for saved run rules that differ from the defaults. Empty for most routines. */
export function customRunRules(
  routine: Pick<RoutineDetail, "concurrencyPolicy" | "catchUpPolicy" | "activityGatePolicy" | "activityGateScope">,
): string[] {
  const rules: string[] = [];
  if (routine.concurrencyPolicy === "always_enqueue") rules.push(t("routineSummary.ruleQueueEvery", { defaultValue: "Queues every run, even while one is still working" }));
  if (routine.concurrencyPolicy === "skip_if_active") rules.push(t("routineSummary.ruleSkipActive", { defaultValue: "Skips a run while one is still working" }));
  if (routine.catchUpPolicy === "enqueue_missed_with_cap") rules.push(t("routineSummary.ruleCatchUp", { defaultValue: "Catches up on runs missed while paused" }));
  if (routine.activityGatePolicy === "require_external_activity") {
    rules.push(
      routine.activityGateScope === "project"
        ? t("routineSummary.ruleSkipProject", { defaultValue: "Skips scheduled runs when nothing changed in its project" })
        : t("routineSummary.ruleSkipNothing", { defaultValue: "Skips scheduled runs when nothing changed" }),
    );
  }
  return rules;
}

/** First paragraph of the instructions; a leading heading keeps the paragraph under it. */
export function instructionsPreview(markdown: string): { preview: string; truncated: boolean } {
  const blocks = markdown.trim().split(/\n\s*\n/);
  if (blocks.length <= 1) return { preview: markdown.trim(), truncated: false };
  const take = /^#{1,6}\s/.test(blocks[0] ?? "") ? 2 : 1;
  return { preview: blocks.slice(0, take).join("\n\n"), truncated: blocks.length > take };
}
