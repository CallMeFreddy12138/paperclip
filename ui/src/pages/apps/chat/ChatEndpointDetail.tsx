import { SpekoPhoneLine } from "@/components/voice/SpekoPhoneLine";
import { SpekoIncomingCalls } from "@/components/voice/SpekoIncomingCalls";
import { PhotonPendingSenders } from "./PhotonPendingSenders";
import { SpekoCallActivityItem, SpekoUnapprovedCallActivityItem, useSpekoCallHistory } from "@/components/voice/SpekoCallHistory";
import { SpekoPhoneCallback } from "@/components/voice/SpekoPhoneCallback";
import { deriveInitials } from "@/components/Identity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { agentAvatarUrl } from "@/lib/agent-avatar-url";
import { resolveAgentAppearance } from "@paperclipai/shared";
import { SlackTestMessageButton } from "./SlackTestMessageButton";
import { slackConversationUrl } from "./slack/conversation-url";
import { useAccountIdentity } from "@/api/companies-query";
import { AgentAvatar } from "@/components/AgentAvatar";
import { SlackSetupAdvanced } from "./SlackAppDetails";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SlackToolsSettings, SlackSearchAccess } from "./SlackToolSettings";
import { MicrosoftTeamsToolsSettings } from "./MicrosoftTeamsToolSettings";
import { TelegramAvatarSettings } from "./telegram/TelegramAvatarStep";
import { TelegramInviteDialog, TelegramSettingsSection } from "./telegram/TelegramEndpointSections";
import { telegramBotLink } from "./telegram/setup-state";
import {
  MicrosoftTeamsInviteDialog,
  MicrosoftTeamsPackageSettings,
  MicrosoftTeamsSettingsSection,
} from "./microsoft-teams/MicrosoftTeamsEndpointSections";
import { ChatCommunicationInstructions } from "./ChatCommunicationInstructions";
import { ChatExecutionDefaults } from "./ChatExecutionDefaults";
import { agentsApi } from "@/api/agents";
import { ChatConversationList } from "./ChatConversationList";
import { GitHubConnectionRecoveryNotice } from "./GitHubConnectionRecovery";
import { GitHubBotManagement, GitHubReviews } from "./GitHubBotManagement";
import { GitHubBotMention, GitHubAppIdentityActions } from "./GitHubAppIdentity";
import { GitHubConnectionComplete, type GitHubConnectionCompleteLocationState } from "./GitHubConnectionComplete";
import { EmailEndpointSettings } from "./EmailEndpointSetup";
import { EmailConnectionAccess } from "@/components/EmailConnectionAccess";
import { emailApi } from "@/api/email";
import { toolsApi } from "@/api/tools";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Check,
  Activity as ActivityIcon,
  Copy,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Unlink,
} from "lucide-react";
import {
  chatEndpointsApi,
  type ChatActivityItem,
  type ChatEndpoint,
  type ChatEndpointResource,
  type ChatProvider,
} from "@/api/chatEndpoints";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { AppLogo } from "../AppLogo";
import { StatusBadge } from "@/components/StatusBadge";
import { QueryErrorState, useQueryView } from "@/components/QueryView";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useToast } from "@/context/ToastContext";
import { formatDateTime } from "@/lib/utils";
import { queryKeys } from "@/lib/queryKeys";
import { copyTextToClipboard } from "@/lib/clipboard";
import { Link, Navigate, useLocation, useNavigate, useParams } from "@/lib/router";
import { describeError } from "@/api/errors";
import { ANALYTICS_MASK_CLASS, ANALYTICS_NO_CAPTURE_CLASS } from "@/lib/analytics/privacy";
import { cn } from "@/lib/utils";
import { appGalleryPluginKey, appPluginHref } from "../app-plugin-routes";
import { chatPluginDefinition } from "./chat-plugin";
import { t } from "@/i18n";

const tabs = ["settings", "access", "reviews", "conversations", "activity"] as const;
type ChatTab = (typeof tabs)[number];
const providerNames: Record<ChatProvider, string> = {
  speko: "Speko",
  agentmail: "AgentMail",
  slack: "Slack",
  github: "GitHub",
  discord: "Discord",
  "microsoft-teams": "Microsoft Teams",
  telegram: "Telegram",
  "imessage-photon": "iMessage Photon",
};

const providerLifecycleGuidance: Record<
  ChatProvider,
  { reconnect: string; remove: string }
> = {
  speko: {
    reconnect: t("chatEndpoint.spekoReconnect", { defaultValue: "Reverify this voice persona and update its signed session tools. Existing task assignments stay attached to their history." }),
    remove: t("chatEndpoint.spekoRemove", { defaultValue: "Stop this connection from accepting voice requests. Accepted work and task history remain in Paperclip." }),
  },
  agentmail: {
    reconnect: t("chatEndpoint.agentmailReconnect", { defaultValue: "Reconnect the same email inbox." }),
    remove: t("chatEndpoint.agentmailRemove", { defaultValue: "Disconnect email and retain task history." }),
  },
  slack: {
    reconnect: t("chatEndpoint.slackReconnect", { defaultValue: "Reconnect verifies or replaces credentials for this same Slack app. It does not reinstall the app or change its workspace or channel membership." }),
    remove: t("chatEndpoint.slackRemove", { defaultValue: "Paperclip archives the endpoint, stops new ingress, and retires its saved Slack credentials. It does not uninstall the Slack app: the app remains installed, and its bot remains in channels, until you remove them in Slack." }),
  },
  github: {
    reconnect: t("chatEndpoint.githubReconnect", { defaultValue: "Reconnect verifies this same App and installation, then updates its webhook URL, secret, and secure delivery settings. It does not reinstall the App or change repository access." }),
    remove: t("chatEndpoint.githubRemove", { defaultValue: "Paperclip archives the endpoint, stops new ingress, and retires its saved App key and webhook secret. It does not uninstall the GitHub App: the App, its installations, and its webhook settings remain until you remove or update them on GitHub." }),
  },
  discord: {
    reconnect: t("chatEndpoint.discordReconnect", { defaultValue: "Reconnect verifies this same Discord application and server installation. It does not add or remove the bot from the server." }),
    remove: t("chatEndpoint.discordRemove", { defaultValue: "Paperclip archives the endpoint, stops its Paperclip Gateway connection, and retires its saved bot token. It does not uninstall the bot: the bot remains in the Discord server, and the application remains in the Developer Portal, until you remove them there." }),
  },
  "microsoft-teams": {
    reconnect: t("chatEndpoint.teamsReconnect", { defaultValue: "Reconnect verifies this same Microsoft app, tenant, and bot identity. It does not upload or reinstall the Teams app." }),
    remove: t("chatEndpoint.teamsRemove", { defaultValue: "Paperclip archives the endpoint, stops new ingress, and retires its saved client secret. It does not uninstall the Teams app: the Entra app registration, Azure Bot, custom Teams app, and Teams installations remain until you remove them in Microsoft." }),
  },
  "imessage-photon": {
    reconnect: t("chatEndpoint.photonReconnect", { defaultValue: "Reconnect verifies the same Photon project and line allocation, then recovers eligible missed messages." }),
    remove: t("chatEndpoint.photonRemove", { defaultValue: "Disconnect archives this channel and removes its saved secret. Your Photon project, number, subscription, and Messages history remain in Photon." }),
  },
  telegram: {
    reconnect: t("chatEndpoint.telegramReconnect", { defaultValue: "Reconnect verifies this same BotFather bot and automatically refreshes its Paperclip webhook and command menu." }),
    remove: t("chatEndpoint.telegramRemove", { defaultValue: "Paperclip archives the endpoint and queues durable removal of its Telegram webhook and command menu. After Telegram confirms that cleanup, Paperclip retires the saved token. The BotFather bot and its chat memberships remain until you remove them in Telegram." }),
  },
};

const activityKindLabels: Record<ChatActivityItem["kind"], string> = {
  delivery: t("chatEndpoint.kindDelivery", { defaultValue: "Inbound delivery" }),
  publication: t("chatEndpoint.kindPublication", { defaultValue: "Outbound publication" }),
  action: t("chatEndpoint.kindAction", { defaultValue: "Provider action" }),
  health: t("chatEndpoint.kindHealth", { defaultValue: "Connection health" }),
  repair: t("chatEndpoint.kindRepair", { defaultValue: "Connection repair" }),
};

const replayableFailureStates = new Set(["failed"]);
const liveChatQueryOptions = {
  staleTime: 0,
  refetchInterval: 5_000,
  refetchIntervalInBackground: false,
} as const;

export function isReplayEligible(item: ChatActivityItem): boolean {
  if (
    item.fileTransfer ||
    !item.replayable ||
    !replayableFailureStates.has(item.status)
  ) {
    return false;
  }
  if (item.kind === "delivery") return item.status === "failed";
  return item.kind === "publication";
}

export function activityResolutionActions(item: ChatActivityItem) {
  const offered = item.resolutionActions ?? [];
  if (!item.fileTransfer) return offered;
  if (
    item.kind !== "publication" ||
    !Number.isSafeInteger(item.fileTransfer.version) ||
    item.fileTransfer.version < 1
  )
    return [];
  if (
    ![
      "consent_unknown",
      "upload_unknown",
      "file_info_unknown",
      "conflict",
    ].includes(item.fileTransfer.phase)
  )
    return [];
  return item.fileTransfer.phase === "file_info_unknown"
    ? offered
    : offered.filter((action) => action === "cancel");
}

