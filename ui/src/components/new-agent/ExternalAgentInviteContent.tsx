import { useId } from "react";
import { AGENT_ROLES, AGENT_ROLE_LABELS } from "@paperclipai/shared";
import type { MuseInvitationDraft } from "@/lib/muse-invitation-draft";
import { Input } from "../ui/input";
import { Link } from "@/lib/router";
import { ArrowLeft, Bot, Check, Circle, CircleAlert, Loader2 } from "lucide-react";
import { AdapterMark } from "../AdapterMark";
import { AgentSetupPrompt } from "../AgentSetupPrompt";
import { Button } from "../ui/button";
import { DialogDescription, DialogTitle } from "../ui/dialog";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";

export type ExternalAgentPreset = "dot" | "grok_bot" | "muse" | "hermes" | "other";
export type DotConnectionState = {
  phase: "waiting" | "connected" | "subscribed" | "testing" | "finishing" | "ready";
  problem?: "event_timeout" | "prompt_unavailable" | "offline" | "agent_unavailable";
};

const presets = [
  { id: "dot", name: t("extInvite.presetDot", { defaultValue: "Dot" }), adapter: "openai_dot", description: t("extInvite.presetDotDesc", { defaultValue: "Your Dot in ChatGPT" }) },
  { id: "grok_bot", name: t("extInvite.presetGrok", { defaultValue: "Grok Bot" }), adapter: "grok_bot", description: t("extInvite.presetGrokDesc", { defaultValue: "An existing Bot in Grok" }) },
  { id: "muse", name: t("extInvite.presetMuse", { defaultValue: "Muse — Personal agent" }), adapter: "muse", description: t("extInvite.presetMuseDesc", { defaultValue: "Your personal Muse at muse.ai" }) },
  { id: "hermes", name: t("extInvite.presetHermes", { defaultValue: "Hermes" }), adapter: "hermes_gateway", description: t("extInvite.presetHermesDesc", { defaultValue: "An existing Hermes agent" }) },
  { id: "other", name: t("extInvite.presetOther", { defaultValue: "Other" }), adapter: "http", description: t("extInvite.presetOtherDesc", { defaultValue: "Any agent that can connect to Paperclip" }) },
] as const;

export function ExternalAgentPresetPicker({ onSelect, dotDisabledReason, grokDisabledReason, museEnabled = false }: { onSelect: (preset: ExternalAgentPreset) => void; dotDisabledReason?: string; grokDisabledReason?: string; museEnabled?: boolean }) {
  return <div className={cn("grid grid-cols-2 gap-3", !museEnabled && "sm:grid-cols-4")}>
    {presets.filter(preset => preset.id !== "muse" || museEnabled).map(preset => <button
      key={preset.id}
      type="button"
      onClick={() => onSelect(preset.id)}
      disabled={preset.id === "dot" && !!dotDisabledReason || preset.id === "grok_bot" && !!grokDisabledReason}
      title={preset.id === "dot" ? dotDisabledReason : preset.id === "grok_bot" ? grokDisabledReason : undefined}
      className="flex aspect-square flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-3 py-4 text-center transition-colors disabled:opacity-50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <AdapterMark type={preset.adapter} className="size-8" />
      <span className="text-sm font-medium">{preset.name}</span>
      <span className="sr-only">{preset.description}</span>
    </button>)}
  </div>;
}

const checks = [
  { title: t("extInvite.checkConnected", { defaultValue: "Connected to Paperclip" }), description: t("extInvite.checkConnectedDesc", { defaultValue: "Your Dot has connected to this agent." }) },
  { title: t("extInvite.checkUpdates", { defaultValue: "Task updates enabled" }), description: t("extInvite.checkUpdatesDesc", { defaultValue: "Your Dot is subscribed to new assignments and messages." }) },
  { title: t("extInvite.checkTest", { defaultValue: "Test event confirmed" }), description: t("extInvite.checkTestDesc", { defaultValue: "Your Dot received our test and replied to Paperclip." }) },
];

