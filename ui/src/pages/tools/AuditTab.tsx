import { ToolbarSearch } from "@/components/ToolbarSearch";
import { uiRefresh } from "@/lib/ui-refresh";
import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronRight, ScrollText } from "lucide-react";
import { Link } from "@/lib/router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { QueryErrorState, useQueryView } from "@/components/QueryView";
import { cn } from "@/lib/utils";
import { queryKeys } from "@/lib/queryKeys";
import {
  toolsApi,
  type ToolAuditOutcome,
  type ToolAuditWindow,
  type ToolGatewayActivityEvent,
} from "@/api/tools";
import { agentsApi } from "@/api/agents";
import { AgentSelect } from "@/components/AgentMultiSelect";
import { ToolsPageHeader, LoadingState, RelativeTime } from "./shared";
import { ANALYTICS_MASK_CLASS } from "@/lib/analytics/privacy";
import { googleAccessRetrySummary } from "../../features/connections/googleAccessRemoval";
import { auditTransportLabel } from "@/lib/connection-transport-label";
import { t } from "@/i18n";

const PAGE_SIZE = 50;
const ALL = "__all";

/** Outcome chip vocabulary (spec §4C / §5): Allowed · Blocked · Asked first · Failed · Waiting. */
const OUTCOME_META: Record<ToolAuditOutcome, { label: string; status: string }> = {
  allowed: { label: t("auditTab.outcomeAllowed", { defaultValue: "Allowed" }), status: "allowed" },
  blocked: { label: t("auditTab.outcomeBlocked", { defaultValue: "Blocked" }), status: "denied" },
  asked_first: { label: t("auditTab.outcomeAskedFirst", { defaultValue: "Asked first" }), status: "require-approval" },
  waiting: { label: t("auditTab.outcomeWaiting", { defaultValue: "Waiting" }), status: "deferred" },
  failed: { label: t("auditTab.outcomeFailed", { defaultValue: "Failed" }), status: "failed" },
  unknown: { label: t("auditTab.outcomeRecorded", { defaultValue: "Recorded" }), status: "unchecked" },
};

const OUTCOME_FILTERS: { value: string; label: string }[] = [
  { value: ALL, label: t("auditTab.allOutcomes", { defaultValue: "All outcomes" }) },
  { value: "allowed", label: t("auditTab.outcomeAllowed", { defaultValue: "Allowed" }) },
  { value: "blocked", label: t("auditTab.outcomeBlocked", { defaultValue: "Blocked" }) },
  { value: "asked_first", label: t("auditTab.outcomeAskedFirst", { defaultValue: "Asked first" }) },
  { value: "waiting", label: t("auditTab.outcomeWaiting", { defaultValue: "Waiting" }) },
  { value: "failed", label: t("auditTab.outcomeFailed", { defaultValue: "Failed" }) },
];

const WINDOW_FILTERS: { value: ToolAuditWindow; label: string }[] = [
  { value: "all", label: t("auditTab.allTime", { defaultValue: "All time" }) },
  { value: "1h", label: t("auditTab.last1h", { defaultValue: "Last 1 hour" }) },
  { value: "24h", label: t("auditTab.last24h", { defaultValue: "Last 24 hours" }) },
  { value: "7d", label: t("auditTab.last7d", { defaultValue: "Last 7 days" }) },
  { value: "30d", label: t("auditTab.last30d", { defaultValue: "Last 30 days" }) },
];

function detailString(details: Record<string, unknown> | null, key: string): string | undefined {
  const v = details?.[key];
  return typeof v === "string" && v.trim().length > 0 ? v : undefined;
}