export function activityResolutionDescription(item: ChatActivityItem): string {
  const phase = item.fileTransfer?.phase;
  if (phase === "file_info_unknown")
    return t("chatEndpoint.resolutionFileInfo", { defaultValue: "The file upload was confirmed, but its Teams notification was not. Check Teams first. Retrying sends only that notification, not the file bytes, and may create a duplicate card." });
  if (phase === "consent_unknown")
    return t("chatEndpoint.resolutionConsent", { defaultValue: "The consent card may have reached Teams. File delivery is not confirmed. Cancelling here does not remove any card already sent." });
  if (phase)
    return t("chatEndpoint.resolutionPhase", { defaultValue: "The file may already exist in OneDrive. Cancelling stops this Paperclip transfer; it does not delete remote bytes. Uploads cannot be marked delivered or retried from this uncertain state." });
  return t("chatEndpoint.resolutionLost", { defaultValue: "Paperclip lost confirmation after sending. Check the provider conversation first. Retrying can create a duplicate message." });
}

export function isResolutionEligible(item: ChatActivityItem): boolean {
  return (
    (item.kind === "publication" || item.kind === "action") &&
    item.status === "delivery_unknown" &&
    activityResolutionActions(item).length > 0
  );
}

export function isIndividuallyToggleableResource(
  provider: ChatProvider,
  resourceType: string,
): boolean {
  return !(
    provider === "microsoft-teams" &&
    (resourceType === "direct_message" || resourceType === "group_chat")
  );
}

function activityDetailLabel(item: ChatActivityItem): string {
  return replayableFailureStates.has(item.status) ? t("chatEndpoint.reason", { defaultValue: "Reason" }) : t("chatEndpoint.details", { defaultValue: "Details" });
}

export function connectionHealthPresentation(
  endpoint: Pick<ChatEndpoint, "status" | "healthMessage" | "lastError">,
) {
  const lifecycleMessages = {
    draft: t("chatEndpoint.lifecycleDraft", { defaultValue: "Connection setup is incomplete." }),
    verifying: t("chatEndpoint.lifecycleVerifying", { defaultValue: "Connection verification is in progress." }),
    paused: t("chatEndpoint.lifecyclePaused", { defaultValue: "Connection is paused. Resume it to receive new messages." }),
    attention: t("chatEndpoint.lifecycleAttention", { defaultValue: "Connection needs attention." }),
    revoked: t("chatEndpoint.lifecycleRevoked", { defaultValue: "Connection access is revoked. Reconnect to verify access." }),
    archived: t("chatEndpoint.lifecycleArchived", { defaultValue: "Connection has been removed from Paperclip." }),
  };
  const lifecycleMessage =
    endpoint.status === "active" ? null : lifecycleMessages[endpoint.status];
  return {
    message: lifecycleMessage ?? endpoint.healthMessage ?? null,
    previousHealth: lifecycleMessage ? (endpoint.healthMessage ?? null) : null,
    error: endpoint.lastError ?? null,
    errorLabel: ["active", "attention", "revoked"].includes(endpoint.status)
      ? t("chatEndpoint.reason", { defaultValue: "Reason" })
      : t("chatEndpoint.lastReportedError", { defaultValue: "Last reported error" }),
  };
}