/** Controlled by server evidence in the invite controller, never by copying a prompt. */
export function DotConnectionChecks({ state }: { state: DotConnectionState }) {
  const completed = { waiting: 0, connected: 1, subscribed: 2, testing: 2, finishing: 3, ready: 3 }[state.phase];
  const message = state.problem === "agent_unavailable" ? t("extInvite.dotAgentUnavailable", { defaultValue: "Connection checks passed, but this agent cannot receive tasks. Resolve the agent's setup blocker in Paperclip." })
    : state.problem === "offline" ? t("extInvite.dotOffline", { defaultValue: "Connection updates paused. Reconnect to check the latest status." })
    : state.problem === "prompt_unavailable" ? t("extInvite.dotPromptUnavailable", { defaultValue: "This setup prompt was replaced in another window. Create a fresh prompt to continue." })
    : state.problem === "event_timeout" ? t("extInvite.dotEventTimeout", { defaultValue: "Your Dot connected, but hasn't confirmed the test event. Ask it to check Paperclip, then retry." })
    : state.phase === "finishing" ? t("extInvite.dotFinishing", { defaultValue: "Your Dot confirmed the test event. Paperclip is finishing agent setup." })
    : state.phase === "ready" ? t("extInvite.dotReady", { defaultValue: "Your Dot is ready for tasks. Messages can travel both ways." })
    : state.phase === "waiting" ? t("extInvite.dotWaiting", { defaultValue: "Watching for your Dot. Updates will appear here automatically." })
    : state.phase === "connected" ? t("extInvite.dotConnected", { defaultValue: "Your Dot connected. Waiting for it to enable task updates." })
    : t("extInvite.dotWaitingTest", { defaultValue: "Waiting for your Dot to confirm a test event. No task will be created." });
  return <section aria-label={t("extInvite.dotChecksAria", { defaultValue: "Dot connection checks" })} className="space-y-4">
    <ol className="space-y-4">
      {checks.map((check, index) => {
        const done = index < completed;
        const failed = index === completed && state.problem === "event_timeout";
        const active = index === completed && !state.problem;
        const Icon = done ? Check : failed ? CircleAlert : active ? Loader2 : Circle;
        return <li key={check.title} className="flex items-start gap-3" aria-current={active ? "step" : undefined}>
          <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", done ? "bg-accent text-foreground" : failed ? "text-destructive" : "text-muted-foreground")}>
            <Icon className={cn("size-4", active && "animate-spin motion-reduce:animate-none")} />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={cn("text-sm", done || active || failed ? "font-medium" : "text-muted-foreground")}>
              {check.title}<span className="sr-only">{done ? t("extInvite.srComplete", { defaultValue: ": complete" }) : failed ? t("extInvite.srNeedsAttention", { defaultValue: ": needs attention" }) : active ? t("extInvite.srInProgress", { defaultValue: ": in progress" }) : t("extInvite.srWaiting", { defaultValue: ": waiting" })}</span>
            </p>
            {done && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{check.description}</p>}
          </div>
        </li>;
      })}
    </ol>
    <p role={state.problem && state.problem !== "prompt_unavailable" ? "alert" : "status"} aria-live="polite" className={cn("text-sm leading-relaxed", state.problem && state.problem !== "prompt_unavailable" ? "text-destructive" : "text-muted-foreground")}>{message}</p>
  </section>;
}

export type MuseConnectionState = {
  paired: boolean;
  receiverDetected: boolean;
  backgroundReplyVerified: boolean;
  ready: boolean;
  finishing?: boolean;
  testing?: boolean;
  problem?: "no_recent_response" | "prompt_unavailable" | "offline" | "agent_unavailable" | "disconnected" | "disabled" | "connection_expired";
};