function detailStringArray(details: Record<string, unknown> | null, key: string): string[] {
  const v = details?.[key];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function detailRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function detailNumber(details: Record<string, unknown> | null, key: string): number | undefined {
  const value = details?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function formattedArguments(details: Record<string, unknown> | null): string | undefined {
  const summary = detailRecord(details?.argumentsSummary);
  const serialized = typeof summary?.summary === "string" ? summary.summary : undefined;
  if (!serialized) return undefined;
  try {
    return JSON.stringify(JSON.parse(serialized), null, 2);
  } catch {
    return serialized;
  }
}

function lifecycleSummary(event: ToolGatewayActivityEvent): string | null {
  if (!event.lifecycleType) return null;
  const who = event.actorDisplayName ?? event.agentDisplayName ?? t("auditTab.someone", { defaultValue: "Someone" });
  const app = event.appDisplayName ?? event.connectionDisplayName ?? t("auditTab.thisApp", { defaultValue: "this app" });
  const count = detailNumber(event.details, "count") ?? 0;
  const added = detailNumber(event.details, "added") ?? 0;
  const removed = detailNumber(event.details, "removed") ?? 0;
  switch (event.lifecycleType) {
    case "app_connected":
      return t("auditTab.connected", { who, app, defaultValue: "{{who}} connected {{app}}" });
    case "app_paused":
      return t("auditTab.paused", { who, app, defaultValue: "{{who}} paused {{app}}" });
    case "app_resumed":
      return t("auditTab.resumed", { who, app, defaultValue: "{{who}} resumed {{app}}" });
    case "reconnected":
      return t("auditTab.reconnected", { who, app, defaultValue: "{{who}} reconnected {{app}}" });
    case "disconnected":
      return t("auditTab.disconnected", { who, app, defaultValue: "{{who}} disconnected {{app}}" });
    case "allowlist_changed":
      if (added > 0 && removed === 0) return t("auditTab.addedAllowed", { who, n: added, item: added === 1 ? t("auditTab.itemSingular", { defaultValue: "item" }) : t("auditTab.itemPlural", { defaultValue: "items" }), app, defaultValue: "{{who}} added {{n}} allowed {{item}} in {{app}}" });
      if (removed > 0 && added === 0) return t("auditTab.removedAllowed", { who, n: removed, item: removed === 1 ? t("auditTab.itemSingular", { defaultValue: "item" }) : t("auditTab.itemPlural", { defaultValue: "items" }), app, defaultValue: "{{who}} removed {{n}} allowed {{item}} in {{app}}" });
      return t("auditTab.updatedAllowlist", { who, app, defaultValue: "{{who}} updated the allowlist for {{app}}" });
    case "actions_quarantined":
      return t("auditTab.actionNeedsReview", { n: count, action: count === 1 ? t("auditTab.actionSingular", { defaultValue: "action needs" }) : t("auditTab.actionPlural", { defaultValue: "actions need" }), app, defaultValue: "{{n}} new {{action}} review in {{app}}" });
    case "google_access_ended":
    case "google_access_not_ended":
      return `${googleAccessRetrySummary(event.lifecycleType, event.details ?? null)} (${app})`;
    default:
      return t("auditTab.updated", { who, app, defaultValue: "{{who}} updated {{app}}" });
  }
}

/** Plain-words "why" for the row expander, keyed off the reason code. */
function plainReason(event: ToolGatewayActivityEvent): string {
  if (event.lifecycleType) return t("auditTab.recordedInHistory", { defaultValue: "This connection change was recorded in the app's activity history." });
  const code = detailString(event.details, "reasonCode");
  if (code === "permitted_connections_not_installed") {
    return t("auditTab.permittedNotInstalled", { defaultValue: "Permitted connections were not installed, so their tools were not added to this run." });
  }
  switch (event.normalizedOutcome) {
    case "allowed":
      return t("auditTab.allowedByRules", { defaultValue: "Allowed by your rules." });
    case "blocked":
      if (code === "rate_limited") return t("auditTab.blockedRateLimited", { defaultValue: "Blocked because it ran too many times in a short window." });
      if (code?.includes("secret")) return t("auditTab.blockedSecret", { defaultValue: "Blocked to keep a sensitive value from leaving." });
      return t("auditTab.blockedByRule", { defaultValue: "Blocked by a rule." });
    case "asked_first":
      return t("auditTab.heldForApproval", { defaultValue: "Held for someone to approve before it could run." });
    case "waiting":
      return t("auditTab.waitingAppNotReady", { defaultValue: "Waiting — the app it needs wasn't ready yet." });
    case "failed":
      return t("auditTab.failedReturnedError", { defaultValue: "The app was allowed to run it, but returned an error." });
    default:
      return t("auditTab.recordedByPaperclip", { defaultValue: "Recorded by Paperclip." });
  }
}

/** Compact monospace fact row inside the Details collapse. */
function DetailFact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex gap-2">
      <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
      <span className={cn("min-w-0 break-all text-foreground", mono && "font-mono text-(length:--text-micro)")}>{value}</span>
    </div>
  );
}

function OutcomeChip({ outcome }: { outcome: ToolAuditOutcome }) {
  const meta = OUTCOME_META[outcome] ?? OUTCOME_META.unknown;
  return <StatusBadge status={meta.status} label={meta.label} />;
}