export function ChatEndpointDetail() {
  const { userId, settled: identitySettled } = useAccountIdentity();
  const { endpointId = "", tab: routeTab, reviewId } = useParams<{
    endpointId: string;
    tab?: string;
    reviewId?: string;
  }>();
  const tab = reviewId ? "reviews" : (routeTab ?? "settings");
  const activeTab = tabs.includes(tab as ChatTab) ? (tab as ChatTab) : null;
  const navigate = useNavigate();
  const location = useLocation();
  const heading = useRef<HTMLHeadingElement>(null);
  const completion = (location.state as GitHubConnectionCompleteLocationState | null)?.githubConnectionComplete;
  const { setBreadcrumbs } = useBreadcrumbs();
  const endpointQuery = useQuery({
    queryKey: queryKeys.chatEndpoints.detail(endpointId),
    queryFn: () => chatEndpointsApi.get(endpointId),
    enabled: Boolean(endpointId && activeTab),
    ...liveChatQueryOptions,
    refetchInterval:
      activeTab === "activity" || activeTab === "conversations"
        ? liveChatQueryOptions.refetchInterval
        : false,
  });
  const endpoint = endpointQuery.data;
  const endpointName = endpoint?.provider === "github"
    ? endpoint.botLabel ?? endpoint.assignedAgentName
    : endpoint?.assignedAgentName;
  const endpointView = useQueryView(endpointQuery);
  const avatarAgent = useQuery({
    queryKey: queryKeys.agents.detail(endpoint?.assignedAgentId ?? ""),
    queryFn: () => agentsApi.get(endpoint!.assignedAgentId),
    enabled: endpoint?.provider === "github",
  });
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const agentQuery = useQuery({
    queryKey: queryKeys.agents.detail(endpoint?.assignedAgentId ?? ""),
    queryFn: () => agentsApi.get(endpoint!.assignedAgentId, endpoint!.companyId),
    enabled: Boolean(endpoint?.assignedAgentId),
  });

  useEffect(() => {
    if (!endpoint || !activeTab) return;
    const definition = chatPluginDefinition(endpoint.provider);
    const slug = definition?.slug ?? endpoint.provider;
    const pluginName = definition?.name ?? providerNames[endpoint.provider] ?? slug;
    const tabLabel = activeTab[0].toUpperCase() + activeTab.slice(1);
    const label = `${endpointName} ${tabLabel}`;
    setBreadcrumbs([
      { label: t("chatEndpoint.plugins", { defaultValue: "Plugins" }), href: "/apps" },
      { label: pluginName, href: appPluginHref(appGalleryPluginKey(slug)) },
      ...(reviewId
        ? [{ label, href: `/apps/chat/${endpoint.id}/reviews` }, { label: t("chatEndpoint.review", { defaultValue: "Review" }) }]
        : [{ label }]),
    ]);
    return () => setBreadcrumbs([]);
  }, [activeTab, endpoint, endpointName, reviewId, setBreadcrumbs]);

  if (!activeTab)
    return <Navigate replace to={`/apps/chat/${endpointId}/settings`} />;
  if (endpointQuery.isLoading || endpointView.kind === "reconnecting")
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        {t("chatEndpoint.loadingConnection", { defaultValue: "Loading connection…" })}
      </div>
    );
  if (endpointView.kind === "error" || !endpoint)
    return (
      <QueryErrorState
        size="page"
        error={endpointQuery.error}
        action={t("chatEndpoint.actionLoadConnection", { defaultValue: "load the connection" })}
        onRetry={endpointView.retry}
        retrying={endpointView.isFetching}
      />
    );
  if (endpoint.provider === "agentmail" && activeTab === "settings")
    return <div className="space-y-7"><EmailEndpointSettings key={endpoint.id} endpointId={endpoint.id} companyId={endpoint.companyId} assignedAgentName={endpoint.assignedAgentName} /><EndpointExecutionDefaults endpoint={endpoint} /></div>;
  const setupIncomplete =
    endpoint.setup?.step !== "complete" &&
    !(endpoint.provider === "slack" && endpoint.setup?.step === "test") &&
    ["draft", "verifying", "attention", "revoked"].includes(endpoint.status);
  const slackAppId = endpoint.setup?.slackRegistration?.appId;
  const slackUrl = endpoint.provider === "slack"
    ? slackAppId ? `https://api.slack.com/apps/${encodeURIComponent(slackAppId)}/oauth` : "https://api.slack.com/apps"
    : null;

  return (
    <div className="max-w-5xl space-y-6 pb-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AgentAvatar agent={agentQuery.data ?? { id: endpoint.assignedAgentId, name: endpoint.assignedAgentName }} size={endpoint.provider === "github" ? 64 : 48} />
          <div className="min-w-0">
          <h1 ref={heading} tabIndex={-1} className={endpoint.provider === "speko" || endpoint.provider === "imessage-photon" ? "flex items-center gap-3 text-xl font-bold" : "text-xl font-bold"}>
            {endpoint.provider === "speko" && <AppLogo name="Speko" brandKey="speko" size={36} />}
            {endpoint.provider === "imessage-photon" && <AppLogo name="iMessage Photon" brandKey="imessage-photon" size={36} />}
            {endpointName}{endpoint.provider === "speko" ? t("chatEndpoint.inSpeko", { defaultValue: " in Speko" }) : endpoint.provider === "imessage-photon" ? t("chatEndpoint.inImessage", { defaultValue: " in iMessage" }) : ""}
          </h1>
          <p className={cn("mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground", ANALYTICS_MASK_CLASS)}>
            {endpoint.provider === "github" ? <><AppLogo name="GitHub" brandKey="github" compact className="size-4! rounded-sm bg-transparent" /><Link to={`/agents/${endpoint.assignedAgentId}`} className="hover:underline">{endpoint.assignedAgentName}</Link>{endpoint.providerAccountLabel && <span>· {endpoint.providerAccountLabel}</span>}</> : endpoint.providerAccountLabel ?? (endpoint.provider === "agentmail" ? endpoint.botExternalId ?? t("chatEndpoint.emailConnection", { defaultValue: "Email connection" }) : t("chatEndpoint.chatConnection", { defaultValue: "Chat connection" }))}
          </p>
          {endpoint.provider === "github" && <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <GitHubBotMention endpoint={endpoint} />
            <GitHubAppIdentityActions endpoint={endpoint} avatarUrl={avatarAgent.data ? agentAvatarUrl(resolveAgentAppearance(avatarAgent.data.appearance, endpoint.assignedAgentId), 512, 1, "rest") : undefined} />
          </div>}
          {endpoint.provider === "imessage-photon" && endpoint.botExternalId && endpoint.photonAllocation !== "shared" && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span>{endpoint.botExternalId}</span>
              <Button variant="ghost" size="sm" aria-label={t("chatEndpoint.copyDedicatedNumber", { defaultValue: "Copy dedicated number" })} onClick={async () => {
                try { await copyTextToClipboard(endpoint.botExternalId!); setCopyStatus(t("chatEndpoint.numberCopied", { defaultValue: "Number copied" })); }
                catch { setCopyStatus(t("chatEndpoint.couldNotCopyNumber", { defaultValue: "Could not copy the number. Select and copy it manually." })); }
              }}><Copy className="size-4" />{t("chatEndpoint.copyNumber", { defaultValue: "Copy number" })}</Button>
              <span role="status" className="text-muted-foreground">{copyStatus}</span>
            </div>
          )}
          {endpoint.provider === "imessage-photon" && endpoint.photonAllocation === "shared" && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("chatEndpoint.sharedDms", { defaultValue: "Shared DMs · enroll senders and find each assigned number in Photon" })}
            </p>
          )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {endpoint.provider === "speko" && <a href="https://platform.speko.ai/agents" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary underline">{t("chatEndpoint.openSpeko", { defaultValue: "Open Speko" })}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
          {endpoint.provider === "imessage-photon" && <a href="https://app.photon.codes/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary underline">{t("chatEndpoint.openPhoton", { defaultValue: "Open Photon" })}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
          {endpoint.provider === "slack" && !setupIncomplete && <Button asChild variant="outline"><a href={slackConversationUrl(endpoint, identitySettled ? userId : null)} target="_blank" rel="noopener noreferrer">{t("chatEndpoint.openSlack", { defaultValue: "Open Slack" })} <ExternalLink className="size-4" /></a></Button>}
          {endpoint.provider === "telegram" && !setupIncomplete && endpoint.botUsername && (
            <Button asChild variant="outline">
              <a href={telegramBotLink(endpoint.botUsername)} target="_blank" rel="noopener noreferrer">
                {t("chatEndpoint.openTelegram", { defaultValue: "Open Telegram" })} <ExternalLink className="size-4" />
              </a>
            </Button>
          )}
          {endpoint.provider === "microsoft-teams" && !setupIncomplete && (
            <Button asChild variant="outline">
              <a
                href={endpoint.setup?.providerUrl ?? "https://teams.microsoft.com/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("chatEndpoint.openTeams", { defaultValue: "Open Microsoft Teams" })} <ExternalLink className="size-4" />
              </a>
            </Button>
          )}
          {slackUrl && <Button asChild variant="outline"><a href={slackUrl} target="_blank" rel="noopener noreferrer">{t("chatEndpoint.openSlackConfig", { defaultValue: "Open Slack configuration" })} <ExternalLink className="size-4" /></a></Button>}
          {setupIncomplete ? (
            <Button
              variant="outline"
              onClick={() =>
                navigate(
                  `/apps/chat/connect?provider=${endpoint.provider}&purpose=chat&resume=${endpoint.id}`,
                )
              }
            >
              {t("chatEndpoint.continueSetup", { defaultValue: "Continue setup" })}
            </Button>
          ) : null}
          {endpoint.status !== "active" && <StatusBadge status={endpoint.status} className={endpoint.provider === "speko" ? "text-foreground" : undefined} />}
        </div>
      </header>
      <div className={cn("space-y-6", ANALYTICS_MASK_CLASS)}>
      {endpoint.provider === "github" && <GitHubConnectionRecoveryNotice endpoint={endpoint} />}
      {endpoint.provider === "speko" && endpoint.status === "active" && <SpekoIncomingCalls companyId={endpoint.companyId} endpointId={endpoint.id} agentId={endpoint.assignedAgentId} />}
      {endpoint.provider === "imessage-photon" && endpoint.status !== "archived" && <PhotonPendingSenders endpointId={endpoint.id} agentName={endpoint.assignedAgentName} />}
      {activeTab === "settings" && endpoint.provider === "speko" && endpoint.status === "active" && <div className="space-y-6"><SpekoPhoneCallback companyId={endpoint.companyId} endpointId={endpoint.id} /><SpekoPhoneLine companyId={endpoint.companyId} endpointId={endpoint.id} /></div>}
      {endpoint.provider === "slack" && <SlackTestMessageButton key={endpoint.id} endpointId={endpoint.id} />}
      {endpoint.provider === "github" && <div hidden={activeTab !== "settings" && activeTab !== "access"}>
        <GitHubBotManagement key={endpoint.id} endpoint={endpoint} view={activeTab === "access" ? "access" : "settings"} />
      </div>}
      {activeTab === "settings" && endpoint.provider !== "github" && (
        <Settings
          endpointId={endpoint.id}
          endpoint={endpoint}
          avatarUrl={
            (endpoint.provider === "telegram" || endpoint.provider === "microsoft-teams") && agentQuery.data
              ? agentAvatarUrl(
                  resolveAgentAppearance(agentQuery.data.appearance, endpoint.assignedAgentId),
                  512,
                  1,
                  "rest",
                )
              : undefined
          }
        />
      )}
      {activeTab === "settings" && <EndpointExecutionDefaults endpoint={endpoint} />}
      {activeTab === "reviews" && endpoint.provider === "github" && <GitHubReviews endpointId={endpoint.id} reviewId={reviewId} />}
      {activeTab === "access" && endpoint.provider === "speko" && (
        <section className="max-w-3xl space-y-3">
          <h2 className="text-lg font-semibold">{t("chatEndpoint.privateVoiceAccess", { defaultValue: "Private voice access" })}</h2>
          <p className="text-sm text-muted-foreground">{t("chatEndpoint.privateVoiceDesc", { defaultValue: "Browser calls use the signed-in Paperclip user's current company access. Each call stays bound to its selected agent and task." })}</p>
          <p className="text-sm text-muted-foreground">{t("chatEndpoint.privateVoiceDesc2", { defaultValue: "Outgoing calls use your saved callback number and opt-in. For a private incoming call, enter the code spoken on the phone in signed-in Paperclip and select a task to approve that live call. Incoming calls can start a new conversation task without sign-in, under a task-scoped low-trust policy. Private mode is optional and requires approval before accessing existing tasks." })}</p>
        </section>
      )}
{activeTab === "access" && endpoint.provider === "agentmail" && <EmailAccess endpoint={endpoint} />}
{activeTab === "access" && endpoint.provider !== "speko" && endpoint.provider !== "github" && endpoint.provider !== "agentmail" && (
        <Access
          endpointId={endpoint.id}
          allowUnlinked={endpoint.allowUnlinkedPeople}
          endpoint={endpoint}
        />
      )}
      {activeTab === "conversations" && (
        <Conversations endpointId={endpoint.id} provider={endpoint.provider} />
      )}
      {activeTab === "activity" && (
        <Activity endpointId={endpoint.id} endpoint={endpoint} />
      )}
      {endpoint.provider === "github" && activeTab === "settings" && endpoint.status === "active" &&
        endpoint.setup?.step === "complete" && completion?.endpointId === endpoint.id && (
        <GitHubConnectionComplete
          endpoint={endpoint}
          agent={avatarAgent.data}
          runtimeChecks={completion.runtimeChecks}
          onClose={() => {
            const { githubConnectionComplete: _complete, ...rest } = location.state as GitHubConnectionCompleteLocationState;
            navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { replace: true, state: rest });
          }}
          onCloseAutoFocus={() => heading.current?.focus()}
        />
      )}
      </div>
    </div>
  );
}

function EndpointExecutionDefaults({ endpoint }: { endpoint: ChatEndpoint }) {
  const queryClient = useQueryClient();
  return <section className="max-w-3xl py-5"><ChatExecutionDefaults
    key={endpoint.id}
    companyId={endpoint.companyId}
    value={endpoint.executionDefaults}
    allowWorkspace={endpoint.provider !== "github"}
    onSave={async (executionDefaults) => {
      const next = await chatEndpointsApi.update(endpoint.id, { executionDefaults });
      queryClient.setQueryData(queryKeys.chatEndpoints.detail(endpoint.id), next);
    }}
  /></section>;
}

function EmailAccess({ endpoint }: { endpoint: ChatEndpoint }) {
  const connection = useQuery({
    queryKey: queryKeys.tools.connection(endpoint.connectionId ?? ""),
    queryFn: () => toolsApi.getConnection(endpoint.connectionId!),
    enabled: Boolean(endpoint.connectionId),
  });
  const agents = useQuery({
    queryKey: queryKeys.agents.list(endpoint.companyId),
    queryFn: () => agentsApi.list(endpoint.companyId),
  });
  const agentsView = useQueryView(agents);
  const connectionView = useQueryView(connection);
  if (!endpoint.connectionId) return <p role="alert" className="text-sm text-destructive">{t("chatEndpoint.connectionAccessFailed", { defaultValue: "Connection access could not be loaded." })}</p>;
  if (agentsView.kind === "error" || connectionView.kind === "error") return (
    <QueryErrorState
      error={agentsView.kind === "error" ? agents.error : connection.error}
      action={t("chatEndpoint.actionLoadAccess", { defaultValue: "load connection access" })}
      onRetry={() => { agentsView.retry(); connectionView.retry(); }}
      retrying={agents.isFetching || connection.isFetching}
    />
  );
  if (agents.isPending || connection.isPending || agentsView.kind === "reconnecting" || connectionView.kind === "reconnecting") {
    return <p role="status" className="text-sm text-muted-foreground">{t("chatEndpoint.loadingAccess", { defaultValue: "Loading access…" })}</p>;
  }
  const sourceId = connection.data?.config?.credentialConnectionId;
  const credentialId = typeof sourceId === "string" ? sourceId : endpoint.connectionId;
  return <section className="max-w-3xl space-y-4">
    <h2 className="text-lg font-semibold">{t("chatEndpoint.access", { defaultValue: "Access" })}</h2>
    {credentialId !== endpoint.connectionId && <p className="text-sm text-muted-foreground">{t("chatEndpoint.accessAppliesTo", { defaultValue: "These settings apply to the saved AgentMail account and all inboxes using it." })}</p>}
    <EmailConnectionAccess key={credentialId} companyId={endpoint.companyId} connectionId={credentialId} agents={agents.data ?? []} />
  </section>;
}