/** Receiver contact is separate from an authenticated, independent worker reply. */
export function MuseConnectionChecks({ state }: { state: MuseConnectionState }) {
  const milestones = [
    { title: t("extInvite.musePaired", { defaultValue: "Paired with Paperclip" }), done: state.paired, description: t("extInvite.musePairedDesc", { defaultValue: "Paperclip authorized the scoped Muse agent connection." }) },
    { title: t("extInvite.museReceiver", { defaultValue: "Receiver detected" }), done: state.receiverDetected, description: t("extInvite.museReceiverDesc", { defaultValue: "Paperclip received a public check from the detector. The background test verifies the connection." }) },
    { title: t("extInvite.museReply", { defaultValue: "Background reply verified" }), done: state.backgroundReplyVerified, description: t("extInvite.museReplyDesc", { defaultValue: "Muse replied to an independent background test." }) },
  ];
  const checksPassed = milestones.every(item => item.done);
  const message = state.problem === "offline" ? t("extInvite.museOffline", { defaultValue: "Connection updates paused. Refresh to check the latest evidence." })
    : state.problem === "disconnected" ? t("extInvite.museDisconnected", { defaultValue: "Disconnected. These are the last observed connection checks. Detector cleanup and worker stop evidence remain separate." })
    : state.problem === "connection_expired" ? t("extInvite.museExpired", { defaultValue: "This Muse connection expired. Reconnect Muse with a fresh setup prompt. Previous checks do not restore access." })
    : state.problem === "disabled" ? t("extInvite.museDisabled", { defaultValue: "Muse is disabled. These are the last observed connection checks; new work cannot start." })
    : state.problem === "prompt_unavailable" ? t("extInvite.musePromptUnavailable", { defaultValue: "This setup prompt was replaced or expired. Create a fresh prompt to continue." })
    : state.problem === "agent_unavailable" ? t("extInvite.museAgentUnavailable", { defaultValue: "Connection checks passed. Resolve this agent's setup or approval blocker before assigning tasks." })
    : state.problem === "no_recent_response" ? t("extInvite.museNoRecentResponse", { defaultValue: "No recent response. Open Muse to check the current conversation and hostname permission, then test again. Silence does not identify a permission problem." })
    : state.testing ? t("extInvite.museTesting", { defaultValue: "Waiting for Muse to reply to the current background test." })
    : checksPassed && state.ready ? t("extInvite.museReady", { defaultValue: "Muse is connected. Check each task to see whether Muse has accepted it." })
    : checksPassed ? t("extInvite.museChecksPassed", { defaultValue: "All connection checks passed. Paperclip is finishing agent setup." })
    : !state.paired ? t("extInvite.museWatchingPair", { defaultValue: "Watching for Muse to pair. Copy the setup prompt into your current Muse conversation." })
    : !state.receiverDetected ? t("extInvite.museWaitingReceiver", { defaultValue: "Muse is paired. Waiting for the first persisted receiver contact." })
    : t("extInvite.museWaitingReply", { defaultValue: "Receiver detected. Waiting for Muse to reply to the background test." });
  return <section aria-label={t("extInvite.museChecksAria", { defaultValue: "Muse connection checks" })} className="space-y-4">
    <ol className="space-y-4">
      {milestones.map(item => <li key={item.title} className="flex items-start gap-3">
        <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", item.done ? "bg-accent text-foreground" : "text-muted-foreground")}>
          {item.done ? <Check className="size-4" /> : <Circle className="size-4" />}
        </span>
        <div className="min-w-0 pt-0.5">
          <p className={cn("text-sm", item.done ? "font-medium" : "text-muted-foreground")}>
            {item.title}<span className="sr-only">{item.done ? t("extInvite.srComplete", { defaultValue: ": complete" }) : t("extInvite.srWaiting", { defaultValue: ": waiting" })}</span>
          </p>
          {item.done && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>}
        </div>
      </li>)}
    </ol>
    <p role="status" aria-live="polite" className="text-sm leading-relaxed text-muted-foreground">{message}</p>
  </section>;
}