function ActivityRow({
  event,
  ruleNamesById,
}: {
  event: ToolGatewayActivityEvent;
  ruleNamesById: Map<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const who = event.agentDisplayName ?? t("auditTab.anAgent", { defaultValue: "An agent" });
  const action = event.toolDisplayName ?? t("auditTab.anAction", { defaultValue: "an action" });
  const app = event.appDisplayName ?? event.connectionDisplayName ?? event.applicationDisplayName ?? null;
  const lifecycle = lifecycleSummary(event);
  const rawTool = detailString(event.details, "tool") ?? detailString(event.details, "toolName");

  const issueId = detailString(event.details, "issueId");
  const runId = event.runId ?? detailString(event.details, "runId");
  const agentId = event.agentId ?? detailString(event.details, "agentId");
  const reasonCode = detailString(event.details, "reasonCode") ?? event.action.replace("tool_gateway.", "");
  const matchedRuleId = detailStringArray(event.details, "matchedPolicyIds").find((id) => ruleNamesById.has(id));
  const matchedRuleName = matchedRuleId ? ruleNamesById.get(matchedRuleId) : undefined;
  const argumentsText = formattedArguments(event.details);
  const execution = detailRecord(event.details?.execution);
  const request = detailRecord(execution?.request);
  const response = detailRecord(execution?.response);
  const transport = detailString(execution, "transport");
  const requestMethod = detailString(request, "httpMethod");
  const endpoint = detailString(request, "endpoint");
  const mcpMethod = detailString(request, "mcpMethod");
  const requestId = detailString(request, "requestId");
  const httpStatus = detailNumber(response, "httpStatus");
  const contentType = detailString(response, "contentType");
  const responseBytes = detailNumber(response, "bodySizeBytes");
  const upstreamRequestId = detailString(response, "upstreamRequestId");
  const permittedNotInstalledCount = detailNumber(event.details, "permittedNotInstalledCount");
  const permittedNotInstalledConnections = Array.isArray(event.details?.permittedNotInstalledConnections)
    ? event.details.permittedNotInstalledConnections
      .map(detailRecord)
      .filter((connection): connection is Record<string, unknown> => connection !== null)
    : [];
  const isRuntimeMcpDeliveryDiagnostic = reasonCode === "permitted_connections_not_installed";

  return (
    <li className="text-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-accent/50"
      >
        {open ? (
          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <span className="min-w-0 flex-1">
          {lifecycle ? (
            <span className="block text-foreground">{lifecycle}</span>
          ) : isRuntimeMcpDeliveryDiagnostic ? (
            <span className="block text-foreground">
              <span className="font-medium">{who}</span>{t("auditTab.runReceivedZero", { defaultValue: "'s run received 0 MCP servers — " })}
              <span className="font-medium">{permittedNotInstalledCount ?? permittedNotInstalledConnections.length}</span>{" "}
              {t("auditTab.permitted", { defaultValue: "permitted " })}{(permittedNotInstalledCount ?? permittedNotInstalledConnections.length) === 1 ? t("auditTab.connectionSingular", { defaultValue: "connection" }) : t("auditTab.connectionPlural", { defaultValue: "connections" })} {t("auditTab.notInstalled", { defaultValue: "not installed" })}
            </span>
          ) : (
            <span className="block text-foreground">
              <span className="font-medium">{who}</span> {t("auditTab.used", { defaultValue: "used" })} <span className="font-medium">{action}</span>
              {app ? (
                <>
                  {" "}
                  {t("auditTab.in", { defaultValue: "in" })} <span className="font-medium">{app}</span>
                </>
              ) : null}
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          {event.lifecycleType ? null : <OutcomeChip outcome={event.normalizedOutcome} />}
          <span className="text-xs text-muted-foreground">
            · <RelativeTime value={event.createdAt} />
          </span>
        </span>
      </button>

      {open ? (
        <div className="space-y-3 border-t border-border bg-muted/30 px-4 py-3 pl-10 text-sm">
          <p className="text-foreground">
            {plainReason(event)}
            {matchedRuleName ? (
              <>
                {" "}
                <span className="font-medium">{matchedRuleName}</span>
              </>
            ) : null}
          </p>

          <div className="flex flex-wrap gap-3 text-xs">
            {issueId ? (
              <Link to={`/issues/${issueId}`} className="text-primary hover:underline">
                {t("auditTab.viewTask", { defaultValue: "View task" })}
              </Link>
            ) : null}
            {runId && agentId ? (
              <Link to={`/agents/${agentId}/runs/${runId}`} className="text-primary hover:underline">
                {t("auditTab.viewRun", { defaultValue: "View run" })}
              </Link>
            ) : null}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setDetailsOpen((v) => !v)}
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {detailsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              {t("auditTab.details", { defaultValue: "Details" })}
            </button>
            {detailsOpen ? (
              <div className="mt-2 space-y-1.5 text-xs">
                {rawTool ? <DetailFact label={t("auditTab.actionName", { defaultValue: "Action name" })} value={rawTool} mono /> : null}
                <DetailFact label={t("auditTab.reasonCode", { defaultValue: "Reason code" })} value={reasonCode} mono />
                <DetailFact label={t("auditTab.actorType", { defaultValue: "Actor type" })} value={event.actorType ?? "—"} />
                {runId ? <DetailFact label={t("auditTab.runId", { defaultValue: "Run ID" })} value={runId} mono /> : null}
                {transport ? <DetailFact label={t("auditTab.type", { defaultValue: "Type" })} value={auditTransportLabel(transport)} /> : null}
                {requestMethod && endpoint ? <DetailFact label={t("auditTab.httpRequest", { defaultValue: "HTTP request" })} value={`${requestMethod} ${endpoint}`} mono /> : null}
                {mcpMethod ? <DetailFact label={t("auditTab.mcpMethod", { defaultValue: "MCP method" })} value={mcpMethod} mono /> : null}
                {requestId ? <DetailFact label={t("auditTab.requestId", { defaultValue: "Request ID" })} value={requestId} mono /> : null}
                {request ? <DetailFact label={t("auditTab.dispatched", { defaultValue: "Dispatched" })} value={request.dispatched === true ? t("auditTab.yes", { defaultValue: "Yes" }) : t("auditTab.no", { defaultValue: "No" })} /> : null}
                {httpStatus !== undefined ? <DetailFact label={t("auditTab.httpStatus", { defaultValue: "HTTP status" })} value={String(httpStatus)} mono /> : null}
                {contentType ? <DetailFact label={t("auditTab.contentType", { defaultValue: "Content type" })} value={contentType} mono /> : null}
                {responseBytes !== undefined ? <DetailFact label={t("auditTab.responseSize", { defaultValue: "Response size" })} value={t("auditTab.bytes", { n: responseBytes, defaultValue: "{{n}} bytes" })} /> : null}
                {upstreamRequestId ? <DetailFact label={t("auditTab.upstreamId", { defaultValue: "Upstream ID" })} value={upstreamRequestId} mono /> : null}
                {isRuntimeMcpDeliveryDiagnostic ? (
                  <>
                    <DetailFact label={t("auditTab.deliveredMcpServers", { defaultValue: "Delivered MCP servers" })} value="0" mono />
                    {permittedNotInstalledConnections.map((connection) => {
                      const connectionId = detailString(connection, "id");
                      const connectionName = detailString(connection, "name") ?? t("auditTab.unnamedConnection", { defaultValue: "Unnamed connection" });
                      return connectionId ? (
                        <div key={connectionId} className="flex gap-2">
                          <span className="shrink-0 text-muted-foreground">{t("auditTab.notInstalled", { defaultValue: "Not installed" })}</span>
                          <Link to={`/apps/${connectionId}/permissions`} className={cn("font-medium text-primary hover:underline", ANALYTICS_MASK_CLASS)}>
                            {connectionName}
                          </Link>
                        </div>
                      ) : null;
                    })}
                  </>
                ) : null}
                {argumentsText ? (
                  <div className="space-y-1">
                    <span className="text-muted-foreground">{t("auditTab.parametersRedacted", { defaultValue: "Parameters (redacted)" })}</span>
                    <pre className={cn("whitespace-pre-wrap break-words rounded-md border border-border bg-background p-3 font-mono text-xs text-foreground", ANALYTICS_MASK_CLASS)}>
                      {argumentsText}
                    </pre>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}

export function AuditTab({ companyId }: { companyId: string }) {
  const [app, setApp] = useState<string>(ALL);
  const [agent, setAgent] = useState<string>(ALL);
  const [outcome, setOutcome] = useState<string>(ALL);
  const [windowKey, setWindowKey] = useState<ToolAuditWindow>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Debounce the search box so each keystroke doesn't fire a server request.
  useEffect(() => {
    const id = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(id);
  }, [searchInput]);

  const apps = useQuery({
    queryKey: queryKeys.tools.applications(companyId),
    queryFn: () => toolsApi.listApplications(companyId),
  });
  const agents = useQuery({
    queryKey: queryKeys.agents.list(companyId),
    queryFn: () => agentsApi.list(companyId),
  });
  // Map matched rule IDs to their humanized names for the row "why" link.
  const policies = useQuery({
    queryKey: queryKeys.tools.policies(companyId),
    queryFn: () => toolsApi.listPolicies(companyId),
  });
  const ruleNamesById = useMemo(
    () => new Map((policies.data?.policies ?? []).map((p) => [p.id, p.name])),
    [policies.data],
  );

  const filters = {
    app: app === ALL ? undefined : app,
    agent: agent === ALL ? undefined : agent,
    outcome: outcome === ALL ? undefined : outcome,
    window: windowKey,
    search: search || undefined,
  };
  const hasActiveFilters =
    app !== ALL || agent !== ALL || outcome !== ALL || windowKey !== "all" || search.length > 0;

  const activity = useInfiniteQuery({
    queryKey: queryKeys.tools.activity(companyId, {
      app: filters.app,
      agent: filters.agent,
      outcome: filters.outcome,
      window: filters.window,
      search: filters.search,
    }),
    queryFn: ({ pageParam }) =>
      toolsApi.listActivity(companyId, { ...filters, limit: PAGE_SIZE, cursor: pageParam ?? undefined }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const activityView = useQueryView(activity);

  const events = useMemo(
    () => activity.data?.pages.flatMap((page) => page.events) ?? [],
    [activity.data],
  );

  const clearFilters = () => {
    setApp(ALL);
    setAgent(ALL);
    setOutcome(ALL);
    setWindowKey("all");
    setSearchInput("");
    setSearch("");
  };

  return (
    <div className="space-y-4">
      <ToolsPageHeader
        title={t("auditTab.activityTitle", { defaultValue: "Activity" })}
        description={t("auditTab.activityDesc", { defaultValue: "What your agents actually did with your apps, newest first. Each line is one decision — allowed, blocked, asked first, waiting, or failed." })}
      />

      <div data-canonical-toolbar="tool-audit" role="toolbar" aria-label={t("auditTab.auditFiltersAria", { defaultValue: "Tool audit filters" })} className="flex flex-wrap items-center gap-2">
        <Select value={app} onValueChange={setApp}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t("auditTab.app", { defaultValue: "App" })} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("auditTab.allApps", { defaultValue: "All apps" })}</SelectItem>
            {(apps.data?.applications ?? []).map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <AgentSelect
          agents={[{ id: ALL, name: t("auditTab.allAgents", { defaultValue: "All agents" }) }, ...(agents.data ?? [])]}
          value={agent}
          onChange={setAgent}
          triggerClassName="w-40"
        />
        <Select value={outcome} onValueChange={setOutcome}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OUTCOME_FILTERS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={windowKey} onValueChange={(v) => setWindowKey(v as ToolAuditWindow)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WINDOW_FILTERS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {uiRefresh ? (
          <ToolbarSearch query={searchInput} onQueryChange={setSearchInput} label={t("auditTab.searchActivity", { defaultValue: "Search activity" })} placeholder={t("auditTab.searchActivityPlaceholder", { defaultValue: "Search activity…" })} />
        ) : (
          <Input
            placeholder={t("auditTab.searchActivityPlaceholder", { defaultValue: "Search activity…" })}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="max-w-xs"
          />
        )}
        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            {t("auditTab.clearFilters", { defaultValue: "Clear filters" })}
          </Button>
        ) : null}
      </div>

      {activity.isLoading || activityView.kind === "reconnecting" ? (
        <LoadingState />
      ) : activityView.kind === "error" ? (
        <QueryErrorState
          error={activity.error}
          action={t("auditTab.actionLoadActivity", { defaultValue: "load activity" })}
          onRetry={activityView.retry}
          retrying={activityView.isFetching}
        />
      ) : events.length === 0 ? (
        hasActiveFilters ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <ScrollText className="h-10 w-10 text-muted-foreground/40" />
              <div>
                <p className="text-sm font-medium text-foreground">{t("auditTab.noActivityMatches", { defaultValue: "No activity matches these filters" })}</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {t("auditTab.tryWiderWindow", { defaultValue: "Try a wider time window or different filters." })}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={clearFilters}>
                {t("auditTab.clearFilters", { defaultValue: "Clear filters" })}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <ScrollText className="h-10 w-10 text-muted-foreground/40" />
              <div>
                <p className="text-sm font-medium text-foreground">{t("auditTab.nothingHereYet", { defaultValue: "Nothing here yet" })}</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {t("auditTab.asSoonAsAgents", { defaultValue: "As soon as your agents start using connected apps, what they do shows up here." })}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      ) : (
        <Card>
          <CardContent className="px-0 py-0">
            <ul className="divide-y divide-border">
              {events.map((event) => (
                <ActivityRow key={event.id} event={event} ruleNamesById={ruleNamesById} />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {activity.hasNextPage ? (
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => activity.fetchNextPage()}
            disabled={activity.isFetchingNextPage}
          >
            {activity.isFetchingNextPage ? t("auditTab.loading", { defaultValue: "Loading…" }) : t("auditTab.loadMore", { defaultValue: "Load more" })}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