function Settings({
  endpointId,
  endpoint,
  avatarUrl,
}: {
  endpointId: string;
  endpoint: Awaited<ReturnType<typeof chatEndpointsApi.get>>;
  avatarUrl?: string;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const resourcesQuery = useQuery({
    queryKey: queryKeys.chatEndpoints.resources(endpointId),
    queryFn: () => chatEndpointsApi.listResources(endpointId),
    enabled: endpoint.provider !== "speko",
    ...(endpoint.provider === "slack" ||
    endpoint.provider === "telegram" ||
    endpoint.provider === "microsoft-teams"
      ? liveChatQueryOptions
      : {}),
  });
  const resourcesView = useQueryView(resourcesQuery);
  const saveResources = useMutation({
    mutationFn: (resource: Pick<ChatEndpointResource, "id" | "enabled">) =>
      chatEndpointsApi.updateResources(endpointId, [resource]),
    onSuccess: (resources) =>
      queryClient.setQueryData(
        queryKeys.chatEndpoints.resources(endpointId),
        resources,
      ),
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotUpdateDestination", { defaultValue: "Couldn't update destination" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  const updateEndpoint = useMutation({
    mutationFn: chatEndpointsApi.update.bind(null, endpointId),
    onSuccess: (next) =>
      queryClient.setQueryData(
        queryKeys.chatEndpoints.detail(endpointId),
        next,
      ),
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotUpdateSettings", { defaultValue: "Couldn't update settings" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  if (endpoint.provider === "speko") return null;
  const resources = resourcesQuery.data ?? [];
  const destinationResources = resources.filter((resource) =>
    isIndividuallyToggleableResource(endpoint.provider, resource.type),
  );
  const toggleResource = (resource: ChatEndpointResource, enabled: boolean) =>
    saveResources.mutate({ id: resource.id, enabled });
  return (
    <section className="max-w-3xl space-y-7">
      {endpoint.provider === "imessage-photon" && <p className="text-sm text-muted-foreground">{endpoint.photonAllocation === "shared" ? t("chatEndpoint.photonShared", { defaultValue: "Shared Photon project · direct messages only. Enroll senders in Photon and link their Messages identities in Access. Groups cannot be enabled." }) : t("chatEndpoint.photonIndividual", { defaultValue: "Enable each group individually. Agent replies are visible to everyone in that group; only authorized senders can start work." })}</p>}
      {endpoint.provider === "telegram" && (
        <TelegramSettingsSection
          botUsername={endpoint.botUsername}
          telegramTransport={endpoint.setup?.telegramTransport}
        />
      )}
      {endpoint.provider === "microsoft-teams" && (
        <MicrosoftTeamsSettingsSection agentName={endpoint.assignedAgentName} />
      )}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">
          {endpoint.provider === "slack" || endpoint.provider === "microsoft-teams"
            ? t("chatEndpoint.allowedChannels", { defaultValue: "Allowed Channels" })
            : endpoint.provider === "telegram"
              ? t("chatEndpoint.allowedChatsGroups", { defaultValue: "Allowed Chats & Groups" })
              : t("chatEndpoint.destinations", { defaultValue: "Destinations" })}
        </h3>
        {resourcesView.kind === "error" ? <QueryErrorState size="inline" error={resourcesQuery.error} action={endpoint.provider === "slack" || endpoint.provider === "microsoft-teams" ? t("chatEndpoint.actionLoadChannels", { defaultValue: "load the channels" }) : endpoint.provider === "telegram" ? t("chatEndpoint.actionLoadChats", { defaultValue: "load the chats and groups" }) : t("chatEndpoint.actionLoadDestinations", { defaultValue: "load the destinations" })} onRetry={resourcesView.retry} retrying={resourcesView.isFetching} /> : resourcesQuery.isLoading || resourcesView.kind === "reconnecting" ? (
          <p className="text-sm text-muted-foreground">
            {endpoint.provider === "telegram"
              ? t("chatEndpoint.loadingChats", { defaultValue: "Loading chats and groups…" })
              : endpoint.provider === "microsoft-teams"
                ? t("chatEndpoint.loadingChannels", { defaultValue: "Loading channels…" })
                : t("chatEndpoint.loadingDestinations", { defaultValue: "Loading destinations…" })}
          </p>
        ) : destinationResources.length === 0 && endpoint.provider !== "slack" ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            {endpoint.provider === "telegram"
              ? t("chatEndpoint.telegramEmpty", { bot: endpoint.botUsername?.replace(/^@/, "") ?? "your_bot", defaultValue: "Add @{{bot}} to a Telegram group or forum to enable it here." })
              : endpoint.provider === "microsoft-teams"
                ? t("chatEndpoint.teamsEmpty", { name: endpoint.assignedAgentName, defaultValue: "Install {{name}} in a Microsoft Teams team to discover and enable its standard channels here." })
                : endpoint.provider === "imessage-photon"
                  ? endpoint.photonAllocation === "shared"
                    ? t("chatEndpoint.photonDmOnly", { defaultValue: "Direct messages are enabled automatically. Groups require a dedicated Photon line." })
                    : t("chatEndpoint.photonGroupHint", { number: endpoint.botExternalId ?? "this number", defaultValue: "Add {{number}} to an Apple Messages group and send a message to discover it here." })
                  : t("chatEndpoint.noDestinations", { defaultValue: "No destinations yet." })}
          </p>
        ) : (
          <div className={endpoint.provider === "slack" ? "space-y-1" : "divide-y divide-border border-y border-border"}>
            {destinationResources.map((resource) => (
              <div key={resource.id} className="py-3 space-y-3">
              <div className="flex items-center gap-3">
                <div className={cn("min-w-0 flex-1", ANALYTICS_MASK_CLASS)}>
                  <p className="truncate text-sm font-medium">
                    {resource.label}
                  </p>
                  {(resource.availability !== "available" || resource.detail) && <p className="text-xs text-muted-foreground">
                    {resource.availability === "available"
                      ? resource.detail
                      : t("chatEndpoint.unavailableAtProvider", { defaultValue: "Unavailable at the provider" })}
                  </p>}
                  {resource.participants?.length ? <p className="mt-1 break-words text-xs text-muted-foreground">{t("chatEndpoint.participants", { defaultValue: "Participants:" })} {resource.participants.join(", ")}</p> : null}
                </div>
                <ToggleSwitch
                  aria-label={t("chatEndpoint.enableResource", { label: resource.label, defaultValue: "Enable {{label}}" })}
                  checked={resource.enabled}
                  disabled={
                    endpoint.photonAllocation === "shared" ||
                    resource.availability !== "available" ||
                    saveResources.isPending
                  }
                  onCheckedChange={(enabled) =>
                    toggleResource(resource, enabled)
                  }
                />
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground">{t("chatEndpoint.taskDefaults", { defaultValue: "Task defaults" })}</summary>
                <div className="pt-3"><ChatExecutionDefaults
                  companyId={endpoint.companyId}
                  value={resource.executionDefaults}
                  resource
                  onSave={async (executionDefaults) => {
                    const next = await chatEndpointsApi.updateResources(endpointId, [{ id: resource.id, executionDefaults }]);
                    queryClient.setQueryData(queryKeys.chatEndpoints.resources(endpointId), next);
                  }}
                /></div>
              </details>
              </div>
            ))}
            {endpoint.provider === "slack" && (
              <p className="py-3 text-sm text-muted-foreground">
                {t("chatEndpoint.inviteToChannel", { name: endpoint.assignedAgentName, defaultValue: "Invite {{name}} to a channel to add it" })}
              </p>
            )}
          </div>
        )}
      </div>
      {endpoint.provider !== "github" && (
        <div className="space-y-3">
          <SettingToggle
            label={t("chatEndpoint.allowDirectMessages", { defaultValue: "Allow direct messages" })}
            detail={
              endpoint.provider === "discord"
                ? t("chatEndpoint.discordDmHint", { defaultValue: "People must also enable Direct Messages in their shared Discord server's Privacy Settings." })
                : undefined
            }
            checked={endpoint.allowDirectMessages ?? false}
            pending={updateEndpoint.isPending}
            onChange={(allowDirectMessages) =>
              updateEndpoint.mutate({ allowDirectMessages })
            }
          />
          {endpoint.provider === "slack" && (
            <SettingToggle
              label={t("chatEndpoint.requireAtMention", { defaultValue: "Require at-mention in channels" })}
              detail={t("chatEndpoint.requireAtMentionHint", { defaultValue: "In channels, require an @mention to start a conversation with this bot. Replies in existing threads and direct messages do not require an @mention. Direct messages must be allowed above." })}
              checked={endpoint.requireAtMention ?? false}
              pending={updateEndpoint.isPending}
              onChange={(requireAtMention) =>
                updateEndpoint.mutate({ requireAtMention })
              }
            />
          )}
          {endpoint.provider === "microsoft-teams" && (
            <SettingToggle
              label={t("chatEndpoint.allowGroupChats", { defaultValue: "Allow group chats" })}
              detail={t("chatEndpoint.allowGroupChatsHint", { defaultValue: "The bot may participate in group chats where it is installed." })}
              checked={endpoint.allowGroupChats ?? false}
              pending={updateEndpoint.isPending}
              onChange={(allowGroupChats) =>
                updateEndpoint.mutate({ allowGroupChats })
              }
            />
          )}
        </div>
      )}
      {(endpoint.provider === "slack" ||
        endpoint.provider === "telegram" ||
        endpoint.provider === "microsoft-teams") && <ChatCommunicationInstructions
        key={endpoint.id}
        value={endpoint.communicationInstructions ?? ""}
        onSave={async (communicationInstructions) => {
          const next = await chatEndpointsApi.update(endpointId, { communicationInstructions });
          queryClient.setQueryData(queryKeys.chatEndpoints.detail(endpointId), next);
        }}
      />}
      {endpoint.provider === "microsoft-teams" && (
        <MicrosoftTeamsPackageSettings
          endpoint={endpoint}
          avatarUrl={avatarUrl}
          onEndpointSaved={(next) =>
            queryClient.setQueryData(
              queryKeys.chatEndpoints.detail(endpointId),
              next,
            )
          }
        />
      )}
      {endpoint.provider === "telegram" && avatarUrl && (
        <TelegramAvatarSettings
          agentName={endpoint.assignedAgentName}
          botUsername={endpoint.botUsername}
          avatarUrl={avatarUrl}
        />
      )}
      {endpoint.provider === "slack" && <SlackSetupAdvanced label={t("chatEndpoint.slackTools", { defaultValue: "Slack tools" })}><SlackToolsSettings companyId={endpoint.companyId} endpointId={endpointId} /></SlackSetupAdvanced>}
      {endpoint.provider === "microsoft-teams" && <MicrosoftTeamsToolsSettings companyId={endpoint.companyId} endpointId={endpointId} />}
    </section>
  );
}

function SettingToggle({
  label,
  detail,
  checked,
  pending,
  onChange,
}: {
  label: string;
  detail?: string;
  checked: boolean;
  pending: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>
      <ToggleSwitch
        aria-label={label}
        checked={checked}
        disabled={pending}
        onCheckedChange={onChange}
      />
    </div>
  );
}

function Access({
  endpointId,
  allowUnlinked,
  endpoint,
}: {
  endpointId: string;
  allowUnlinked: boolean;
  endpoint: ChatEndpoint;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [confirmationUrl, setConfirmationUrl] = useState<string | null>(null);
  const [joinCommandCopied, setJoinCommandCopied] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [confirmationFor, setConfirmationFor] = useState<string | null>(null);
  const joinCommand = `${endpoint.setup?.slackApp?.command ?? endpoint.setup?.command ?? "/paperclip"} connect`;
  const linksQuery = useQuery({
    queryKey: queryKeys.chatEndpoints.principals(endpointId),
    queryFn: () => chatEndpointsApi.listPrincipals(endpointId),
    refetchInterval: 5000,
  });
  const linksView = useQueryView(linksQuery);
  const updatePolicy = useMutation({
    mutationFn: (value: boolean) =>
      chatEndpointsApi.update(endpointId, { allowUnlinkedPeople: value }),
    onSuccess: (next) =>
      queryClient.setQueryData(
        queryKeys.chatEndpoints.detail(endpointId),
        next,
      ),
    onError: (error) => pushToast({ title: t("chatEndpoint.couldNotUpdateAccess", { defaultValue: "Couldn't update access" }), body: describeError(error).body, tone: "error" }),
  });
  const createIntent = useMutation({
    mutationFn: (principalId: string) =>
      chatEndpointsApi.createLinkIntent(endpointId, principalId),
    onSuccess: ({ confirmationUrl }) => {
      setConfirmationUrl(
        new URL(confirmationUrl, window.location.origin).toString(),
      );

    },
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotCreateLink", { defaultValue: "Couldn't create identity link" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  const revoke = useMutation({
    mutationFn: (principalId: string) =>
      chatEndpointsApi.revokeLink(endpointId, principalId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.chatEndpoints.principals(endpointId) }),
    onError: (error) => pushToast({ title: t("chatEndpoint.couldNotDisconnect", { defaultValue: "Couldn't disconnect account" }), body: describeError(error).body, tone: "error" }),
  });
  const links = linksQuery.data ?? [];
  return (
    <section className="max-w-3xl space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("chatEndpoint.people", { defaultValue: "People" })}</h2>
        {endpoint.provider === "telegram" && (
          <TelegramInviteDialog
            assignedAgentName={endpoint.assignedAgentName}
            botUsername={endpoint.botUsername}
          />
        )}
        {endpoint.provider === "microsoft-teams" && (
          <MicrosoftTeamsInviteDialog
            assignedAgentName={endpoint.assignedAgentName}
          />
        )}
        {endpoint.provider === "imessage-photon" && (
          <Dialog>
            <DialogTrigger asChild><Button>{t("chatEndpoint.invitePeople", { defaultValue: "Invite people" })}</Button></DialogTrigger>
            <DialogContent className={ANALYTICS_MASK_CLASS}>
              <DialogHeader>
                <DialogTitle>{t("chatEndpoint.invitePeopleToText", { name: endpoint.assignedAgentName, defaultValue: "Invite people to text {{name}}" })}</DialogTitle>
                <DialogDescription>
                  {endpoint.photonAllocation === "shared"
                    ? t("chatEndpoint.invitePhotonShared", { defaultValue: "Enroll each person in Photon first, then link their Messages identity in Paperclip." })
                    : t("chatEndpoint.invitePhotonIndividual", { number: endpoint.botExternalId ?? "this number", name: endpoint.assignedAgentName, defaultValue: "Share {{number}} with someone in your company so they can text {{name}}." })}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <ol className="list-decimal space-y-3 pl-5">
                  {endpoint.photonAllocation === "shared" ? (
                    <>
                      <li>{t("chatEndpoint.photonStep1", { defaultValue: "Enroll the person in your Photon project's Users page and get their assigned number." })}</li>
                      <li>{t("chatEndpoint.photonStep2", { defaultValue: "Have them send a fresh iMessage to that assigned number." })}</li>
                      <li>{t("chatEndpoint.photonStep3", { defaultValue: "Create their personal confirmation link here in Paperclip and share it so they can sign in and confirm." })}</li>
                    </>
                  ) : (
                    <>
                      <li>{t("chatEndpoint.photonStep1b", { number: endpoint.botExternalId ?? "this Photon number", defaultValue: "Have them send a fresh iMessage to {{number}}." })}</li>
                      <li>{t("chatEndpoint.photonStep3", { defaultValue: "Create their personal confirmation link here in Paperclip and share it so they can sign in and confirm." })}</li>
                      <li>{t("chatEndpoint.photonStep4", { name: endpoint.assignedAgentName, defaultValue: "Once confirmed, any text they send starts or continues a task with {{name}}." })}</li>
                    </>
                  )}
                </ol>
                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      const instructions = endpoint.photonAllocation === "shared"
                        ? t("chatEndpoint.photonInviteShared", { name: endpoint.assignedAgentName, defaultValue: "Text {{name}} on iMessage: once you're enrolled in Photon, send a fresh iMessage to your assigned Photon number, then open the personal Paperclip confirmation link I share to confirm your account." })
                        : t("chatEndpoint.photonInviteIndividual", { name: endpoint.assignedAgentName, number: endpoint.botExternalId ?? "our Photon number", defaultValue: "Text {{name}} on iMessage at {{number}}. Send a fresh message, then open the personal Paperclip confirmation link I share to confirm your account." });
                      void copyTextToClipboard(instructions).then(
                        () => setInviteCopied(true),
                        () => pushToast({ title: t("chatEndpoint.couldNotCopyInvitation", { defaultValue: "Couldn't copy invitation" }), tone: "error" }),
                      );
                    }}
                  >
                    {inviteCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {inviteCopied ? t("chatEndpoint.invitationCopied", { defaultValue: "Invitation copied" }) : t("chatEndpoint.copyInvitation", { defaultValue: "Copy invitation" })}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
        {endpoint.provider === "slack" && <Dialog>
          <DialogTrigger asChild><Button>{t("chatEndpoint.invitePeople", { defaultValue: "Invite people" })}</Button></DialogTrigger>
          <DialogContent className={ANALYTICS_MASK_CLASS}>
            <DialogHeader>
              <DialogTitle>{t("chatEndpoint.invitePeopleToTalk", { name: endpoint.assignedAgentName, defaultValue: "Invite people to talk to {{name}}" })}</DialogTitle>
              <DialogDescription>{t("chatEndpoint.slackInviteDesc", { defaultValue: "Share these instructions with someone in your Slack workspace." })}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <ol className="list-decimal space-y-3 pl-5">
                <li>{t("chatEndpoint.slackInviteStep1", { command: joinCommand, defaultValue: "Send {{command}} in Slack." })}</li>
                <li>{t("chatEndpoint.slackInviteStep2", { defaultValue: "Open the bot's private link and sign in to Paperclip to confirm your Slack account." })}</li>
                <li>{t("chatEndpoint.slackInviteStep3", { defaultValue: "If you're new to this organization, request access and wait for an admin to approve." })}</li>
              </ol>
              <p className="text-muted-foreground">{t("chatEndpoint.confirmationLinkNote", { defaultValue: "The confirmation link is personal and expires after 15 minutes." })}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" onClick={() => {
                  void copyTextToClipboard(joinCommand).then(() => setJoinCommandCopied(true), () => pushToast({ title: t("chatEndpoint.couldNotCopyCommand", { defaultValue: "Couldn't copy the command" }), tone: "error" }));
                }}>{joinCommandCopied ? <Check className="size-4" /> : <Copy className="size-4" />}{joinCommandCopied ? t("chatEndpoint.copied", { defaultValue: "Copied" }) : t("chatEndpoint.copyCommand", { defaultValue: "Copy command" })}</Button>
                <Button onClick={() => {
                  const workspace = endpoint.providerAccountId ? `https://app.slack.com/client/${encodeURIComponent(endpoint.providerAccountId)}` : "https://app.slack.com/";
                  void copyTextToClipboard(t("chatEndpoint.slackInviteCopy", { name: endpoint.assignedAgentName, workspace, command: joinCommand, defaultValue: "Talk to {{name}} in Slack: {{workspace}}\nSend {{command}}, then open the bot's private link and sign in to Paperclip to confirm your account. If you're new to the organization, request access for an admin to approve." })).then(() => setInviteCopied(true), () => pushToast({ title: t("chatEndpoint.couldNotCopyInvitation", { defaultValue: "Couldn't copy invitation" }), tone: "error" }));
                }}>{inviteCopied ? <Check className="size-4" /> : <Copy className="size-4" />}{inviteCopied ? t("chatEndpoint.invitationCopied", { defaultValue: "Invitation copied" }) : t("chatEndpoint.copyInvitation", { defaultValue: "Copy invitation" })}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>}
      </div>
      <p className="text-sm text-muted-foreground">{t("chatEndpoint.linkedAccountsNote", { defaultValue: "People with linked accounts use their own Paperclip permissions." })} <Link className="underline underline-offset-4" to="/company/settings/members">{t("chatEndpoint.manageMembers", { defaultValue: "Manage members" })}</Link></p>
      {confirmationUrl && (
        <div className="space-y-2 border-y border-border py-3">
          <p className={cn("text-sm font-medium", ANALYTICS_MASK_CLASS)}>{t("chatEndpoint.confirmAccount", { name: confirmationFor ?? t("chatEndpoint.thisAccount", { defaultValue: "this account" }), defaultValue: "Confirm {{name}}" })}</p>
          <p className="text-xs text-muted-foreground">{t("chatEndpoint.shareOnlyThisPerson", { defaultValue: "Share only with this person. They must sign in and confirm their own account." })}</p>
          <p className={cn("break-all text-xs text-muted-foreground", ANALYTICS_NO_CAPTURE_CLASS)}>
            {confirmationUrl}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              void copyTextToClipboard(confirmationUrl).then(
                () =>
                  pushToast({
                    title: t("chatEndpoint.confirmationLinkCopied", { defaultValue: "Confirmation link copied" }),
                    tone: "success",
                  }),
                () =>
                  pushToast({
                    title: t("chatEndpoint.couldNotCopyLink", { defaultValue: "Couldn't copy the link" }),
                    body: t("chatEndpoint.selectAndCopy", { defaultValue: "Select and copy it manually." }),
                    tone: "error",
                  }),
              );
            }}
          >
            <Copy />
            {t("chatEndpoint.copyLink", { defaultValue: "Copy link" })}
          </Button>
        </div>
      )}
      <div className="space-y-2">
        {linksQuery.isPending || linksView.kind === "reconnecting" ? <p role="status" className="text-sm text-muted-foreground">{t("chatEndpoint.loadingPeople", { defaultValue: "Loading people…" })}</p> : linksView.kind === "error" ? <QueryErrorState size="inline" error={linksQuery.error} action={t("chatEndpoint.actionLoadPeople", { defaultValue: "load people" })} onRetry={linksView.retry} retrying={linksView.isFetching} /> : links.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            {t("chatEndpoint.noLinkedAccounts", { defaultValue: "No linked accounts yet. Invite someone to connect." })}
          </p>
        ) : (
          <div role="list" aria-label={t("chatEndpoint.people", { defaultValue: "People" })} className="divide-y divide-border border-y border-border">
            {links.map((link) => (
              <div
                key={link.id}
                role="listitem"
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Avatar aria-hidden="true">
                    {link.paperclipUserImage && <AvatarImage src={link.paperclipUserImage} alt="" />}
                    <AvatarFallback>{deriveInitials(link.paperclipUserLabel ?? link.externalLabel)}</AvatarFallback>
                  </Avatar>
                  <div className={cn("min-w-0", ANALYTICS_MASK_CLASS)}>
                    <p className="truncate text-sm" title={link.paperclipUserLabel ?? link.externalLabel}>{link.paperclipUserLabel ?? link.externalLabel}</p>
                    {(link.status !== "linked" || link.externalLabel !== link.paperclipUserLabel) && <p className="text-xs text-muted-foreground">
                      {link.status === "revoked" ? t("chatEndpoint.disconnected", { defaultValue: "Disconnected" }) : link.status === "linked"
                        ? link.externalLabel
                        : t("chatEndpoint.waitingConfirmation", { defaultValue: "Waiting for account confirmation" })}
                    </p>}
                  </div>
                </div>
                {link.status === "linked" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={revoke.isPending}
                    onClick={() => revoke.mutate(link.principalId)}
                  >
                    <Unlink />
                    {t("chatEndpoint.disconnect", { defaultValue: "Disconnect" })}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={createIntent.isPending}
                    onClick={() => { setConfirmationUrl(null); setConfirmationFor(link.externalLabel); createIntent.mutate(link.principalId); }}
                  >
                    {t("chatEndpoint.createConfirmationLink", { defaultValue: "Create confirmation link" })}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <SlackSetupAdvanced label={t("chatEndpoint.guestAccess", { defaultValue: "Guest access" })}>
        <SettingToggle label={t("chatEndpoint.allowUnlinkedPeople", { defaultValue: "Allow unlinked people" })}
          detail={t("chatEndpoint.allowUnlinkedHint", { defaultValue: "People without linked accounts can start isolated tasks. They cannot approve actions, spend, or manage access. Requests are refused when isolation is unavailable." })}
          checked={allowUnlinked} pending={updatePolicy.isPending} onChange={value => updatePolicy.mutate(value)} />
      </SlackSetupAdvanced>
      {endpoint.provider === "slack" && <SlackSetupAdvanced label={t("chatEndpoint.personalSlackSearch", { defaultValue: "Personal Slack search" })}><SlackSearchAccess companyId={endpoint.companyId} endpointId={endpointId} /></SlackSetupAdvanced>}
    </section>
  );
}

function Conversations({
  endpointId,
  provider,
}: {
  endpointId: string;
  provider: ChatProvider;
}) {
  const query = useQuery({
    queryKey: queryKeys.chatEndpoints.conversations(endpointId),
    queryFn: () => chatEndpointsApi.listConversations(endpointId),
    ...liveChatQueryOptions,
  });
  const view = useQueryView(query);
  return (
    <section className="space-y-4">
      {query.isPending || view.kind === "reconnecting" ? <p role="status" className="text-sm text-muted-foreground">{t("chatEndpoint.loadingConversations", { defaultValue: "Loading conversations…" })}</p> : view.kind === "error" ? (
        <QueryErrorState error={query.error} action={t("chatEndpoint.actionLoadConversations", { defaultValue: "load the conversations" })} onRetry={view.retry} retrying={view.isFetching} />
      ) : <ChatConversationList rows={query.data ?? []} provider={provider} />}
    </section>
  );
}

function Activity({
  endpointId,
  endpoint,
}: {
  endpointId: string;
  endpoint: Awaited<ReturnType<typeof chatEndpointsApi.get>>;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [removeOpen, setRemoveOpen] = useState(false);
  const [resolutionItem, setResolutionItem] = useState<ChatActivityItem | null>(
    null,
  );
  const [cursors, setCursors] = useState<Array<string | undefined>>([undefined]);
  const cursor = cursors[cursors.length - 1];
  useEffect(() => setCursors([undefined]), [endpointId]);
  const query = useQuery({
    queryKey: [...queryKeys.chatEndpoints.activity(endpointId), cursor ?? null],
    queryFn: () => chatEndpointsApi.listActivityPage(endpointId, cursor),
    ...liveChatQueryOptions,
    refetchInterval: cursor ? false : liveChatQueryOptions.refetchInterval,
  });
  const view = useQueryView(query);
  const activityLoaded = view.kind === "ready" || view.kind === "stale";
  const calls = useSpekoCallHistory(endpoint.companyId, endpointId, endpoint.provider === "speko" && !cursor);
  const replay = useMutation({
    mutationFn: (item: ChatActivityItem) =>
      item.kind === "publication"
        ? chatEndpointsApi.replayPublication(endpointId, item.id)
        : chatEndpointsApi.replayDelivery(endpointId, item.id),
    onSuccess: async (_result, item) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chatEndpoints.activity(endpointId),
      });
      pushToast({
        title: t("chatEndpoint.queuedForReplay", { kind: item.kind === "publication" ? t("chatEndpoint.publication", { defaultValue: "Publication" }) : t("chatEndpoint.delivery", { defaultValue: "Delivery" }), defaultValue: "{{kind}} queued for replay" }),
        tone: "success",
      });
    },
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotReplay", { defaultValue: "Couldn't replay activity" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  const resolveActivity = useMutation({
    mutationFn: (input: {
      item: ChatActivityItem;
      action: "mark_delivered" | "retry_anyway" | "cancel";
    }) => {
      if (input.item.kind === "publication") {
        return chatEndpointsApi.resolvePublication(
          endpointId,
          input.item.id,
          input.action,
          input.item.fileTransfer
            ? {
                phase: input.item.fileTransfer.phase,
                version: input.item.fileTransfer.version,
              }
            : undefined,
        );
      }
      return chatEndpointsApi.resolveAction(
        endpointId,
        input.item.id,
        input.action,
      );
    },
    onSuccess: async (_result, input) => {
      setResolutionItem(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chatEndpoints.activity(endpointId),
      });
      pushToast({
        title:
          input.item.actionType === "slash_task_start" &&
          input.action === "retry_anyway"
            ? t("chatEndpoint.taskStartRetried", { defaultValue: "Task start retried" })
            : input.item.actionType === "slash_task_start"
              ? t("chatEndpoint.taskStartCancelled", { defaultValue: "Task start cancelled" })
              : input.item.actionType === "provider_effect" &&
                  input.action === "mark_delivered"
                ? t("chatEndpoint.providerReplyDelivered", { defaultValue: "Provider reply marked delivered" })
                : input.item.actionType === "provider_effect" &&
                    input.action === "retry_anyway"
                  ? t("chatEndpoint.providerReplyRetried", { defaultValue: "Provider reply retried" })
                  : input.item.actionType === "provider_effect"
                    ? t("chatEndpoint.providerReplyCancelled", { defaultValue: "Provider reply cancelled" })
                    : input.action === "mark_delivered"
                      ? t("chatEndpoint.publicationDelivered", { defaultValue: "Publication marked delivered" })
                      : input.action === "retry_anyway"
                        ? t("chatEndpoint.publicationRetried", { defaultValue: "Publication queued for retry" })
                        : t("chatEndpoint.publicationCancelled", { defaultValue: "Publication cancelled" }),
        tone: "success",
      });
    },
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotResolve", { defaultValue: "Couldn't resolve activity" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  const lifecycle = useMutation({
    mutationFn: async (action: "pause" | "resume" | "remove") =>
      endpoint.provider === "agentmail"
        ? emailApi.control(endpointId, action)
        : chatEndpointsApi.setup(endpointId, { action }),
    onSuccess: async (next, action) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chatEndpoints.list(next.companyId),
      });
      if (endpoint.provider === "agentmail") {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["email-inboxes", next.companyId] }),
          queryClient.invalidateQueries({ queryKey: queryKeys.chatEndpoints.detail(endpointId) }),
        ]);
      }
      if (action === "remove") {
        navigate("/apps");
        return;
      }
      if (endpoint.provider !== "agentmail") queryClient.setQueryData(queryKeys.chatEndpoints.detail(endpointId), next);
      pushToast({
        title: action === "pause" ? t("chatEndpoint.connectionPaused", { defaultValue: "Connection paused" }) : t("chatEndpoint.connectionResumed", { defaultValue: "Connection resumed" }),
        tone: "success",
      });
    },
    onError: (error) =>
      pushToast({
        title: t("chatEndpoint.couldNotUpdateConnection", { defaultValue: "Couldn't update connection" }),
        body: describeError(error).body,
        tone: "error",
      }),
  });
  const rows = query.data?.items ?? [];
  const activityEntries = [
    ...(view.kind !== "error" ? rows.map(item => ({ kind: "connection" as const, id: `connection:${item.id}`, createdAt: item.createdAt, item })) : []),
    ...(!cursor && !calls.error ? calls.entries.map(entry => ({ kind: "call" as const, id: `call:${entry.session.id}`, createdAt: entry.session.createdAt, entry })) : []),
    ...(!cursor && !calls.incomingError ? calls.unapprovedCalls.map(call => ({ kind: "unapproved_call" as const, id: `unapproved:${call.id}`, createdAt: call.createdAt, call })) : []),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));

  const { status } = endpoint;
  const health = connectionHealthPresentation(endpoint);
  const lifecycleAction = lifecycle.variables;
  const callbackSurfaceRows = endpoint.setup?.callbackSurfaces
    ? ([
        [t("chatEndpoint.eventsApi", { defaultValue: "Events API" }), endpoint.setup.callbackSurfaces.events],
        [t("chatEndpoint.interactivity", { defaultValue: "Interactivity" }), endpoint.setup.callbackSurfaces.interactivity],
        [t("chatEndpoint.slashCommand", { defaultValue: "Slash command" }), endpoint.setup.callbackSurfaces.slashCommands],
      ] as const)
    : [];
  return (
    <section className="space-y-5" aria-label={t("chatEndpoint.connectionActivity", { defaultValue: "Connection activity" })}>
      <h2 className="text-lg font-semibold">{t("chatEndpoint.connectionActivity", { defaultValue: "Connection activity" })}</h2>
      {((status !== "active" && health.message) || health.error) && (
        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${status === "attention" || status === "revoked" ? "border-destructive/40 bg-destructive/5 text-destructive" : "border-border bg-muted/30 text-foreground"}`}
        >
          {(status === "attention" || status === "revoked") && (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            {health.message && <p>{health.message}</p>}
            {health.previousHealth && (
              <p className="mt-1 text-xs opacity-80">
                <span className="font-medium">{t("chatEndpoint.lastReportedHealth", { defaultValue: "Last reported health:" })}</span>{" "}
                {health.previousHealth}
              </p>
            )}
            {health.error && (
              <p className="mt-1 text-xs opacity-80">
                <span className="font-medium">{health.errorLabel}:</span>{" "}
                {health.error}
              </p>
            )}
          </div>
        </div>
      )}
      <details className="group rounded-lg border border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-medium chat-connection-health-summary">
          <span>{t("chatEndpoint.connectionHealthControls", { defaultValue: "Connection health and controls" })}</span>
          <span className="flex items-center gap-2">
            {endpoint.setup?.callbacksNeedUpdate && <span className="text-xs text-(--status-task-blocked)">{t("chatEndpoint.callbackUrlsNeedAttention", { defaultValue: "Callback URLs need attention" })}</span>}
            <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="space-y-5 border-t border-border p-4">
      {endpoint.provider === "slack" && callbackSurfaceRows.length > 0 && (
        <div
          className="space-y-3 text-sm"
        >
          <p className="font-medium">{t("chatEndpoint.slackCallbackHealth", { defaultValue: "Slack callback health" })}</p>
          <p className="text-xs text-muted-foreground">
            {endpoint.setup?.callbacksNeedUpdate
              ? t("chatEndpoint.slackCallbackNeedsUpdate", { defaultValue: "Slack callback URLs need an update. Save the current App Manifest, then exercise Events, Interactivity, and the registered command again." })
              : t("chatEndpoint.slackCallbackOk", { defaultValue: "Paperclip records each callback surface independently after Slack successfully calls it." })}
          </p>
          <div className="divide-y divide-border border-y border-border">
            {callbackSurfaceRows.map(([label, surface]) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <p className="text-xs font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">
                  {surface.status === "current"
                    ? t("chatEndpoint.current", { defaultValue: "Current" })
                    : surface.status === "stale"
                      ? t("chatEndpoint.staleUrl", { defaultValue: "Stale URL" })
                      : t("chatEndpoint.notObserved", { defaultValue: "Not observed" })}
                </p>
                {surface.observedAt && (
                  <p className="text-xs text-muted-foreground">
                    {t("chatEndpoint.lastObserved", { defaultValue: "Last observed" })}{" "}
                    <time
                      dateTime={surface.observedAt}
                      title={surface.observedAt}
                      className="font-mono"
                    >
                      {formatDateTime(surface.observedAt, {
                        includeSeconds: true,
                      })}
                    </time>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {status !== "archived" && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {status === "active" && (
              <Button
                variant="outline"
                disabled={lifecycle.isPending}
                onClick={() => lifecycle.mutate("pause")}
              >
                {lifecycle.isPending && lifecycleAction === "pause" ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Pause />
                )}
                {t("chatEndpoint.pause", { defaultValue: "Pause" })}
              </Button>
            )}
            {status === "paused" && (
              <Button
                variant="outline"
                disabled={lifecycle.isPending}
                onClick={() => lifecycle.mutate("resume")}
              >
                {lifecycle.isPending && lifecycleAction === "resume" ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Play />
                )}
                {t("chatEndpoint.resume", { defaultValue: "Resume" })}
              </Button>
            )}
            {[
              "active",
              "paused",
              "attention",
              "revoked",
              "draft",
              "verifying",
            ].includes(status) && (
              <Button
                variant="outline"
                disabled={lifecycle.isPending}
                onClick={() =>
                  navigate(
                    endpoint.provider === "agentmail" && status !== "draft" && status !== "verifying"
                      ? `/apps/chat/${endpoint.id}/settings`
                      : `/apps/chat/connect?provider=${endpoint.provider}&purpose=chat&resume=${endpoint.id}${status === "draft" || status === "verifying" ? "" : "&reconnect=1"}`,
                  )
                }
              >
                <RefreshCw />
                {status === "draft" || status === "verifying"
                  ? t("chatEndpoint.finishSetup", { defaultValue: "Finish setup" })
                  : t("chatEndpoint.reconnect", { defaultValue: "Reconnect" })}
              </Button>
            )}
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive"
              disabled={lifecycle.isPending}
              onClick={() => setRemoveOpen(true)}
            >
              <Trash2 />
              {t("chatEndpoint.removeConnection", { defaultValue: "Remove connection" })}
            </Button>
          </div>
          {status !== "draft" && status !== "verifying" && (
            <p className="text-xs text-muted-foreground">
              {providerLifecycleGuidance[endpoint.provider].reconnect}
            </p>
          )}
        </div>
      )}
        </div>
      </details>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">{t("chatEndpoint.recentActivity", { defaultValue: "Recent activity" })}</h3>
          {endpoint.provider === "speko" && !cursor && <Button size="sm" variant="ghost" onClick={() => { void query.refetch(); calls.onRetry(); }} disabled={query.isFetching || calls.loading}>{t("chatEndpoint.refresh", { defaultValue: "Refresh" })}</Button>}
        </div>
        {endpoint.provider === "agentmail" && rows.some((item) => item.kind === "publication" && item.status === "delivery_unknown") && (
          <p className="text-sm text-muted-foreground">
            {t("chatEndpoint.reviewUnconfirmedEmail", { defaultValue: "Review unconfirmed email delivery in the " })}
            <Link to={`/apps/chat/${endpointId}/conversations`} className="underline underline-offset-4">{t("chatEndpoint.conversationsTask", { defaultValue: "conversation's task" })}</Link>.
          </p>
        )}
        <div className="divide-y divide-border border-y border-border">
          {(query.isLoading || view.kind === "reconnecting" || calls.loading) && (
            <div className="flex items-center gap-2 py-5 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("chatEndpoint.loadingActivity", { defaultValue: "Loading activity…" })}
            </div>
          )}
          {view.kind === "error" && (
            <div className="py-4">
              <QueryErrorState
                error={query.error}
                action={t("chatEndpoint.actionLoadActivity", { defaultValue: "load the connection activity" })}
                onRetry={view.retry}
                retrying={view.isFetching}
              />
            </div>
          )}
          {endpoint.provider === "speko" && !cursor && [
            calls.error && t("chatEndpoint.callActivityFailed", { error: calls.error, defaultValue: "Call activity could not be loaded. {{error}}" }),
            calls.incomingError && t("chatEndpoint.unapprovedCallsFailed", { error: calls.incomingError, defaultValue: "Unapproved calls could not be loaded. {{error}}" }),
            calls.endError && t("chatEndpoint.callEndFailed", { error: calls.endError, defaultValue: "The call could not be ended. {{error}}" }),
          ].filter(Boolean).map((message) => <div key={String(message)} className="flex flex-wrap items-center justify-between gap-3 py-4"><p role="alert" className="text-sm text-destructive">{message}</p><Button size="sm" variant="outline" onClick={calls.onRetry}>{t("chatEndpoint.retryCalls", { defaultValue: "Retry calls" })}</Button></div>)}
          {activityEntries.map(entry => {
            if (entry.kind === "call") return <SpekoCallActivityItem key={entry.id} entry={entry.entry} presentation="activity" onEnd={calls.onEnd} ending={calls.endingSessionId === entry.entry.session.id} />;
            if (entry.kind === "unapproved_call") return <SpekoUnapprovedCallActivityItem key={entry.id} call={entry.call} presentation="activity" />;
            const item = entry.item;
            return (
              <div
                key={entry.id}
                data-activity-kind="connection"
                className="flex items-start gap-3 px-2 py-3 transition-colors hover:bg-accent/50"
              >
                <span className="mt-0.5 text-muted-foreground" aria-hidden="true">
                  {item.kind === "delivery" ? <ArrowDownLeft className="size-4" /> : item.kind === "publication" ? <ArrowUpRight className="size-4" /> : <ActivityIcon className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="min-w-0 flex-1 text-sm font-medium">{item.summary}</p>
                    <StatusBadge status={item.status} />
                    <time dateTime={item.createdAt} title={item.createdAt} className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {formatDateTime(item.createdAt, { includeSeconds: true })}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{activityKindLabels[item.kind]}</p>
                  {item.fileTransfer && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.fileTransfer.filename} —{" "}
                      {item.fileTransfer.phase.replaceAll("_", " ")}
                    </p>
                  )}
                  {item.detail && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {activityDetailLabel(item)}:
                      </span>{" "}
                      {item.detail}
                    </p>
                  )}
                </div>
                {endpoint.provider !== "agentmail" && isReplayEligible(item) && (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={t("chatEndpoint.replayFailed", { kind: item.kind, defaultValue: "Replay failed {{kind}}" })}
                    disabled={replay.isPending}
                    onClick={() => replay.mutate(item)}
                  >
                    {replay.isPending && replay.variables?.id === item.id ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <RefreshCw />
                    )}
                    {t("chatEndpoint.replay", { defaultValue: "Replay" })}
                  </Button>
                )}
                {endpoint.provider !== "agentmail" && isResolutionEligible(item) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setResolutionItem(item)}
                  >
                    {t("chatEndpoint.resolve", { defaultValue: "Resolve" })}
                  </Button>
                )}
              </div>
            );
          })}
          {activityLoaded && !calls.loading && !calls.error && !calls.incomingError && activityEntries.length === 0 && (
            <p className="py-5 text-sm text-muted-foreground">
              {t("chatEndpoint.noConnectionActivity", { defaultValue: "No connection activity yet." })}
            </p>
          )}
        </div>
      </div>
      <nav aria-label={t("chatEndpoint.activityPagination", { defaultValue: "Activity pagination" })} className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">{t("chatEndpoint.page", { n: cursors.length, defaultValue: "Page {{n}}" })}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled={cursors.length === 1 || query.isFetching} onClick={() => setCursors((pages) => pages.slice(0, -1))}>{t("chatEndpoint.previous", { defaultValue: "Previous" })}</Button>
          <Button size="sm" variant="outline" disabled={!query.data?.nextCursor || query.isFetching || view.kind === "error"} onClick={() => { if (query.data?.nextCursor) setCursors((pages) => [...pages, query.data.nextCursor!]); }}>{t("chatEndpoint.next", { defaultValue: "Next" })}</Button>
        </div>
      </nav>
      <AlertDialog
        open={resolutionItem !== null}
        onOpenChange={(open) => !open && setResolutionItem(null)}
      >
        <AlertDialogContent className={ANALYTICS_MASK_CLASS}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {resolutionItem?.actionType === "slash_task_start"
                ? t("chatEndpoint.resolveTaskStart", { defaultValue: "Resolve unconfirmed task start" })
                : resolutionItem?.actionType === "provider_effect"
                  ? t("chatEndpoint.resolveProviderReply", { defaultValue: "Resolve unconfirmed provider reply" })
                  : t("chatEndpoint.resolveDelivery", { defaultValue: "Resolve unconfirmed delivery" })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {resolutionItem?.actionType === "slash_task_start"
                ? t("chatEndpoint.resolveTaskStartDesc", { defaultValue: "Paperclip lost confirmation after asking Slack to start the task. Check Slack first. Retrying can create a duplicate starter message and task." })
                : resolutionItem?.actionType === "provider_effect"
                  ? t("chatEndpoint.resolveProviderReplyDesc", { defaultValue: "Paperclip lost confirmation after sending this provider reply. Check the provider first. Marking it delivered applies any pending Paperclip state change; retrying can create a duplicate message." })
                  : resolutionItem
                    ? activityResolutionDescription(resolutionItem)
                    : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:flex-wrap">
            <AlertDialogCancel disabled={resolveActivity.isPending}>
              {t("chatEndpoint.keepUnresolved", { defaultValue: "Keep unresolved" })}
            </AlertDialogCancel>
            {resolutionItem &&
              activityResolutionActions(resolutionItem).includes("cancel") && (
                <Button
                  variant="outline"
                  disabled={resolveActivity.isPending}
                  onClick={() =>
                    resolutionItem &&
                    resolveActivity.mutate({
                      item: resolutionItem,
                      action: "cancel",
                    })
                  }
                >
                  {resolutionItem.actionType === "slash_task_start"
                    ? t("chatEndpoint.cancelTaskStart", { defaultValue: "Cancel task start" })
                    : resolutionItem.actionType === "provider_effect"
                      ? t("chatEndpoint.cancelProviderReply", { defaultValue: "Cancel provider reply" })
                      : resolutionItem.fileTransfer
                        ? t("chatEndpoint.cancelFileTransfer", { defaultValue: "Cancel file transfer" })
                        : t("chatEndpoint.cancelPublication", { defaultValue: "Cancel publication" })}
                </Button>
              )}
            {resolutionItem &&
              activityResolutionActions(resolutionItem).includes(
                "retry_anyway",
              ) && (
                <Button
                  variant="outline"
                  disabled={resolveActivity.isPending}
                  onClick={() =>
                    resolutionItem &&
                    resolveActivity.mutate({
                      item: resolutionItem,
                      action: "retry_anyway",
                    })
                  }
                >
                  {resolutionItem.fileTransfer
                    ? t("chatEndpoint.retryFileNotification", { defaultValue: "Retry file notification" })
                    : t("chatEndpoint.retryAnyway", { defaultValue: "Retry anyway" })}
                </Button>
              )}
            {resolutionItem &&
              activityResolutionActions(resolutionItem).includes(
                "mark_delivered",
              ) && (
                <AlertDialogAction
                  disabled={resolveActivity.isPending}
                  onClick={(event) => {
                    event.preventDefault();
                    if (resolutionItem) {
                      resolveActivity.mutate({
                        item: resolutionItem,
                        action: "mark_delivered",
                      });
                    }
                  }}
                >
                  {t("chatEndpoint.markDelivered", { defaultValue: "Mark delivered" })}
                </AlertDialogAction>
              )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <AlertDialogContent className={ANALYTICS_MASK_CLASS}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("chatEndpoint.removeThisConnection", { defaultValue: "Remove this connection?" })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("chatEndpoint.removeConnectionDesc", { name: endpoint.assignedAgentName, provider: providerNames[endpoint.provider], defaultValue: "{{name}} will stop receiving new work from {{provider}}. Existing Paperclip tasks remain available." })}{" "}
              {providerLifecycleGuidance[endpoint.provider].remove}
              {endpoint.provider === "slack" && (
                <> <a
                  href={endpoint.setup?.slackRegistration?.managementUrl ?? "https://api.slack.com/apps"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >{t("chatEndpoint.openSlackAppSettings", { defaultValue: "Open Slack app settings" })}</a> {t("chatEndpoint.toManageSlackApp", { defaultValue: "to manage or delete the Slack app." })}</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("chatEndpoint.cancel", { defaultValue: "Cancel" })}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={lifecycle.isPending}
              onClick={() => lifecycle.mutate("remove")}
            >
              {lifecycle.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {t("chatEndpoint.removeConnection", { defaultValue: "Remove connection" })}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