/** Shared presentation for the invitation flow. The caller owns invitations and watching. */
export function ExternalAgentInviteContent({
  preset, prompt, companyName, museAgentName, connection, onSelect, onBack, onClose, onCopied, onRetry, onNewPrompt,
  dotDisabledReason, grokDisabledReason, busy = false, error, approvalHref, museEnabled = false, museConnection, museDraft, onMuseDraftChange, onMuseContinue,
}: {
  museEnabled?: boolean;
  museAgentName?: string;
  museConnection?: MuseConnectionState;
  museDraft?: MuseInvitationDraft;
  onMuseDraftChange?: (draft: MuseInvitationDraft) => void;
  onMuseContinue?: () => void;
  dotDisabledReason?: string;
  grokDisabledReason?: string;
  busy?: boolean;
  error?: string;
  approvalHref?: string;
  preset: ExternalAgentPreset | null;
  prompt: string;
  companyName: string;
  connection: DotConnectionState;
  onSelect: (preset: ExternalAgentPreset) => void;
  onBack: () => void;
  onClose: () => void;
  onCopied: () => void;
  onRetry: () => void;
  onNewPrompt: () => void;
}) {
  const detailsId = useId();
  const muse = preset === "muse";
  const museDetails = muse && !!museDraft;
  const museAwaitingInvitation = muse && !museDetails && !museConnection && !approvalHref;
  const museReady = muse && !!museConnection?.ready && museConnection.paired && museConnection.receiverDetected && museConnection.backgroundReplyVerified && !museConnection.problem && !museConnection.testing;
  const provider = presets.find(item => item.id === preset);
  const dot = preset === "dot";
  const ready = museReady || (dot && connection.phase === "ready" && !connection.problem);
  const connecting = dot && connection.phase !== "waiting";
  const progressLabel = connection.problem === "agent_unavailable" ? t("extInvite.progressAgentUnavailable", { defaultValue: "Agent unavailable" })
    : connection.problem === "offline" ? t("extInvite.progressUpdatesPaused", { defaultValue: "Updates paused" })
    : connection.problem === "event_timeout" ? t("extInvite.progressNeedsAttention", { defaultValue: "Needs attention" })
    : connection.phase === "finishing" ? t("extInvite.progressFinishing", { defaultValue: "Finishing setup…" })
    : connection.phase === "connected" ? t("extInvite.progressConnecting", { defaultValue: "Connecting…" }) : t("extInvite.progressConfirming", { defaultValue: "Confirming connection…" });
  return <>
    <div className="min-h-0 space-y-6 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
      <div className="space-y-3 pr-5">
        {muse && <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" />{t("extInvite.back", { defaultValue: "Back" })}</Button>}
        {provider && <AdapterMark type={provider.adapter} className="size-10" />}
        <div className="space-y-2">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {!provider ? t("extInvite.inviteExternal", { defaultValue: "Invite an external agent" }) : muse ? ready ? t("extInvite.museConnected", { defaultValue: "Muse is connected" }) : museDetails || museAwaitingInvitation ? t("extInvite.inviteMuse", { defaultValue: "Invite your Muse" }) : t("extInvite.connectMuse", { defaultValue: "Connect your Muse" }) : dot ? ready ? t("extInvite.dotConnected", { defaultValue: "Your Dot is connected" }) : t("extInvite.connectDot", { defaultValue: "Connect your Dot" }) : preset === "hermes" ? t("extInvite.inviteHermes", { defaultValue: "Invite your Hermes agent" }) : t("extInvite.inviteAgent", { defaultValue: "Invite your agent" })}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {!provider ? t("extInvite.descNoProvider", { company: companyName, defaultValue: "Bring an agent you already use into {{company}}." })
              : muse ? museDetails ? t("extInvite.descMuseDetails", { company: companyName, defaultValue: "Give your personal Muse a name and role in {{company}}." })
              : museAwaitingInvitation ? t("extInvite.descMuseAwaiting", { defaultValue: "Muse requires an authenticated Paperclip instance with a public HTTPS URL and a company operator account." })
              : ready ? t("extInvite.descMuseReady", { company: companyName, defaultValue: "Muse can receive assignments and work with {{company}}." })
              : !prompt && !museConnection?.paired ? t("extInvite.descMuseChecking", { defaultValue: "We're checking whether this instance can prepare Muse setup." })
              : t("extInvite.descMusePrompt", { defaultValue: "Paste the setup prompt into your current Muse conversation. Complete Connect Paperclip if Muse asks, then approve this Paperclip hostname. Muse keeps the connection credential in its secure vault. The hostname permission applies to future requests." })
              : ready ? t("extInvite.descDotReady", { company: companyName, defaultValue: "Your Dot can now receive assignments and work with {{company}}." })
              : connection.problem === "agent_unavailable" ? t("extInvite.descDotUnavailable", { defaultValue: "Your Dot is connected. This agent must be available in Paperclip before it can receive assignments." })
              : connection.phase === "finishing" ? t("extInvite.descDotFinishing", { defaultValue: "Your Dot has connected and confirmed task updates. Paperclip is preparing it for assignments." })
              : connecting ? t("extInvite.descDotConnecting", { defaultValue: "Your Dot has connected. We're checking that task updates can travel both ways." })
              : dot ? t("extInvite.descDotPrompt", { defaultValue: "Copy the setup prompt and send it to your Dot in ChatGPT. Your Dot will connect itself; we'll watch for it here." })
              : t("extInvite.descCopyInvite", { agent: preset === "hermes" ? "Hermes " : "", defaultValue: "Copy the invitation prompt and send it to your {{agent}}agent. Approve its join request in Paperclip when it's ready." })}
          </DialogDescription>
        </div>
      </div>
      {error && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{error}</p>{!museAwaitingInvitation && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("extInvite.tryAgain", { defaultValue: "Try again" })}</Button>}</div>}
      {!provider ? <><ExternalAgentPresetPicker onSelect={onSelect} dotDisabledReason={dotDisabledReason} grokDisabledReason={grokDisabledReason} museEnabled={museEnabled} />
        {dotDisabledReason && <p className="text-sm text-muted-foreground">{dotDisabledReason}</p>}{grokDisabledReason && grokDisabledReason !== dotDisabledReason && <p className="text-sm text-muted-foreground">{grokDisabledReason}</p>}</>
        : approvalHref ? <p className="text-sm text-muted-foreground">{t("extInvite.approvalNeeded", { name: muse ? "Muse" : "Dot", defaultValue: "An organization admin needs to approve this agent before {{name}} can connect. This page will update after approval." })}</p>
        : museAwaitingInvitation ? busy ? <p role="status" className="text-sm text-muted-foreground">{t("extInvite.loadingMuseInvitation", { defaultValue: "Loading Muse invitation…" })}</p> : null
        : muse && busy && !museDetails && !prompt && !museConnection?.paired ? <p role="status" className="text-sm text-muted-foreground">{t("extInvite.loadingMuseSetup", { defaultValue: "Loading Muse setup…" })}</p>
        : museDetails ? <form id={detailsId} className="space-y-4" onSubmit={event => { event.preventDefault(); if (museDraft.name.trim() && !busy) onMuseContinue?.(); }}>
          <div className="space-y-2">
            <label htmlFor={`${detailsId}-name`} className="text-sm font-medium">{t("extInvite.agentName", { defaultValue: "Agent name" })}</label>
            <Input id={`${detailsId}-name`} disabled={busy} autoFocus maxLength={100} value={museDraft.name} placeholder="Muse" onChange={event => onMuseDraftChange?.({ ...museDraft, name: event.target.value })} />
          </div>
          <div className="space-y-2">
            <label htmlFor={`${detailsId}-role`} className="text-sm font-medium">{t("extInvite.role", { defaultValue: "Role" })}</label>
            <select id={`${detailsId}-role`} disabled={busy} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={museDraft.role} onChange={event => {
              const role = AGENT_ROLES.find(value => value === event.target.value);
              if (role) onMuseDraftChange?.({ ...museDraft, role });
            }}>{AGENT_ROLES.map(role => <option key={role} value={role}>{AGENT_ROLE_LABELS[role]}</option>)}</select>
          </div>
          <p className="text-xs text-muted-foreground">{t("extInvite.museOwnTools", { defaultValue: "Muse uses its own approved tools. Provider usage and cost are unavailable to Paperclip." })}</p>
        </form>
        : muse && museConnection ? <>
          {(museConnection.problem === "disconnected" || museConnection.problem === "connection_expired") && museAgentName && <p className="text-sm text-muted-foreground">
            {t("extInvite.reconnectMuseAgent", { name: museAgentName, company: companyName, defaultValue: "Reconnect {{name}} in {{company}} to your personal Muse. This keeps the same Paperclip agent." })}
          </p>}
          <MuseConnectionChecks state={museConnection} />
          {museConnection.problem === "no_recent_response" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("extInvite.testBackgroundReply", { defaultValue: "Test background reply" })}</Button>}
          {museConnection.problem === "offline" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("extInvite.refreshConnection", { defaultValue: "Refresh connection" })}</Button>}
          {!museConnection.paired && <a href="https://muse.ai" target="_blank" rel="noopener noreferrer" className="inline-flex text-sm text-foreground underline underline-offset-4">{t("extInvite.openMuse", { defaultValue: "Open Muse" })}</a>}
          <p className="text-xs text-muted-foreground">{t("extInvite.receiverLag", { defaultValue: "Receiver contact is persisted in batches and may lag. Setup never creates a task. Provider usage and cost are unavailable." })}</p>
        </>
        : busy && !prompt && connection.phase === "waiting" ? <p role="status" className="text-sm text-muted-foreground">{t("extInvite.preparingInvitation", { defaultValue: "Preparing your invitation…" })}</p> : dot ? <>
        <div className="border-t pt-6"><DotConnectionChecks state={connection} />
          {connection.phase === "waiting" && <p className="mt-4 text-xs text-muted-foreground">{t("extInvite.dotUsesOpenAI", { defaultValue: "Dot uses your OpenAI account. Provider usage and cost aren't reported to Paperclip." })}</p>}</div>
        {connection.problem === "event_timeout" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("extInvite.retryTestEvent", { defaultValue: "Retry test event" })}</Button>}
        {connection.problem === "offline" && <Button variant="outline" disabled={busy} onClick={onRetry}>{t("extInvite.reconnectUpdates", { defaultValue: "Reconnect updates" })}</Button>}
      </> : <p className="text-sm leading-relaxed text-muted-foreground">{t("extInvite.invitationIncludes", { company: companyName, defaultValue: "The invitation includes everything your agent needs to join {{company}}. You can review its request before granting access." })}</p>}
    </div>
    <div className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={muse ? onClose : provider ? onBack : onClose}>
          {provider && !muse && <ArrowLeft className="size-4" />}{muse ? ready ? t("extInvite.close", { defaultValue: "Close" }) : t("extInvite.saveExit", { defaultValue: "Save & exit" }) : provider ? t("extInvite.back", { defaultValue: "Back" }) : t("extInvite.cancel", { defaultValue: "Cancel" })}
        </Button>
      </div>
      {provider && (approvalHref ? <Button asChild><Link to={approvalHref} onClick={onClose}>{t("extInvite.reviewApproval", { defaultValue: "Review approval" })}</Link></Button>
        : museDetails ? <Button type="submit" form={detailsId} disabled={busy || !museDraft.name.trim()}>{busy ? t("extInvite.preparing", { defaultValue: "Preparing…" }) : t("extInvite.continue", { defaultValue: "Continue" })}</Button>
        : ready ? <Button onClick={onClose}>{t("extInvite.done", { defaultValue: "Done" })}</Button>
        : museAwaitingInvitation ? <Button disabled={busy} onClick={onRetry}>{busy ? t("extInvite.loadingSetup", { defaultValue: "Loading setup…" }) : t("extInvite.refreshSetup", { defaultValue: "Refresh setup" })}</Button>
        : muse ? museConnection?.problem === "disconnected" || museConnection?.problem === "connection_expired" ? <Button disabled={busy} onClick={onNewPrompt}>{t("extInvite.reconnectMuse", { defaultValue: "Reconnect Muse" })}</Button>
          : museConnection?.problem === "prompt_unavailable" ? <Button disabled={busy} onClick={onNewPrompt}>{t("extInvite.createNewPrompt", { defaultValue: "Create a new prompt" })}</Button>
          : !museConnection?.paired && prompt ? <AgentSetupPrompt key={prompt} prompt={prompt} label={t("extInvite.copySetupPrompt", { defaultValue: "Copy setup prompt" })} title={t("extInvite.connectMuseTitle", { defaultValue: "Connect your Muse" })} agent={{ name: "Muse", icon: <Bot className="size-5" /> }} description={t("extInvite.sendWholePromptMuse", { defaultValue: "Send this whole prompt to your current Muse conversation." })} align="end" className="min-w-0 shrink" onCopied={onCopied} />
          : busy ? <Button disabled>{t("extInvite.preparing", { defaultValue: "Preparing…" })}</Button>
          : <Button asChild><a href="https://muse.ai" target="_blank" rel="noopener noreferrer">{t("extInvite.openMuse", { defaultValue: "Open Muse" })}</a></Button>
        : connecting ? <Button disabled aria-live="polite">
          {!connection.problem && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {progressLabel}
        </Button>
        : dot && connection.problem === "prompt_unavailable" ? <Button disabled={busy} onClick={onNewPrompt}>{t("extInvite.createNewPrompt", { defaultValue: "Create a new prompt" })}</Button>
        : !prompt || busy ? <Button disabled>{busy ? t("extInvite.preparing", { defaultValue: "Preparing…" }) : t("extInvite.waitingForDot", { defaultValue: "Waiting for Dot…" })}</Button>
        : <AgentSetupPrompt
          key={preset}
          prompt={prompt}
          label={dot ? t("extInvite.copySetupPrompt", { defaultValue: "Copy setup prompt" }) : t("extInvite.copyInvitationPrompt", { defaultValue: "Copy invitation prompt" })}
          title={dot ? t("extInvite.connectDotTitle", { defaultValue: "Connect your Dot" }) : t("extInvite.inviteAgentTitle", { defaultValue: "Invite your agent" })}
          description={dot ? t("extInvite.sendPromptDot", { defaultValue: "Send this whole prompt to your Dot in ChatGPT." }) : t("extInvite.sendPromptAgent", { defaultValue: "Send this whole prompt to your agent." })}
          agent={dot ? { name: "Dot", src: "/brands/adapters/openai-dot.svg" } : undefined}
          align="end"
          className="min-w-0 shrink"
          onCopied={onCopied}
        />)}
    </div>
  </>;
}
