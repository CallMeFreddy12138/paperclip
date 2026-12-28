import { t } from "@/i18n";
import { ToolbarSearch } from "@/components/ToolbarSearch";
import { uiRefresh, uiStyle } from "@/lib/ui-refresh";
import { SpekoPhoneLineForm } from "@/components/voice/SpekoPhoneLine";
import { SpekoIncomingCallCard } from "@/components/voice/SpekoIncomingCalls";
import { SpekoCallHistoryView, SpekoCallActivityItem, SpekoUnapprovedCallActivityItem } from "@/components/voice/SpekoCallHistory";
import { SpekoPhoneCallbackForm } from "@/components/voice/SpekoPhoneCallback";
import { SpekoProviderSetup } from "@/components/voice/SpekoProviderSetup";
import { VoiceControls } from "@/components/voice/VoiceControls";
import { VoiceTranscript } from "@/components/voice/VoiceTranscript";
import { AnimatedDialogContent } from "@/components/AnimatedDialogContent";
import { MuseConnectionDetails } from "@/components/MuseRunnerConnection";
import { ExternalAgentPresetPicker, DotConnectionChecks, MuseConnectionChecks } from "@/components/new-agent/ExternalAgentInviteContent";
import { AgentMailApiKeyField } from "@/features/connections/AgentMailApiKeyField";
import { TaskBrowserFooter } from "@/components/task-side-panel/TaskBrowserFooter";
import { TaskBrowserActivity } from "@/components/task-side-panel/TaskBrowserActivity";
import type { TaskBrowser } from "@paperclipai/shared";
import { DispositionRecoveryNotice } from "../components/DispositionRecoveryNotice";
import { CloudSignIn } from "../components/CloudSignIn";
import { CloudAccessError } from "../components/CloudAccessGate";
import { SetupPrompt } from "./apps/chat/SetupPrompt";
import { MediaArtifactCard } from "@/components/artifacts/MediaArtifactCard";

import { SkillSourceTree } from "./skills/SkillSourceTree";
import { SkillBinaryFile } from "../components/SkillBinaryFile";
import { WebhookUrlWarning } from "@/components/routine-triggers/WebhookUrlWarning";
import { SetupWizardNavigation, SetupWizardFooter } from "../components/SetupWizard";
import { RemoteMcpDesignExample } from "@/features/connections/remote-mcp/RemoteMcpDesignExample";
import { AgentConversationSidebar } from "@/components/AgentConversationSidebar";
import { AgentChatPicker } from "@/components/AgentChatPicker";
import { TaskChatProjectCreatedCard } from "@/components/task-chat/TaskChatProjectCreatedCard";
import { TextAttachmentPreview } from "@/components/task-side-panel/TaskAttachmentPanel";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { announcementPreview, announcementAnimationPreview, announcementAnimationPreviewSrc } from "@/lib/announcement-preview";
import { TaskDetailTasksPanel } from "@/components/task-detail/TaskDetailTasksPanel";
import { AiConnectionDesignExamples } from "@/components/ai-connections/AiConnectionDesignExamples";
import { SavedProviderKeySelect } from "../components/onboarding/SavedProviderKeySelect";
import { AgentAvatar } from "@/components/AgentAvatar";
import { AgentCharacter } from "@/components/AgentCharacter";
import { AGENT_PALETTE_IDS, appearanceForPalette } from "@paperclipai/shared";
import { RepositoryEditor } from "@/components/RepositoryEditor";
import { TaskChatRunnerActivityGroup } from "@/components/task-chat/TaskChatRunnerActivityGroup";
import { TaskChatMarker } from "@/components/task-chat/TaskChatMarker";
import { TaskChatComposer } from "@/components/task-chat/TaskChatComposer";
import { ComposerAddMenu, ComposerModeChip } from "@/components/task-chat/ComposerAddMenu";
import type { IssueWorkMode } from "@paperclipai/shared";
import { TaskTreeControlDialog, TaskTreeControlMenuItems } from "@/components/TaskTreeControls";
import { AsanaLabelSwatchPicker, UnifiedLabelPill } from "@/components/UnifiedLabels";
import type { AsanaLabelSwatchId, IssueLabel } from "@paperclipai/shared";
import { useState } from "react";
import {
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  CircleDot,
  Command as CommandIcon,
  DollarSign,
  Hexagon,
  History,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Mail,
  Plus,
  Search,
  Settings,
  Target,
  Trash2,
  Upload,
  User,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { InlineBanner } from "@/components/InlineBanner";
import { RecoveredAttemptNotice, RecoveredRetryDisclosure } from "@/components/RecoveredRetryDisclosure";
import { BuiltInLifecycleChip } from "@/components/BuiltInAgentBadges";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable-panels";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Command,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { AgentCapsule, AGENT_GRADIENT_COUNT } from "@/components/AgentCapsule";
import { AgentRunCard } from "@/components/ActiveAgentsPanel";
import { StatusBadge, IssueStatusBadge } from "@/components/StatusBadge";
import { StatusIcon } from "@/components/StatusIcon";
import { EnforcementBanner } from "@/components/EnforcementBanner";
import { ActionCard, ActionCardMobile, BindingsTable } from "@/components/actions/ActionCard";
import { PriorityIcon } from "@/components/PriorityIcon";
import { SHOW_TASK_PRIORITY_UI } from "@/lib/ui-flags";
import { agentStatusDot, agentStatusDotDefault, brandChipBadge } from "@/lib/status-colors";
import { EntityRow } from "@/components/EntityRow";
import { EmptyState } from "@/components/EmptyState";
import { MetricCard } from "@/components/MetricCard";
import { FilterBar, type FilterValue } from "@/components/FilterBar";
import { InlineEditor } from "@/components/InlineEditor";
import { PageSkeleton } from "@/components/PageSkeleton";
import { TaskChatLoadingShell } from "@/components/task-chat/TaskChatLoadingShell";
import { Identity } from "@/components/Identity";
import { AppLogo } from "@/pages/apps/AppLogo";
import { IssueReferencePill } from "@/components/IssueReferencePill";
import { LockedIssueChip } from "@/components/LockedIssueChip";
import { MembershipAction } from "@/components/MembershipAction";
import { IssueOutputSection } from "@/components/issue-output/IssueOutputSection";
import { EnvironmentVariablesEditor } from "@/components/environment-variables-editor";
import { IssueThreadInteractionCard } from "@/components/IssueThreadInteractionCard";
import {
  connectedConnectionIntentInteraction,
  issueThreadInteractionFixtureMeta,
  pendingConnectionIntentInteraction,
  retryConnectionIntentInteraction,
} from "@/fixtures/issueThreadInteractionFixtures";
import type { CompanySecret, EnvBinding, Issue } from "@paperclipai/shared";
import { CollectionToolbar } from "@/components/CollectionToolbar";
import { IssueRow } from "@/components/IssueRow";
import {
  EnvInputsList,
  ExternalSourcesList,
  RequiredSkillsList,
  StepSkillPlan,
  StepSourcePolicy,
  TeamCard,
  TeamHierarchyPreview,
  TeamRow,
} from "@/pages/TeamCatalog";
import {
  currentInstalledState,
  onboardingTeams,
  optionalTeam,
  outOfDateInstalledState,
  sampleSkillPreparations,
  sampleTeam,
  warnTeam,
} from "@/pages/TeamCatalog.fixtures";
import type { IssueWorkProduct } from "@paperclipai/shared";

/* ------------------------------------------------------------------ */
/*  Sample data for the Issue Output surface showcase                  */
/* ------------------------------------------------------------------ */

function sampleOutput(
  id: string,
  attachmentId: string,
  contentType: string,
  filename: string,
  opts: { byteSize: number; isPrimary?: boolean; createdAt: string },
): IssueWorkProduct {
  const contentPath = `/api/attachments/${attachmentId}/content`;
  return {
    id,
    companyId: "demo-company",
    projectId: null,
    issueId: "demo-issue",
    executionWorkspaceId: null,
    runtimeServiceId: null,
    type: "artifact",
    provider: "paperclip",
    externalId: null,
    title: filename,
    url: null,
    status: "active",
    reviewState: "none",
    isPrimary: Boolean(opts.isPrimary),
    healthStatus: "unknown",
    summary: null,
    createdByRunId: null,
    createdAt: new Date(opts.createdAt),
    updatedAt: new Date(opts.createdAt),
    metadata: {
      attachmentId,
      contentType,
      byteSize: opts.byteSize,
      contentPath,
      openPath: contentPath,
      downloadPath: `${contentPath}?download=1`,
      originalFilename: filename,
    },
  } as IssueWorkProduct;
}

const DESIGN_GUIDE_OUTPUTS: IssueWorkProduct[] = [
  sampleOutput("wp-vid", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "video/mp4", "q3-summary.mp4", {
    byteSize: 19_293_798,
    isPrimary: true,
    createdAt: "2026-05-30T12:00:00Z",
  }),
  sampleOutput("wp-pdf", "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "application/pdf", "talking-points.pdf", {
    byteSize: 421_888,
    createdAt: "2026-05-30T11:52:00Z",
  }),
];

const DESIGN_GUIDE_DEGRADED_OUTPUTS: IssueWorkProduct[] = [
  {
    ...sampleOutput("wp-broken", "cccccccc-cccc-4ccc-8ccc-cccccccccccc", "video/mp4", "corrupt-output.mp4", {
      byteSize: 0,
      isPrimary: true,
      createdAt: "2026-05-30T12:01:00Z",
    }),
    // Strip the path metadata so it fails the shared artifact schema.
    metadata: { attachmentId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", contentType: "video/mp4" },
  } as IssueWorkProduct,
];

const DESIGN_GUIDE_TASK = {
  id: "design-guide-task",
  identifier: "PAP-427",
  title: t("designGuide.reconcileNavigationModel", { defaultValue: "Reconcile the navigation model across operator surfaces" }),
  status: "in_progress",
  priority: "medium",
  blockerAttention: false,
} as unknown as Issue;

/* ------------------------------------------------------------------ */
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      <Separator />
      {children}
    </section>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium">{title}</h4>
      {children}
    </div>
  );
}

// Onboarding seam (design §6 + §12.5): the TeamCard tile in its "Pick a starter
// team" 3-col grid, with the first defaultInstall tile selected.
function TeamCardShowcase() {
  const [selectedId, setSelectedId] = useState(onboardingTeams[0]?.id ?? null);
  return (
    <div className="grid max-w-2xl gap-4 md:grid-cols-2 lg:grid-cols-3">
      {onboardingTeams.map((team) => (
        <TeamCard
          key={team.id}
          team={team}
          selected={team.id === selectedId}
          onSelect={() => setSelectedId(team.id)}
        />
      ))}
    </div>
  );
}

// Reusable environment-variables editor: one shared grid, in-field source
// switch, fuzzy secret picker, sensitive-value detection, inline health.
const DESIGN_GUIDE_SECRETS: CompanySecret[] = [
  {
    id: "dg-github",
    companyId: "dg",
    scope: "company",
    ownerUserId: null,
    userSecretDefinitionId: null,
    key: "github_token",
    name: "GITHUB_TOKEN",
    provider: "local_encrypted",
    status: "active",
    managedMode: "paperclip_managed",
    externalRef: null,
    providerConfigId: null,
    providerMetadata: null,
    latestVersion: 3,
    description: null,
    lastResolvedAt: null,
    lastRotatedAt: null,
    deletedAt: null,
    createdByAgentId: null,
    createdByUserId: null,
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    updatedAt: new Date("2026-03-01T10:00:00.000Z"),
  },
  {
    id: "dg-db",
    companyId: "dg",
    scope: "company",
    ownerUserId: null,
    userSecretDefinitionId: null,
    key: "db_connection",
    name: "DB_CONNECTION",
    provider: "local_encrypted",
    status: "active",
    managedMode: "paperclip_managed",
    externalRef: null,
    providerConfigId: null,
    providerMetadata: null,
    latestVersion: 3,
    description: null,
    lastResolvedAt: null,
    lastRotatedAt: null,
    deletedAt: null,
    createdByAgentId: null,
    createdByUserId: null,
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    updatedAt: new Date("2026-03-01T10:00:00.000Z"),
  },
];

function EnvironmentVariablesEditorShowcase() {
  const [env, setEnv] = useState<Record<string, EnvBinding>>({
    NODE_ENV: { type: "plain", value: "production" },
    GH_TOKEN: { type: "secret_ref", secretId: "dg-github", version: "latest" },
    DB_URL: { type: "secret_ref", secretId: "dg-db", version: 3 },
    STRIPE_API_KEY: { type: "plain", value: "demo-value-not-a-credential" },
  });
  return (
    <div className="max-w-(--sz-640px) rounded-md border border-border p-4">
      <EnvironmentVariablesEditor
        value={env}
        secrets={DESIGN_GUIDE_SECRETS}
        onChange={(next) => setEnv(next ?? {})}
        onCreateSecret={async (name) => ({
          ...DESIGN_GUIDE_SECRETS[0]!,
          id: `dg-${name}`,
          key: name,
          name: name.toUpperCase(),
          latestVersion: 1,
        })}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Color swatch                                                       */
/* ------------------------------------------------------------------ */

function Swatch({ name, cssVar }: { name: string; cssVar: string }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-8 w-8 rounded-md border border-border shrink-0"
        style={{ backgroundColor: `var(${cssVar})` }}
      />
      <div>
        <p className="text-xs font-mono">{cssVar}</p>
        <p className="text-xs text-muted-foreground">{name}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function TaskExecutionControlsExample() {
  const [running, setRunning] = useState(true);
  const [dialogMode, setDialogMode] = useState<"resume" | "cancel" | "restore" | null>(null);
  const [wake, setWake] = useState(true);
  return <div className="max-w-xl space-y-4">
    <div className="w-52 rounded-md border border-border p-1">
      <TaskTreeControlMenuItems scope="subtree" canPause={running} canResume={!running} canCancel canRestore={!running}
        onPause={() => setRunning(false)} onResume={() => setDialogMode("resume")}
        onCancel={() => setDialogMode("cancel")} onRestore={() => setDialogMode("restore")} />
    </div>
    <p className="text-sm text-muted-foreground">{running ? t("designGuide.runningTypeToSwitchStop", { defaultValue: "Running: type to switch Stop to Send." }) : t("designGuide.pausedResumeFromMenu", { defaultValue: "Paused: resume from the menu." })}</p>
    <TaskChatProjectCreatedCard item={{ id: "design-project", kind: "project_created", projectId: "example-project", name: t("designGuide.onboardingImprovements", { defaultValue: "Onboarding improvements" }), description: t("designGuide.helpNewTeamsReachFirstResult", { defaultValue: "Help new teams reach their first useful result." }), timestamp: "2026-09-11T00:00:00Z", repositories: [{ id: "1", name: "paperclipai/paperclip", url: "https://github.com/paperclipai/paperclip" }] }} />
    {!running ? <TaskChatMarker item={{ id: "design-cancelled", kind: "marker", variant: "interrupted", tone: "neutral", label: t("designGuide.runCancelled", { defaultValue: "Run cancelled" }), detail: t("designGuide.runCancelledDetail", { defaultValue: "The run was cancelled before returning an answer." }), collapsible: true }} /> : null}
    <TaskChatComposer pause={!running ? { scope: "subtree", onResume: () => setDialogMode("resume") } : null} onAdd={async () => {}} workMode="standard" stopScope="subtree" onStop={running ? async () => setRunning(false) : undefined} />
    <TaskTreeControlDialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) setDialogMode(null); }}
      mode={dialogMode ?? "cancel"} scope="subtree" affectedCount={3} affectedAgentCount={2} loading={false} pending={false} valid
      wakeAgents={wake} onWakeAgentsChange={setWake} onRetry={() => {}}
      onApply={() => { setRunning(dialogMode !== "cancel" && wake); setDialogMode(null); }} />
  </div>;
}

function TaskPendingInputExample() {
  const [open, setOpen] = useState(true);
  const [pending, setPending] = useState(true);
  return <div className="max-w-xl">
    <TaskChatComposer
      onAdd={async () => {}}
      workMode="standard"
      takeover={pending && open ? {
        id: "design-question",
        label: t("designGuide.question", { defaultValue: "Question" }),
        pendingCount: 1,
        content: <div className="space-y-3 text-sm">
          <p>{t("designGuide.shouldAgentUseExistingDraft", { defaultValue: "Should the agent use the existing draft?" })}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setPending(false)}>{t("designGuide.useDraft", { defaultValue: "Use draft" })}</Button>
            <Button size="sm" variant="outline" onClick={() => setPending(false)}>{t("designGuide.startFresh", { defaultValue: "Start fresh" })}</Button>
          </div>
        </div>,
        onDismiss: () => setOpen(false),
        onSkip: () => setPending(false),
      } : null}
      pendingTakeover={pending ? { count: 1, label: t("designGuide.question", { defaultValue: "Question" }), onOpen: () => setOpen(true) } : null}
    />
  </div>;
}

function AgentChatPickerExample() {
  const [state, setState] = useState<"closed" | "empty" | "loading" | "error">("closed");
  return <div className="flex flex-wrap gap-2">
    <Button variant="outline" onClick={() => setState("empty")}>{t("designGuide.emptyPicker", { defaultValue: "Empty picker" })}</Button>
    <Button variant="outline" onClick={() => setState("loading")}>{t("designGuide.loadingPicker", { defaultValue: "Loading picker" })}</Button>
    <Button variant="outline" onClick={() => setState("error")}>{t("designGuide.failedPicker", { defaultValue: "Failed picker" })}</Button>
    <AgentChatPicker agents={[]} open={state !== "closed"} onOpenChange={(open) => { if (!open) setState("closed"); }} onSelect={() => {}}
      loading={state === "loading"} error={state === "error" ? new Error(t("designGuide.unavailable", { defaultValue: "Unavailable" })) : null} onRetry={() => setState("empty")} />
  </div>;
}

function ComposerActionsExample() {
  const [mode, setMode] = useState<IssueWorkMode>("standard");
  return <div className="flex max-w-xl items-center gap-2 rounded-xl border border-border bg-card p-3">
    <ComposerAddMenu mode={mode} onModeChange={setMode} onAttachFile={() => {}} onGoal={() => {}} />
    <ComposerModeChip mode={mode} onRemove={() => setMode("standard")} />
    <span className="ml-auto text-xs text-muted-foreground">{t("designGuide.plusMenuRemovableModeChip", { defaultValue: "Plus menu · removable mode chip" })}</span>
  </div>;
}

export function DesignGuide() {
  const [agentmailDemoKey, setAgentmailDemoKey] = useState("");
  const [wizardStep, setWizardStep] = useState(0);
  const [status, setStatus] = useState("todo");
  const [taskQuery, setTaskQuery] = useState("");
  const [priority, setPriority] = useState("medium");
  const [selectValue, setSelectValue] = useState("in_progress");
  const [menuChecked, setMenuChecked] = useState(true);
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
  const [inlineText, setInlineText] = useState(t("designGuide.clickToEditThisText", { defaultValue: "Click to edit this text" }));
  const [inlineTitle, setInlineTitle] = useState(t("designGuide.editableTitle", { defaultValue: "Editable Title" }));
  const [inlineDesc, setInlineDesc] = useState(
    t("designGuide.editableDescription", { defaultValue: "This is an editable description. Click to edit it — the textarea auto-sizes to fit the content without layout shift." })
  );
  const [filters, setFilters] = useState<FilterValue[]>([
    { key: "status", label: t("designGuide.status", { defaultValue: "Status" }), value: t("designGuide.active", { defaultValue: "Active" }) },
    // PAP-411: priority filter demo row suppressed while SHOW_TASK_PRIORITY_UI is off.
    ...(SHOW_TASK_PRIORITY_UI
      ? [{ key: "priority", label: t("designGuide.priority", { defaultValue: "Priority" }), value: t("designGuide.high", { defaultValue: "High" }) } as FilterValue]
      : []),
  ]);
  const [allowExternal, setAllowExternal] = useState(false);
  const [allowUnpinned, setAllowUnpinned] = useState(false);
  const [allowLocalPath, setAllowLocalPath] = useState(false);

  return (
    <div className="space-y-10 max-w-4xl">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-bold">{t("designGuide.designGuide", { defaultValue: "Design Guide" })}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {t("designGuide.pageSubtitle", { defaultValue: "Every component, style, and pattern used across Paperclip." })}
        </p>
      </div>

      {/* ============================================================ */}
      {/*  COVERAGE                                                     */}
      {/* ============================================================ */}
      <Section title={t("designGuide.componentCoverage", { defaultValue: "Component Coverage" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.coverageParagraph", { defaultValue: "This page should be updated when new UI primitives or app-level patterns ship." })}
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={t("designGuide.uiPrimitives", { defaultValue: "UI primitives" })}>
            <div className="flex flex-wrap gap-2">
              {[
                "avatar", "badge", "breadcrumb", "button", "card", "checkbox", "collapsible",
                "command", "dialog", "dropdown-menu", "input", "label", "popover", "resizable-panels",
                "scroll-area", "select", "separator", "sheet", "skeleton", "tabs", "textarea", "tooltip",
              ].map((name) => (
                <Badge key={name} variant="outline" className="font-mono text-(length:--text-nano)">
                  {name}
                </Badge>
              ))}
            </div>
          </SubSection>
          <SubSection title={t("designGuide.appComponents", { defaultValue: "App components" })}>
            <div className="flex flex-wrap gap-2">
              {[
                "StatusBadge", "StatusIcon", "PriorityIcon", "EntityRow", "EmptyState", "MetricCard",
                "FilterBar", "InlineEditor", "PageSkeleton", "Identity", "CommentThread", "MarkdownEditor",
                "PropertiesPanel", "Sidebar", "CommandPalette", "EnvironmentVariablesEditor",
                "InlineBanner", "BuiltInAgentGate", "BuiltInLifecycleChip", "CollectionToolbar",
                "IssueRow", "ContextualSidebarFrame",
              ].map((name) => (
                <Badge key={name} variant="ghost" className="font-mono text-(length:--text-nano)">
                  {name}
                </Badge>
              ))}
            </div>
          </SubSection>
        </div>
      </Section>

      <Section title={t("designGuide.announcements", { defaultValue: "Announcements" })}>
        <div className="grid gap-4 md:grid-cols-2">
          <AnnouncementCard announcement={announcementAnimationPreview} imageSrc="/announcement-preview.svg" animationSrc={announcementAnimationPreviewSrc} onDismiss={() => {}} />
          <AnnouncementCard announcement={announcementPreview} imageSrc="/announcement-preview.svg" onDismiss={() => {}} />
          <AnnouncementCard announcement={{ ...announcementPreview, image: undefined, secondaryLink: undefined }} onDismiss={() => {}} />
        </div>
      </Section>

      <Section title={t("designGuide.taskExecutionControls", { defaultValue: "Task Execution Controls" })}>
        <TaskExecutionControlsExample />
      </Section>

      <Section title={t("designGuide.composerActions", { defaultValue: "Composer actions" })}>
        <ComposerActionsExample />
      </Section>

      <Section title={t("designGuide.taskCollection", { defaultValue: "Task Collection" })}>
        <p className="max-w-prose text-sm text-muted-foreground">
          {t("designGuide.taskCollectionParagraph", { defaultValue: "CollectionToolbar owns shared geometry while each page owns its state and behavior. The canonical task row is opt-in during migration: status leads, unread work uses title emphasis, metadata remains stable, and the task identifier trails." })}
        </p>
        <CollectionToolbar
          context={<span className="text-sm font-medium">{t("designGuide.recentTasks", { defaultValue: "Recent tasks" })}</span>}
          search={uiRefresh
            ? <ToolbarSearch query={taskQuery} onQueryChange={setTaskQuery} label={t("designGuide.searchTaskCollectionExample", { defaultValue: "Search task collection example" })} placeholder={t("designGuide.searchTasksEllipsis", { defaultValue: "Search tasks…" })} />
            : <Input aria-label={t("designGuide.searchTaskCollectionExample", { defaultValue: "Search task collection example" })} placeholder={t("designGuide.searchTasks", { defaultValue: "Search tasks..." })} />}
          controls={<Button variant="outline" size="sm">{t("designGuide.filter", { defaultValue: "Filter" })}</Button>}
          actions={<Button size="sm" data-toolbar-primary={uiRefresh || undefined}>{t("designGuide.newTask", { defaultValue: "New task" })}</Button>}
          feedback={<span className="text-xs text-muted-foreground">{t("designGuide.oneTaskUpdatedNewestFirst", { defaultValue: "1 task · Updated newest first" })}</span>}
        />
        <div className="overflow-hidden rounded-lg border border-border">
          <IssueRow
            issue={DESIGN_GUIDE_TASK}
            presentation="task"
            unreadState="visible"
            metadata={<span className="text-xs text-muted-foreground">{t("designGuide.updated12mAgo", { defaultValue: "Updated 12m ago" })}</span>}
            actions={<Button variant="ghost" size="xs">{t("designGuide.more", { defaultValue: "More" })}</Button>}
          />
        </div>
      </Section>

      <Section title={t("designGuide.themeToggle", { defaultValue: "Theme Toggle" })}>
        <SubSection title={t("designGuide.variants", { defaultValue: "Variants" })}>
          <div className="flex max-w-sm flex-col items-start gap-3">
            <ThemeToggle />
            <ThemeToggle variant="menu-action" />
            <ThemeToggle variant="compact-menu-action" />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  COLORS                                                       */}
      {/* ============================================================ */}
      <Section title={t("designGuide.colors", { defaultValue: "Colors" })}>
        <SubSection title={t("designGuide.core", { defaultValue: "Core" })}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name={t("designGuide.background", { defaultValue: "Background" })} cssVar="--background" />
            <Swatch name={t("designGuide.foreground", { defaultValue: "Foreground" })} cssVar="--foreground" />
            <Swatch name={t("designGuide.card", { defaultValue: "Card" })} cssVar="--card" />
            <Swatch name={t("designGuide.primary", { defaultValue: "Primary" })} cssVar="--primary" />
            <Swatch name={t("designGuide.primaryForeground", { defaultValue: "Primary foreground" })} cssVar="--primary-foreground" />
            <Swatch name={t("designGuide.secondary", { defaultValue: "Secondary" })} cssVar="--secondary" />
            <Swatch name={t("designGuide.muted", { defaultValue: "Muted" })} cssVar="--muted" />
            <Swatch name={t("designGuide.mutedForeground", { defaultValue: "Muted foreground" })} cssVar="--muted-foreground" />
            <Swatch name={t("designGuide.accent", { defaultValue: "Accent" })} cssVar="--accent" />
            <Swatch name={t("designGuide.destructive", { defaultValue: "Destructive" })} cssVar="--destructive" />
            <Swatch name={t("designGuide.border", { defaultValue: "Border" })} cssVar="--border" />
            <Swatch name={t("designGuide.ring", { defaultValue: "Ring" })} cssVar="--ring" />
          </div>
        </SubSection>

        {uiRefresh && (
          <SubSection title={t("designGuide.selectionAndFeedback", { defaultValue: "Selection and feedback" })}>
            <p className="text-sm text-muted-foreground">
              {t("designGuide.selectionFeedbackParagraph", { defaultValue: "Use gray for hover, keyboard highlights and selection in both themes. Keep focus rings blue. Only the viewer’s own messages use the solid chat blue. Primary actions use the foreground and background pair." })}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Swatch name={t("designGuide.rowHover", { defaultValue: "Row hover" })} cssVar="--muted" />
              <Swatch name={t("designGuide.selectedItem", { defaultValue: "Selected item" })} cssVar="--selected" />
              <Swatch name={t("designGuide.textSelectionAndMatches", { defaultValue: "Text selection and matches" })} cssVar="--selection" />
              <Swatch name={t("designGuide.interactive", { defaultValue: "Interactive" })} cssVar="--interactive" />
              <Swatch name={t("designGuide.yourMessage", { defaultValue: "Your message" })} cssVar="--liveness-blue" />
              <Swatch name={t("designGuide.information", { defaultValue: "Information" })} cssVar="--info" />
              <Swatch name={t("designGuide.success", { defaultValue: "Success" })} cssVar="--success" />
              <Swatch name={t("designGuide.warning", { defaultValue: "Warning" })} cssVar="--warning" />
              <Swatch name={t("designGuide.review", { defaultValue: "Review" })} cssVar="--review" />
            </div>
          </SubSection>
        )}

        <SubSection title={t("designGuide.sidebar", { defaultValue: "Sidebar" })}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name={t("designGuide.sidebar", { defaultValue: "Sidebar" })} cssVar="--sidebar" />
            <Swatch name={t("designGuide.sidebarBorder", { defaultValue: "Sidebar border" })} cssVar="--sidebar-border" />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.chart", { defaultValue: "Chart" })}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name={t("designGuide.chart1", { defaultValue: "Chart 1" })} cssVar="--chart-1" />
            <Swatch name={t("designGuide.chart2", { defaultValue: "Chart 2" })} cssVar="--chart-2" />
            <Swatch name={t("designGuide.chart3", { defaultValue: "Chart 3" })} cssVar="--chart-3" />
            <Swatch name={t("designGuide.chart4", { defaultValue: "Chart 4" })} cssVar="--chart-4" />
            <Swatch name={t("designGuide.chart5", { defaultValue: "Chart 5" })} cssVar="--chart-5" />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TYPOGRAPHY                                                   */}
      {/* ============================================================ */}
      <Section title={t("designGuide.runnerActivity", { defaultValue: "Runner activity" })}>
        <TaskChatRunnerActivityGroup item={{ id: "design-runner-activity", kind: "activity_phase", active: true, summary: "", interstitial: { id: "design-runner-commentary", kind: "message", author: "agent", text: t("designGuide.illInspectActivityFeed", { defaultValue: "I’ll inspect the activity feed and check the layout." }), interstitial: true }, items: [
          { id: "design-runner-read", kind: "tool", name: "read", target: "TaskChatRunnerTurn.tsx", status: "completed", detail: t("designGuide.foundActivityGroups", { defaultValue: "Found the activity groups." }) },
          { id: "design-runner-check", kind: "tool", name: "exec_command", target: "pnpm check:token-gates", status: "in_progress" },
        ] }} />
        <TaskChatRunnerActivityGroup item={{ id: "design-runner-completed", kind: "activity_phase", active: false, summary: "", items: [
          { id: "design-completed-read", kind: "tool", name: "read", target: "TaskChatRunnerTurn.tsx", status: "completed", detail: t("designGuide.readActivityGroups", { defaultValue: "Read the activity groups." }) },
          { id: "design-completed-check", kind: "tool", name: "exec_command", target: "pnpm check:token-gates", status: "failed", detail: t("designGuide.tokenCheckNeedsAnotherPass", { defaultValue: "A token check needs another pass." }) },
        ] }} />
      </Section>

      <Section title={t("designGuide.typography", { defaultValue: "Typography" })}>
        <div className="space-y-3">
          {uiRefresh ? <>
            <h2 className="text-section font-semibold tracking-title">{t("designGuide.pageTitle", { defaultValue: "Page title" })}</h2>
            <p className="text-copy">{t("designGuide.conversationText", { defaultValue: "Conversation text" })}</p>
            <p className="text-label font-label">{t("designGuide.controlLabel", { defaultValue: "Control label" })}</p>
          </> : <h2 className="text-xl font-bold">{t("designGuide.pageTitleXl", { defaultValue: "Page Title — text-xl font-bold" })}</h2>}
          <h2 className="text-lg font-semibold">{t("designGuide.sectionTitleLg", { defaultValue: "Section Title — text-lg font-semibold" })}</h2>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            {t("designGuide.sectionHeadingSm", { defaultValue: "Section Heading — text-sm font-semibold uppercase tracking-wide" })}
          </h3>
          <p className="text-sm font-medium">{t("designGuide.cardTitleMedium", { defaultValue: "Card Title — text-sm font-medium" })}</p>
          <p className="text-sm font-semibold">{t("designGuide.cardTitleAlt", { defaultValue: "Card Title Alt — text-sm font-semibold" })}</p>
          <p className="text-sm">{t("designGuide.bodyText", { defaultValue: "Body text — text-sm" })}</p>
          <p className="text-sm text-muted-foreground">
            {t("designGuide.mutedDescription", { defaultValue: "Muted description — text-sm text-muted-foreground" })}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("designGuide.tinyLabel", { defaultValue: "Tiny label — text-xs text-muted-foreground" })}
          </p>
          <p className="text-sm font-mono text-muted-foreground">
            {t("designGuide.monoIdentifier", { defaultValue: "Mono identifier — text-sm font-mono text-muted-foreground" })}
          </p>
          <p className="text-2xl font-bold">{t("designGuide.largeStat", { defaultValue: "Large stat — text-2xl font-bold" })}</p>
          <p className="font-mono text-xs">{t("designGuide.logCodeText", { defaultValue: "Log/code text — font-mono text-xs" })}</p>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SPACING & RADIUS                                             */}
      {/* ============================================================ */}
      <Section title={t("designGuide.radius", { defaultValue: "Radius" })}>
        <div className="flex items-end gap-4 flex-wrap">
          {[
            ["sm", "var(--radius-sm)"],
            ["md", "var(--radius-md)"],
            ["lg", "var(--radius-lg)"],
            ["xl", "var(--radius-xl)"],
            ["full", "9999px"],
          ].map(([label, radius]) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <div
                className="h-12 w-12 bg-primary"
                style={{ borderRadius: radius }}
              />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  BUTTONS                                                      */}
      {/* ============================================================ */}
      <Section title={t("designGuide.buttons", { defaultValue: "Buttons" })}>
        <SubSection title={t("designGuide.variants", { defaultValue: "Variants" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="default">{t("designGuide.default", { defaultValue: "Default" })}</Button>
            <Button variant="secondary">{t("designGuide.secondary", { defaultValue: "Secondary" })}</Button>
            <Button variant="outline">{t("designGuide.outline", { defaultValue: "Outline" })}</Button>
            <Button variant="ghost">{t("designGuide.ghost", { defaultValue: "Ghost" })}</Button>
            <Button variant="destructive">{t("designGuide.destructive", { defaultValue: "Destructive" })}</Button>
            <Button variant="link">{t("designGuide.link", { defaultValue: "Link" })}</Button>
          </div>
        </SubSection>

        <SubSection title={t("designGuide.sizes", { defaultValue: "Sizes" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="xs">{t("designGuide.extraSmall", { defaultValue: "Extra Small" })}</Button>
            <Button size="sm">{t("designGuide.small", { defaultValue: "Small" })}</Button>
            <Button size="default">{t("designGuide.default", { defaultValue: "Default" })}</Button>
            <Button size="lg">{t("designGuide.large", { defaultValue: "Large" })}</Button>
          </div>
        </SubSection>

        <SubSection title={t("designGuide.iconButtons", { defaultValue: "Icon buttons" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="ghost" size="icon-xs"><Search /></Button>
            <Button variant="ghost" size="icon-sm"><Search /></Button>
            <Button variant="outline" size="icon"><Search /></Button>
            <Button variant="outline" size="icon-lg"><Search /></Button>
          </div>
        </SubSection>

        <SubSection title={t("designGuide.withIcons", { defaultValue: "With icons" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button><Plus /> {t("designGuide.newIssue", { defaultValue: "New Issue" })}</Button>
            <Button variant="outline"><Upload /> {t("designGuide.upload", { defaultValue: "Upload" })}</Button>
            <Button variant="destructive"><Trash2 /> {t("designGuide.delete", { defaultValue: "Delete" })}</Button>
            <Button size="sm"><Plus /> {t("designGuide.add", { defaultValue: "Add" })}</Button>
          </div>
        </SubSection>

        <SubSection title={t("designGuide.states", { defaultValue: "States" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button disabled>{t("designGuide.disabled", { defaultValue: "Disabled" })}</Button>
            <Button variant="outline" disabled>{t("designGuide.disabledOutline", { defaultValue: "Disabled Outline" })}</Button>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  BADGES                                                       */}
      {/* ============================================================ */}
      <Section title={t("designGuide.badges", { defaultValue: "Badges" })}>
        {uiRefresh && (
          <SubSection title={t("designGuide.counts", { defaultValue: "Counts" })}>
            <div className="flex flex-wrap items-center gap-2">
              {[0, 1, 9, 16, "99+"].map(count => <Badge key={count} variant="secondary">{count}</Badge>)}
              <Badge className="count-unread">1</Badge>
              <Badge className="count-unread">16</Badge>
              <Badge className="count-filter count-compact">2</Badge>
            </div>
          </SubSection>
        )}
        <SubSection title={t("designGuide.variants", { defaultValue: "Variants" })}>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="default">{t("designGuide.default", { defaultValue: "Default" })}</Badge>
            <Badge variant="secondary">{t("designGuide.secondary", { defaultValue: "Secondary" })}</Badge>
            <Badge variant="outline">{t("designGuide.outline", { defaultValue: "Outline" })}</Badge>
            <Badge variant="destructive">{t("designGuide.destructive", { defaultValue: "Destructive" })}</Badge>
            <Badge variant="ghost">{t("designGuide.ghost", { defaultValue: "Ghost" })}</Badge>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  STATUS BADGES & ICONS                                        */}
      {/* ============================================================ */}
      <Section title={t("designGuide.statusSystem", { defaultValue: "Status System" })}>
        <SubSection title={t("designGuide.statusBadgeAllStatuses", { defaultValue: "StatusBadge (all statuses)" })}>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              "active", "running", "paused", "idle", "archived", "planned",
              "achieved", "completed", "failed", "timed_out", "succeeded", "error",
              "pending_approval", "backlog", "todo", "in_progress", "in_review", "blocked",
              "done", "terminated", "cancelled", "pending", "revision_requested",
              "approved", "rejected",
            ].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
        </SubSection>

        <SubSection title={t("designGuide.issueStatusBadgeBrandChip", { defaultValue: "IssueStatusBadge (brand chip + glyph — PAP-75)" })}>
          <div className="flex items-center gap-2 flex-wrap">
            {["backlog", "todo", "in_progress", "in_review", "done", "blocked", "cancelled"].map(
              (s) => (
                <IssueStatusBadge key={s} status={s} />
              )
            )}
          </div>
        </SubSection>

        <SubSection title={t("designGuide.monitoringTask", { defaultValue: "Monitoring task" })}>
          <StatusIcon status="in_progress" displayStatus="monitoring" showLabel />
          <IssueStatusBadge status="in_progress" displayStatus="monitoring" />
        </SubSection>
        <SubSection title={t("designGuide.idleSlackConversation", { defaultValue: "Idle Slack conversation" })}>
          <StatusIcon status="in_review" externalConversationState="waiting" showLabel />
          <IssueStatusBadge status="in_review" externalConversationState="waiting" />
        </SubSection>
        <SubSection title={t("designGuide.statusIconInteractive", { defaultValue: "StatusIcon (interactive)" })}>
          <div className="flex items-center gap-3 flex-wrap">
            {["backlog", "todo", "in_progress", "in_review", "done", "cancelled", "blocked"].map(
              (s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <StatusIcon status={s} />
                  <span className="text-xs text-muted-foreground">{s}</span>
                </div>
              )
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <StatusIcon status={status} onChange={setStatus} />
            <span className="text-sm">{t("designGuide.clickIconToChangeStatus", { status, defaultValue: "Click the icon to change status (current: {{status}})" })}</span>
          </div>
        </SubSection>

        {/* PAP-411: PriorityIcon showcase gated behind SHOW_TASK_PRIORITY_UI per board decision. */}
        {SHOW_TASK_PRIORITY_UI && (
        <SubSection title={t("designGuide.priorityIconInteractive", { defaultValue: "PriorityIcon (interactive)" })}>
          <div className="flex items-center gap-3 flex-wrap">
            {["critical", "high", "medium", "low"].map((p) => (
              <div key={p} className="flex items-center gap-1.5">
                <PriorityIcon priority={p} />
                <span className="text-xs text-muted-foreground">{p}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <PriorityIcon priority={priority} onChange={setPriority} />
            <span className="text-sm">{t("designGuide.clickIconToChange", { priority, defaultValue: "Click the icon to change (current: {{priority}})" })}</span>
          </div>
        </SubSection>
        )}

        <SubSection title={t("designGuide.agentStatusDots", { defaultValue: "Agent status dots" })}>
          <div className="flex items-center gap-4 flex-wrap">
            {(["running", "active", "paused", "error", "archived"] as const).map((label) => (
              <div key={label} className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`inline-flex h-full w-full rounded-full ${agentStatusDot[label] ?? agentStatusDotDefault}`} />
                </span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </SubSection>

        <SubSection title={t("designGuide.runInvocationBadges", { defaultValue: "Run invocation badges" })}>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              ["timer", uiStyle("bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300", brandChipBadge.blue)],
              ["assignment", uiStyle("bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300", brandChipBadge.violet)],
              ["on_demand", uiStyle("bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300", brandChipBadge.blue)],
              ["automation", uiStyle("bg-muted text-muted-foreground", brandChipBadge.gray)],
            ].map(([label, cls]) => (
              <Badge variant="ghost" key={label} className={`px-1.5 text-(length:--text-nano) ${cls}`}>
                {label}
              </Badge>
            ))}
          </div>
        </SubSection>

        <SubSection title="IssueReferencePill">
          <p className="text-xs text-muted-foreground">
            {t("designGuide.issueReferencePillIntro", { defaultValue: "Used wherever a task is referenced — in markdown, the Related Work tab, and activity summaries." })}{" "}
            {t("designGuide.pass", { defaultValue: "Pass" })} <code className="font-mono">status</code> {t("designGuide.toShowTargetIssueState", { defaultValue: "to show the target issue's state at a glance." })}{" "}
            {t("designGuide.use", { defaultValue: "Use" })} <code className="font-mono">variant="property"</code> {t("designGuide.forCompactBadges", { defaultValue: "for compact badges with direct navigation." })}{" "}
            {t("designGuide.pass", { defaultValue: "Pass" })} <code className="font-mono">onRemove</code> {t("designGuide.forBlockerRemoval", { defaultValue: "for a separate blocker removal control with reserved space." })}{" "}
            {t("designGuide.use", { defaultValue: "Use" })} <code className="font-mono">strikethrough</code> {t("designGuide.forRemovedContexts", { defaultValue: "for \"removed\" contexts." })}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <IssueReferencePill issue={{ id: "demo-1", identifier: "PAP-123", title: t("designGuide.identifierOnlyNoStatus", { defaultValue: "Identifier only — no status yet" }) }} />
            <IssueReferencePill issue={{ id: "demo-2", identifier: "PAP-456", title: t("designGuide.withInProgressStatus", { defaultValue: "With in_progress status" }), status: "in_progress" }} />
            <IssueReferencePill issue={{ id: "demo-3", identifier: "PAP-789", title: t("designGuide.doneStatus", { defaultValue: "Done status" }), status: "done" }} />
            <IssueReferencePill issue={{ id: "demo-4", identifier: "PAP-101", title: t("designGuide.blockedStatus", { defaultValue: "Blocked status" }), status: "blocked" }} />
            <IssueReferencePill onRemove={() => window.alert(t("designGuide.blockerRemoved", { defaultValue: "Blocker removed" }))} issue={{ id: "demo-blocker", identifier: "PAP-303", title: t("designGuide.hoverOrFocusToRemoveBlocker", { defaultValue: "Hover or focus to remove blocker" }), status: "in_review" }} />
            <IssueReferencePill strikethrough issue={{ id: "demo-5", identifier: "PAP-202", title: t("designGuide.removedStrikethrough", { defaultValue: "Removed (strikethrough)" }), status: "todo" }} />
          </div>
        </SubSection>

        <SubSection title="LockedIssueChip">
          <p className="text-xs text-muted-foreground">
            {t("designGuide.lockedIssueChipIntro", { defaultValue: "Existence-only reference to a private task shown from a surface the viewer can see (a blocker edge, a mention). Mono id + lock, dashed muted border," })}{" "}
            <strong>{t("designGuide.noTitleNeverALink", { defaultValue: "no title, never a link" })}</strong>
            {t("designGuide.fallsBackToPrivate", { defaultValue: ". Falls back to \"Private\" when even the identifier is withheld." })}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <LockedIssueChip identifier="PAP-1234" />
            <LockedIssueChip identifier={null} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  AGENT CAPSULE                                                */}
      {/* ============================================================ */}
      <Section title={t("designGuide.agentCapsule", { defaultValue: "Agent Capsule" })}>
        <p className="text-sm text-muted-foreground max-w-prose">
          {t("designGuide.agentCapsuleParagraph1", { defaultValue: "The brand \"capsule is the agent\" motif. A single agent reads as a tall pill that moves through three states as it comes to life. The online fill uses the live brand agent-gradient tokens (" })}<code className="font-mono">--agent-Na</code>{t("designGuide.agentCapsuleArrow", { defaultValue: " → " })}<code className="font-mono">--agent-Nb</code>{t("designGuide.agentCapsuleParagraph2", { defaultValue: "); " })}<code className="font-mono">prefers-reduced-motion</code>{t("designGuide.agentCapsuleParagraph3", { defaultValue: " skips the liquid rise and pulses and renders the final state." })}
        </p>
        <SubSection title={t("designGuide.states", { defaultValue: "States" })}>
          <div className="flex items-end gap-10">
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="slot" />
              <span className="text-xs text-muted-foreground">slot</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="configured" />
              <span className="text-xs text-muted-foreground">configured</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" gradient={5} />
              <span className="text-xs text-muted-foreground">online</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" gradient={5} glow="blue" />
              <span className="text-xs text-muted-foreground">{t("designGuide.onlineBlueGlow", { defaultValue: "online · blue glow" })}</span>
            </div>
          </div>
        </SubSection>
        <SubSection title={t("designGuide.sizes", { defaultValue: "Sizes" })}>
          <div className="flex items-end gap-8">
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="sm" gradient={1} />
              <span className="text-xs text-muted-foreground">sm</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="md" gradient={4} />
              <span className="text-xs text-muted-foreground">md</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="lg" gradient={8} />
              <span className="text-xs text-muted-foreground">lg</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size={{ width: 28, height: 96 }} gradient={6} />
              <span className="text-xs text-muted-foreground">{t("designGuide.customPx", { defaultValue: "custom px" })}</span>
            </div>
          </div>
        </SubSection>
        <SubSection title={t("designGuide.gradients", { defaultValue: "Gradients" })}>
          <div className="flex items-end gap-3 flex-wrap">
            {Array.from({ length: AGENT_GRADIENT_COUNT }, (_, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <AgentCapsule state="online" size="sm" gradient={i + 1} />
                <span className="text-(length:--text-nano) font-mono text-muted-foreground">{i + 1}</span>
              </div>
            ))}
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  FORM ELEMENTS                                                */}
      {/* ============================================================ */}
      <Section title={t("designGuide.formElements", { defaultValue: "Form Elements" })}>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={t("designGuide.input", { defaultValue: "Input" })}>
            <Input placeholder={t("designGuide.defaultInput", { defaultValue: "Default input" })} />
            <Input placeholder={t("designGuide.disabledInput", { defaultValue: "Disabled input" })} disabled className="mt-2" />
          </SubSection>

          <SubSection title={t("designGuide.textarea", { defaultValue: "Textarea" })}>
            <Textarea placeholder={t("designGuide.writeSomething", { defaultValue: "Write something..." })} />
          </SubSection>

          <SubSection title={t("designGuide.checkboxAndLabel", { defaultValue: "Checkbox & Label" })}>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id="check1" defaultChecked />
                <Label htmlFor="check1">{t("designGuide.checkedItem", { defaultValue: "Checked item" })}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="check2" />
                <Label htmlFor="check2">{t("designGuide.uncheckedItem", { defaultValue: "Unchecked item" })}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="check3" disabled />
                <Label htmlFor="check3">{t("designGuide.disabledItem", { defaultValue: "Disabled item" })}</Label>
              </div>
            </div>
          </SubSection>

          <SubSection title={t("designGuide.inlineEditor", { defaultValue: "Inline Editor" })}>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("designGuide.titleSingleLine", { defaultValue: "Title (single-line)" })}</p>
                <InlineEditor
                  value={inlineTitle}
                  onSave={setInlineTitle}
                  as="h2"
                  className="text-xl font-bold"
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("designGuide.bodyTextSingleLine", { defaultValue: "Body text (single-line)" })}</p>
                <InlineEditor
                  value={inlineText}
                  onSave={setInlineText}
                  as="p"
                  className="text-sm"
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("designGuide.descriptionMultiline", { defaultValue: "Description (multiline, auto-sizing)" })}</p>
                <InlineEditor
                  value={inlineDesc}
                  onSave={setInlineDesc}
                  as="p"
                  className="text-sm text-muted-foreground"
                  placeholder={t("designGuide.addADescription", { defaultValue: "Add a description..." })}
                  multiline
                />
              </div>
            </div>
          </SubSection>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SELECT                                                       */}
      {/* ============================================================ */}
      <Section title={t("designGuide.select", { defaultValue: "Select" })}>
        <p className="mb-4 text-sm text-muted-foreground">{t("designGuide.selectParagraph", { defaultValue: "Native single-value dropdowns share an inset, theme-aware caret and reserve room for it in the base stylesheet. Multiple-selection lists and controls with a custom icon keep their own appearance." })}</p>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={t("designGuide.defaultSize", { defaultValue: "Default size" })}>
            <Select value={selectValue} onValueChange={setSelectValue}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("designGuide.selectStatus", { defaultValue: "Select status" })} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="backlog">{t("designGuide.backlog", { defaultValue: "Backlog" })}</SelectItem>
                <SelectItem value="todo">{t("designGuide.todo", { defaultValue: "Todo" })}</SelectItem>
                <SelectItem value="in_progress">{t("designGuide.inProgress", { defaultValue: "In Progress" })}</SelectItem>
                <SelectItem value="in_review">{t("designGuide.inReview", { defaultValue: "In Review" })}</SelectItem>
                <SelectItem value="done">{t("designGuide.done", { defaultValue: "Done" })}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("designGuide.currentValue", { value: selectValue, defaultValue: "Current value: {{value}}" })}</p>
          </SubSection>
          <SubSection title={t("designGuide.smallTrigger", { defaultValue: "Small trigger" })}>
            <Select defaultValue="high">
              <SelectTrigger size="sm" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">{t("designGuide.critical", { defaultValue: "Critical" })}</SelectItem>
                <SelectItem value="high">{t("designGuide.high", { defaultValue: "High" })}</SelectItem>
                <SelectItem value="medium">{t("designGuide.medium", { defaultValue: "Medium" })}</SelectItem>
                <SelectItem value="low">{t("designGuide.low", { defaultValue: "Low" })}</SelectItem>
              </SelectContent>
            </Select>
          </SubSection>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  DROPDOWN MENU                                                */}
      {/* ============================================================ */}
      <Section title={t("designGuide.dropdownMenu", { defaultValue: "Dropdown Menu" })}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              {t("designGuide.quickActions", { defaultValue: "Quick Actions" })}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Check className="h-4 w-4" />
              {t("designGuide.markAsDone", { defaultValue: "Mark as done" })}
              <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <BookOpen className="h-4 w-4" />
              {t("designGuide.openDocs", { defaultValue: "Open docs" })}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={menuChecked}
              onCheckedChange={(value) => setMenuChecked(value === true)}
            >
              {t("designGuide.watchIssue", { defaultValue: "Watch issue" })}
            </DropdownMenuCheckboxItem>
            <DropdownMenuItem variant="destructive">
              <Trash2 className="h-4 w-4" />
              {t("designGuide.deleteIssue", { defaultValue: "Delete issue" })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Section>

      {/* ============================================================ */}
      {/*  POPOVER                                                      */}
      {/* ============================================================ */}
      <Section title={t("designGuide.popover", { defaultValue: "Popover" })}>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">{t("designGuide.openPopover", { defaultValue: "Open Popover" })}</Button>
          </PopoverTrigger>
          <PopoverContent className="space-y-2">
            <p className="text-sm font-medium">{t("designGuide.agentHeartbeat", { defaultValue: "Agent heartbeat" })}</p>
            <p className="text-xs text-muted-foreground">
              {t("designGuide.lastRunSucceeded", { defaultValue: "Last run succeeded 24s ago. Next timer run in 9m." })}
            </p>
            <Button size="xs">{t("designGuide.wakeNow", { defaultValue: "Wake now" })}</Button>
          </PopoverContent>
        </Popover>
      </Section>

      {/* ============================================================ */}
      {/*  COLLAPSIBLE                                                  */}
      {/* ============================================================ */}
      <Section title={t("designGuide.collapsible", { defaultValue: "Collapsible" })}>
        <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen} className="space-y-2">
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm">
              {collapsibleOpen ? t("designGuide.hide", { defaultValue: "Hide" }) : t("designGuide.show", { defaultValue: "Show" })} {t("designGuide.advancedFilters", { defaultValue: "advanced filters" })}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="rounded-md border border-border p-3">
            <div className="space-y-2">
              <Label htmlFor="owner-filter">{t("designGuide.owner", { defaultValue: "Owner" })}</Label>
              <Input id="owner-filter" placeholder={t("designGuide.filterByAgentName", { defaultValue: "Filter by agent name" })} />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </Section>

      {/* ============================================================ */}
      {/*  SHEET                                                        */}
      {/* ============================================================ */}
      <Section title={t("designGuide.sheet", { defaultValue: "Sheet" })}>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">{t("designGuide.openSidePanel", { defaultValue: "Open Side Panel" })}</Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>{t("designGuide.issueProperties", { defaultValue: "Issue Properties" })}</SheetTitle>
              <SheetDescription>{t("designGuide.editMetadataWithoutLeaving", { defaultValue: "Edit metadata without leaving the current page." })}</SheetDescription>
            </SheetHeader>
            <div className="space-y-4 px-4">
              <div className="space-y-1">
                <Label htmlFor="sheet-title">{t("designGuide.title", { defaultValue: "Title" })}</Label>
                <Input id="sheet-title" defaultValue={t("designGuide.improveOnboardingDocs", { defaultValue: "Improve onboarding docs" })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sheet-description">{t("designGuide.description", { defaultValue: "Description" })}</Label>
                <Textarea id="sheet-description" defaultValue={t("designGuide.captureSetupPitfalls", { defaultValue: "Capture setup pitfalls and screenshots." })} />
              </div>
            </div>
            <SheetFooter>
              <Button variant="outline">{t("designGuide.cancel", { defaultValue: "Cancel" })}</Button>
              <Button>{t("designGuide.save", { defaultValue: "Save" })}</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </Section>

      {/* ============================================================ */}
      {/*  SCROLL AREA                                                  */}
      {/* ============================================================ */}
      <Section title={t("designGuide.scrollArea", { defaultValue: "Scroll Area" })}>
        <ScrollArea className="h-36 rounded-md border border-border">
          <div className="space-y-2 p-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-md border border-border p-2 text-sm">
                {t("designGuide.heartbeatRunCompleted", { n: i + 1, defaultValue: "Heartbeat run #{{n}}: completed successfully" })}
              </div>
            ))}
          </div>
        </ScrollArea>
      </Section>

      {/* ============================================================ */}
      {/*  COMMAND                                                      */}
      {/* ============================================================ */}
      <Section title={t("designGuide.commandCmdk", { defaultValue: "Command (CMDK)" })}>
        <div className="rounded-md border border-border">
          <Command>
            <CommandInput placeholder={t("designGuide.typeACommandOrSearch", { defaultValue: "Type a command or search..." })} />
            <CommandList>
              <CommandEmpty>{t("designGuide.noResultsFound", { defaultValue: "No results found." })}</CommandEmpty>
              <CommandGroup heading={t("designGuide.pages", { defaultValue: "Pages" })}>
                <CommandItem>
                  <LayoutDashboard className="h-4 w-4" />
                  {t("designGuide.dashboard", { defaultValue: "Dashboard" })}
                </CommandItem>
                <CommandItem>
                  <CircleDot className="h-4 w-4" />
                  {t("designGuide.issues", { defaultValue: "Issues" })}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading={t("designGuide.actions", { defaultValue: "Actions" })}>
                <CommandItem>
                  <CommandIcon className="h-4 w-4" />
                  {t("designGuide.openCommandPalette", { defaultValue: "Open command palette" })}
                </CommandItem>
                <CommandItem>
                  <Plus className="h-4 w-4" />
                  {t("designGuide.createNewIssue", { defaultValue: "Create new issue" })}
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  BREADCRUMB                                                   */}
      {/* ============================================================ */}
      <Section title={t("designGuide.breadcrumb", { defaultValue: "Breadcrumb" })}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{t("designGuide.projects", { defaultValue: "Projects" })}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{t("designGuide.paperclipApp", { defaultValue: "Paperclip App" })}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t("designGuide.issueList", { defaultValue: "Issue List" })}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Section>

      {/* ============================================================ */}
      {/*  CARDS                                                        */}
      {/* ============================================================ */}
      <Section title={t("designGuide.cards", { defaultValue: "Cards" })}>
        <SubSection title={t("designGuide.dashboardAgentRuns", { defaultValue: "Dashboard agent runs" })}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {["running", "queued", "succeeded", "failed", "timed_out", "cancelled", "interrupted"].map((status) => (
              <AgentRunCard
                key={status}
                companyId="design-guide"
                run={{
                  id: `design-guide-${status}`, agentId: "design-guide-agent", agentName: "CodexCoder",
                  status, adapterType: "codex_local", invocationSource: "on_demand", triggerDetail: "manual",
                  startedAt: null, finishedAt: null, createdAt: "2026-09-11T12:00:00Z", issueId: "design-guide-task",
                }}
                issue={{ identifier: "PAP-559", title: t("designGuide.recreateWireframe", { defaultValue: "Recreate this wireframe on pages Paperclip" }), status: status === "succeeded" ? "done" : "in_progress" }}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t("designGuide.dashboardCardsParagraph", { defaultValue: "The dashboard and Live runs page use the same compact cards. In-progress task icons animate across the app, including between runs, to represent task workflow status. Live indicators report active execution. Open a run to view its status and transcript." })}</p>
        </SubSection>
        <SubSection title={t("designGuide.standardCard", { defaultValue: "Standard Card" })}>
          <Card>
            <CardHeader>
              <CardTitle>{t("designGuide.cardTitle", { defaultValue: "Card Title" })}</CardTitle>
              <CardDescription>{t("designGuide.cardDescription", { defaultValue: "Card description with supporting text." })}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{t("designGuide.cardContent", { defaultValue: "Card content goes here. This is the main body area." })}</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">{t("designGuide.action", { defaultValue: "Action" })}</Button>
              <Button variant="outline" size="sm">{t("designGuide.cancel", { defaultValue: "Cancel" })}</Button>
            </CardFooter>
          </Card>
        </SubSection>

        <SubSection title={t("designGuide.metricCards", { defaultValue: "Metric Cards" })}>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard icon={Bot} value={12} label={t("designGuide.activeAgents", { defaultValue: "Active Agents" })} description={t("designGuide.threeThisWeek", { defaultValue: "+3 this week" })} />
            <MetricCard icon={CircleDot} value={48} label={t("designGuide.openIssues", { defaultValue: "Open Issues" })} />
            <MetricCard icon={DollarSign} value="$1,234" label={t("designGuide.monthlyCost", { defaultValue: "Monthly Cost" })} description={t("designGuide.underBudget", { defaultValue: "Under budget" })} />
            <MetricCard icon={Zap} value="99.9%" label={t("designGuide.uptime", { defaultValue: "Uptime" })} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TABS                                                         */}
      {/* ============================================================ */}
      <Section title={t("designGuide.tabs", { defaultValue: "Tabs" })}>
        <SubSection title={t("designGuide.defaultPillVariant", { defaultValue: "Default (pill) variant" })}>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">{t("designGuide.overview", { defaultValue: "Overview" })}</TabsTrigger>
              <TabsTrigger value="runs">{t("designGuide.runs", { defaultValue: "Runs" })}</TabsTrigger>
              <TabsTrigger value="config">{t("designGuide.config", { defaultValue: "Config" })}</TabsTrigger>
              <TabsTrigger value="costs">{t("designGuide.costs", { defaultValue: "Costs" })}</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.overviewTabContent", { defaultValue: "Overview tab content." })}</p>
            </TabsContent>
            <TabsContent value="runs">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.runsTabContent", { defaultValue: "Runs tab content." })}</p>
            </TabsContent>
            <TabsContent value="config">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.configTabContent", { defaultValue: "Config tab content." })}</p>
            </TabsContent>
            <TabsContent value="costs">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.costsTabContent", { defaultValue: "Costs tab content." })}</p>
            </TabsContent>
          </Tabs>
        </SubSection>

        <SubSection title={t("designGuide.lineVariant", { defaultValue: "Line variant" })}>
          <Tabs defaultValue="summary">
            <TabsList variant="line">
              <TabsTrigger value="summary">{t("designGuide.summary", { defaultValue: "Summary" })}</TabsTrigger>
              <TabsTrigger value="details">{t("designGuide.details", { defaultValue: "Details" })}</TabsTrigger>
              <TabsTrigger value="comments">{t("designGuide.comments", { defaultValue: "Comments" })}</TabsTrigger>
            </TabsList>
            <TabsContent value="summary">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.summaryContent", { defaultValue: "Summary content with underline tabs." })}</p>
            </TabsContent>
            <TabsContent value="details">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.detailsContent", { defaultValue: "Details content." })}</p>
            </TabsContent>
            <TabsContent value="comments">
              <p className="text-sm text-muted-foreground py-4">{t("designGuide.commentsContent", { defaultValue: "Comments content." })}</p>
            </TabsContent>
          </Tabs>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  ENTITY ROWS                                                  */}
      {/* ============================================================ */}
      <Section title={t("designGuide.entityRows", { defaultValue: "Entity Rows" })}>
        <div className="border border-border rounded-md">
          <EntityRow
            leading={
              <>
                <StatusIcon status="in_progress" />
                {/* PAP-411: PriorityIcon hidden behind SHOW_TASK_PRIORITY_UI. */}
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="high" />}
              </>
            }
            identifier="PAP-001"
            title={t("designGuide.implementAuthenticationFlow", { defaultValue: "Implement authentication flow" })}
            subtitle={t("designGuide.responsibleAgentAlpha", { defaultValue: "Responsible: Agent Alpha" })}
            trailing={<IssueStatusBadge status="in_progress" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="done" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="medium" />}
              </>
            }
            identifier="PAP-002"
            title={t("designGuide.setUpCicdPipeline", { defaultValue: "Set up CI/CD pipeline" })}
            subtitle={t("designGuide.completedTwoDaysAgo", { defaultValue: "Completed 2 days ago" })}
            trailing={<IssueStatusBadge status="done" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="todo" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="low" />}
              </>
            }
            identifier="PAP-003"
            title={t("designGuide.writeApiDocumentation", { defaultValue: "Write API documentation" })}
            trailing={<IssueStatusBadge status="todo" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="blocked" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="critical" />}
              </>
            }
            identifier="PAP-004"
            title={t("designGuide.deployToProduction", { defaultValue: "Deploy to production" })}
            subtitle={t("designGuide.blockedByPap001", { defaultValue: "Blocked by PAP-001" })}
            trailing={<IssueStatusBadge status="blocked" />}
            selected
          />
        </div>
        <SubSection title={t("designGuide.membershipAction", { defaultValue: "Membership action" })}>
          <div className="border border-border rounded-md">
            <EntityRow
              title={t("designGuide.joinedResource", { defaultValue: "Joined resource" })}
              subtitle={t("designGuide.hoverOrFocusToRevealAction", { defaultValue: "Hover or focus the row to reveal the reserved action slot." })}
              className="group"
              trailing={
                <MembershipAction
                  state="joined"
                  resourceName={t("designGuide.joinedResource", { defaultValue: "Joined resource" })}
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={t("designGuide.leftResource", { defaultValue: "Left resource" })}
              subtitle={t("designGuide.persistentActionDimmed", { defaultValue: "Persistent action with dimmed row content." })}
              className="group text-foreground/55"
              trailing={
                <MembershipAction
                  state="left"
                  resourceName={t("designGuide.leftResource", { defaultValue: "Left resource" })}
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={t("designGuide.leavingResource", { defaultValue: "Leaving resource" })}
              subtitle={t("designGuide.disabledWhileOptimisticPending", { defaultValue: "Disabled while the optimistic mutation is pending." })}
              className="group text-foreground/55"
              trailing={
                <MembershipAction
                  state="left"
                  pending
                  pendingState="left"
                  resourceName={t("designGuide.leavingResource", { defaultValue: "Leaving resource" })}
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={t("designGuide.joiningResource", { defaultValue: "Joining resource" })}
              subtitle={t("designGuide.targetStateVisibleImmediately", { defaultValue: "The target state is visible immediately while the server confirms." })}
              className="group"
              trailing={
                <MembershipAction
                  state="joined"
                  pending
                  pendingState="joined"
                  resourceName={t("designGuide.joiningResource", { defaultValue: "Joining resource" })}
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  FILTER BAR                                                   */}
      {/* ============================================================ */}
      <Section title={t("designGuide.filterBar", { defaultValue: "Filter Bar" })}>
        <FilterBar
          filters={filters}
          onRemove={(key) => setFilters((f) => f.filter((x) => x.key !== key))}
          onClear={() => setFilters([])}
        />
        {filters.length === 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFilters([
                { key: "status", label: t("designGuide.status", { defaultValue: "Status" }), value: t("designGuide.active", { defaultValue: "Active" }) },
                // PAP-411: priority filter demo row suppressed while SHOW_TASK_PRIORITY_UI is off.
                ...(SHOW_TASK_PRIORITY_UI
                  ? [{ key: "priority", label: t("designGuide.priority", { defaultValue: "Priority" }), value: t("designGuide.high", { defaultValue: "High" }) } as FilterValue]
                  : []),
              ])
            }
          >
            {t("designGuide.resetFilters", { defaultValue: "Reset filters" })}
          </Button>
        )}
      </Section>

      {/* ============================================================ */}
      {/*  AVATARS                                                      */}
      {/* ============================================================ */}
      <Section title={t("designGuide.avatars", { defaultValue: "Avatars" })}>
        <SubSection title={t("designGuide.sizes", { defaultValue: "Sizes" })}>
          <div className="flex items-center gap-3">
            <Avatar size="sm"><AvatarFallback>SM</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>DF</AvatarFallback></Avatar>
            <Avatar size="lg"><AvatarFallback>LG</AvatarFallback></Avatar>
          </div>
        </SubSection>

        <SubSection title={t("designGuide.group", { defaultValue: "Group" })}>
          <AvatarGroup>
            <Avatar><AvatarFallback>A1</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>A2</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>A3</AvatarFallback></Avatar>
            <AvatarGroupCount>+5</AvatarGroupCount>
          </AvatarGroup>
        </SubSection>
      </Section>

      <Section title={t("designGuide.appLogos", { defaultValue: "App logos" })}>
        <SubSection title={t("designGuide.officialMarksAndRuntimeFallback", { defaultValue: "Official marks and runtime fallback" })}>
          <div className="flex items-center gap-3">
            <AppLogo
              name="Notion"
              logoUrl="/brands/apps/notion.svg"
              darkLogoUrl="/brands/apps/notion-dark.svg"
              size={36}
            />
            <AppLogo name="Jira" logoUrl="/brands/apps/jira.svg" darkLogoUrl="/brands/apps/jira-dark.svg" size={44} />
            <AppLogo name="Fallback" logoUrl="/brands/apps/does-not-exist.svg" size={36} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  IDENTITY                                                     */}
      {/* ============================================================ */}
      <Section title={t("designGuide.agentPersonas", { defaultValue: "Agent personas" })}>
        {uiRefresh && (
          <SubSection title={t("designGuide.compact3dPortraits", { defaultValue: "Compact 3D portraits" })}>
            <div className="flex flex-wrap gap-3">
              {AGENT_PALETTE_IDS.map(palette => (
                <AgentAvatar key={palette} agent={{ appearance: appearanceForPalette(palette) }} size={32} label={palette} />
              ))}
            </div>
          </SubSection>
        )}
        <SubSection title={t("designGuide.stablePaletteIdentities", { defaultValue: "Stable palette identities" })}>
          <div className="flex flex-wrap gap-3">{AGENT_PALETTE_IDS.map(palette => <AgentAvatar key={palette} appearance={appearanceForPalette(palette)} size={48} label={palette} />)}</div>
        </SubSection>
        <SubSection title={t("designGuide.onboardingAndLiveCharacter", { defaultValue: "Onboarding and live character" })}>
          <p className="text-sm text-muted-foreground">{t("designGuide.placeOneLiveCharacter", { defaultValue: "Place one live character beside the agent name. Onboarding uses a larger padded frame." })}{" "}
            {uiRefresh
            ? t("designGuide.onboardingFollowsPointer", { defaultValue: "Onboarding, agent headers and the selected chat contact follow the pointer across the page. Other chat contacts stay still." })
            : t("designGuide.onboardingFollowsPointerAlt", { defaultValue: "Onboarding and agent headers follow the pointer across the page; other placements track within their region." })}{" "}
            {t("designGuide.fullPageExamplesInStorybook", { defaultValue: "Full-page examples are in Storybook under Agents / Personas / Full pages." })}</p>
          <div className="flex gap-4"><AgentCharacter muted state="sleepy" motion="still" size={128} /><AgentCharacter size={128} /></div>
        </SubSection>
      </Section>
      <Section title={t("designGuide.humanIdentity", { defaultValue: "Human identity" })}>
        <SubSection title={t("designGuide.sizes", { defaultValue: "Sizes" })}>
          <div className="flex items-center gap-6">
            <Identity name="Alex Morgan" size="sm" />
            <Identity name="Alex Morgan" />
            <Identity name="Alex Morgan" size="lg" />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.initialsDerivation", { defaultValue: "Initials derivation" })}>
          <div className="flex flex-col gap-2">
            <Identity name="Casey Jordan" size="sm" />
            <Identity name="Alpha" size="sm" />
            <Identity name="Quinn Lee" size="sm" />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.customInitials", { defaultValue: "Custom initials" })}>
          <Identity name="Backend Service" initials="BS" size="sm" />
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TOOLTIPS                                                     */}
      {/* ============================================================ */}
      <Section title={t("designGuide.tooltips", { defaultValue: "Tooltips" })}>
        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">{t("designGuide.hoverMe", { defaultValue: "Hover me" })}</Button>
            </TooltipTrigger>
            <TooltipContent>{t("designGuide.thisIsATooltip", { defaultValue: "This is a tooltip" })}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm"><Settings /></Button>
            </TooltipTrigger>
            <TooltipContent>{t("designGuide.settings", { defaultValue: "Settings" })}</TooltipContent>
          </Tooltip>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  DIALOG                                                       */}
      {/* ============================================================ */}
      <Section title={t("designGuide.dialog", { defaultValue: "Dialog" })}>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">{t("designGuide.openDialog", { defaultValue: "Open Dialog" })}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("designGuide.dialogTitle", { defaultValue: "Dialog Title" })}</DialogTitle>
              <DialogDescription>
                {t("designGuide.sampleDialogDescription", { defaultValue: "This is a sample dialog showing the standard layout with header, content, and footer." })}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>{t("designGuide.name", { defaultValue: "Name" })}</Label>
                <Input placeholder={t("designGuide.enterAName", { defaultValue: "Enter a name" })} className="mt-1.5" />
              </div>
              <div>
                <Label>{t("designGuide.description", { defaultValue: "Description" })}</Label>
                <Textarea placeholder={t("designGuide.describe", { defaultValue: "Describe..." })} className="mt-1.5" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline">{t("designGuide.cancel", { defaultValue: "Cancel" })}</Button>
              <Button>{t("designGuide.save", { defaultValue: "Save" })}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Section>

      {/* ============================================================ */}
      {/*  EMPTY STATE                                                  */}
      {/* ============================================================ */}
      <Section title={t("designGuide.emptyState", { defaultValue: "Empty State" })}>
        <div className="border border-border rounded-md">
          <EmptyState
            icon={Inbox}
            message={t("designGuide.noItemsToShow", { defaultValue: "No items to show. Create your first one to get started." })}
            action={t("designGuide.createItem", { defaultValue: "Create Item" })}
            onAction={() => {}}
          />
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  PROGRESS BARS                                                */}
      {/* ============================================================ */}
      <Section title={t("designGuide.progressBarsBudget", { defaultValue: "Progress Bars (Budget)" })}>
        <div className="space-y-3">
          {[
            { label: t("designGuide.underBudget40", { defaultValue: "Under budget (40%)" }), pct: 40, color: "bg-green-400" },
            { label: t("designGuide.warning75", { defaultValue: "Warning (75%)" }), pct: 75, color: "bg-yellow-400" },
            { label: t("designGuide.overBudget95", { defaultValue: "Over budget (95%)" }), pct: 95, color: "bg-red-400" },
          ].map(({ label, pct, color }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-xs font-mono">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-(--tp-width-background-color) duration-150 ${color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  LOG VIEWER                                                   */}
      {/* ============================================================ */}
      <Section title={t("designGuide.logViewer", { defaultValue: "Log Viewer" })}>
        <div className="bg-neutral-950 rounded-lg p-3 font-mono text-xs max-h-80 overflow-y-auto">
          <div className="text-foreground">{t("designGuide.logAgentStarted", { defaultValue: "[12:00:01] INFO  Agent started successfully" })}</div>
          <div className="text-foreground">{t("designGuide.logProcessingTask", { defaultValue: "[12:00:02] INFO  Processing task PAP-001" })}</div>
          <div className="text-yellow-400">{t("designGuide.logRateLimitApproaching", { defaultValue: "[12:00:05] WARN  Rate limit approaching (80%)" })}</div>
          <div className="text-foreground">{t("designGuide.logTaskCompleted", { defaultValue: "[12:00:08] INFO  Task PAP-001 completed" })}</div>
          <div className="text-red-400">{t("designGuide.logConnectionTimeout", { defaultValue: "[12:00:12] ERROR Connection timeout to upstream service" })}</div>
          <div className="text-blue-300">{t("designGuide.logRetryingConnection", { defaultValue: "[12:00:12] SYS   Retrying connection in 5s..." })}</div>
          <div className="text-foreground">{t("designGuide.logReconnected", { defaultValue: "[12:00:17] INFO  Reconnected successfully" })}</div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 animate-pulse" />
              <span className="inline-flex h-full w-full rounded-full bg-blue-500" />
            </span>
            <span className="text-blue-600 dark:text-blue-400">{t("designGuide.live", { defaultValue: "Live" })}</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  PROPERTY ROW PATTERN                                         */}
      {/* ============================================================ */}
      <Section title={t("designGuide.propertyRowPattern", { defaultValue: "Property Row Pattern" })}>
        <div className="border border-border rounded-md p-4 space-y-1 max-w-sm">
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{t("designGuide.status", { defaultValue: "Status" })}</span>
            <StatusBadge status="active" />
          </div>
          {/* PAP-411: priority metadata row hidden behind SHOW_TASK_PRIORITY_UI. */}
          {SHOW_TASK_PRIORITY_UI && (
            <div className="flex items-center justify-between py-1.5">
              <span className="text-xs text-muted-foreground">{t("designGuide.priority", { defaultValue: "Priority" })}</span>
              <PriorityIcon priority="high" />
            </div>
          )}
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{t("designGuide.responsible", { defaultValue: "Responsible" })}</span>
            <div className="flex items-center gap-1.5">
              <Avatar size="sm"><AvatarFallback>A</AvatarFallback></Avatar>
              <span className="text-xs">Agent Alpha</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{t("designGuide.created", { defaultValue: "Created" })}</span>
            <span className="text-xs">Jan 15, 2025</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  NAVIGATION PATTERNS                                          */}
      {/* ============================================================ */}
      <Section title={t("designGuide.navigationPatterns", { defaultValue: "Navigation Patterns" })}>
        <SubSection title={t("designGuide.independentMcpConnections", { defaultValue: "Independent MCP connections" })}>
          <p className="text-sm text-muted-foreground">{t("designGuide.mcpConnectionsParagraph", { defaultValue: "Zapier, Arcade, Composio and Executor each own a connection. Their controlled setup views share Access → Connect. Tool discovery completes setup. Saved connections reuse the standard Permissions action list and per-action Test dialog. Storybook’s Apps / Connections groups use in-memory provider fixtures." })}</p>
          <RemoteMcpDesignExample />
        </SubSection>
        <SubSection title={t("designGuide.setupWizard", { defaultValue: "Setup wizard" })}>
          <p className="text-sm text-muted-foreground">{t("designGuide.setupWizardParagraph", { defaultValue: "Shared by connection setup and trigger previews. Setup navigation takes over the section sidebar; each step owns a single footer." })}</p>
          <div className="max-w-sm space-y-6">
            <SetupWizardNavigation inline labels={[t("designGuide.chooseTrigger", { defaultValue: "Choose trigger" }), t("designGuide.configure", { defaultValue: "Configure" }), t("designGuide.review", { defaultValue: "Review" })]} step={wizardStep} availableStep={2} onSelect={setWizardStep} />
            <SetupWizardFooter onSaveExit={() => setWizardStep(0)}><Button onClick={() => setWizardStep((wizardStep + 1) % 3)}>{t("designGuide.continue", { defaultValue: "Continue" })}</Button></SetupWizardFooter>
          </div>
        </SubSection>
        <SubSection title={t("designGuide.agentChatPicker", { defaultValue: "Agent chat picker" })}>
          <AgentChatPickerExample />
          <SubSection title={t("designGuide.agentConversationSidebar", { defaultValue: "Agent conversation sidebar" })}>
            <div className="flex flex-wrap gap-4">
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} onSelect={() => {}} onBrowse={() => {}} /></div>
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} loading /></div>
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} error={new Error(t("designGuide.unavailable", { defaultValue: "Unavailable" }))} onRetry={() => {}} /></div>
            </div>
          </SubSection>
        </SubSection>
        <SubSection title={t("designGuide.sidebarNavItems", { defaultValue: "Sidebar nav items" })}>
          <p className="text-sm text-muted-foreground">
            {t("designGuide.sidebarNavParagraph", { defaultValue: "Layout accepts sidebarSections to compose additional SidebarSection groups inside the shared sidebar. Use SidebarNavItem for each row, with sibling action buttons for starring or menus. The Chats section shows starred agents, the earliest-created agent when unstarred, then four recent agents without duplicates. Compose and star controls share a vertical column. Compose appears on hover or keyboard focus and remains visible on touch; starred icons remain visible. The picker searches all company agents by name or role without a subtitle, count, continuation labels, or footer. Task breadcrumbs support leading identity and trailing actions beside the label, including single-item task headers; see the Agent chat Storybook." })}
          </p>
          <Card className="block w-60 p-3 space-y-0.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-accent text-accent-foreground">
              <LayoutDashboard className="h-4 w-4" />
              {t("designGuide.dashboard", { defaultValue: "Dashboard" })}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <CircleDot className="h-4 w-4" />
              {t("designGuide.issues", { defaultValue: "Issues" })}
              <Badge variant="ghost" className="ml-auto bg-primary text-primary-foreground px-1.5">
                12
              </Badge>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <Bot className="h-4 w-4" />
              {t("designGuide.agents", { defaultValue: "Agents" })}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <Hexagon className="h-4 w-4" />
              {t("designGuide.projects", { defaultValue: "Projects" })}
            </div>
          </Card>
        </SubSection>

        <SubSection title={t("designGuide.viewToggle", { defaultValue: "View toggle" })}>
          <div className="flex items-center border border-border rounded-md w-fit">
            <button className="px-3 py-1.5 text-xs font-medium bg-accent text-foreground rounded-l-md">
              <ListTodo className="h-3.5 w-3.5 inline mr-1" />
              {t("designGuide.list", { defaultValue: "List" })}
            </button>
            <button className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50 rounded-r-md">
              <Target className="h-3.5 w-3.5 inline mr-1" />
              {t("designGuide.org", { defaultValue: "Org" })}
            </button>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  GROUPED LIST (Issues pattern)                                */}
      {/* ============================================================ */}
      <Section title={t("designGuide.groupedListIssuesPattern", { defaultValue: "Grouped List (Issues pattern)" })}>
        <div>
          <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-t-md">
            <StatusIcon status="in_progress" />
            <span className="text-sm font-medium">{t("designGuide.inProgress", { defaultValue: "In Progress" })}</span>
            <span className="text-xs text-muted-foreground ml-1">2</span>
          </div>
          <div className="border border-border rounded-b-md">
            {/* PAP-411: leading PriorityIcon hidden behind SHOW_TASK_PRIORITY_UI. */}
            <EntityRow
              leading={SHOW_TASK_PRIORITY_UI ? <PriorityIcon priority="high" /> : undefined}
              identifier="PAP-101"
              title={t("designGuide.buildAgentHeartbeatSystem", { defaultValue: "Build agent heartbeat system" })}
              onClick={() => {}}
            />
            <EntityRow
              leading={SHOW_TASK_PRIORITY_UI ? <PriorityIcon priority="medium" /> : undefined}
              identifier="PAP-102"
              title={t("designGuide.addCostTrackingDashboard", { defaultValue: "Add cost tracking dashboard" })}
              onClick={() => {}}
            />
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  COMMENT THREAD PATTERN                                       */}
      {/* ============================================================ */}
      <Section title={t("designGuide.commentThreadPattern", { defaultValue: "Comment Thread Pattern" })}>
        <div className="space-y-3 max-w-2xl">
          <h3 className="text-sm font-semibold">{t("designGuide.commentsWithCount", { defaultValue: "Comments (2)" })}</h3>
          <div className="space-y-3">
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">{t("designGuide.agent", { defaultValue: "Agent" })}</span>
                <span className="text-xs text-muted-foreground">Jan 15, 2025</span>
              </div>
              <p className="text-sm">{t("designGuide.startedWorkingOnAuthModule", { defaultValue: "Started working on the authentication module. Will need API keys configured." })}</p>
            </div>
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">{t("designGuide.human", { defaultValue: "Human" })}</span>
                <span className="text-xs text-muted-foreground">Jan 16, 2025</span>
              </div>
              <p className="text-sm">{t("designGuide.apiKeysAddedToVault", { defaultValue: "API keys have been added to the vault. Please proceed." })}</p>
            </div>
          </div>
          <div className="space-y-2">
            <Textarea placeholder={t("designGuide.leaveAComment", { defaultValue: "Leave a comment..." })} rows={3} />
            <Button size="sm">{t("designGuide.comment", { defaultValue: "Comment" })}</Button>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  COST TABLE PATTERN                                           */}
      {/* ============================================================ */}
      <Section title={t("designGuide.costTablePattern", { defaultValue: "Cost Table Pattern" })}>
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-accent/20">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{t("designGuide.model", { defaultValue: "Model" })}</th>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{t("designGuide.tokens", { defaultValue: "Tokens" })}</th>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{t("designGuide.cost", { defaultValue: "Cost" })}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="px-3 py-2">claude-sonnet-4-20250514</td>
                <td className="px-3 py-2 font-mono">1.2M</td>
                <td className="px-3 py-2 font-mono">$18.00</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-3 py-2">claude-haiku-4-20250506</td>
                <td className="px-3 py-2 font-mono">500k</td>
                <td className="px-3 py-2 font-mono">$1.25</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">{t("designGuide.total", { defaultValue: "Total" })}</td>
                <td className="px-3 py-2 font-mono">1.7M</td>
                <td className="px-3 py-2 font-mono font-medium">$19.25</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SKELETONS                                                    */}
      {/* ============================================================ */}
      <Section title={t("designGuide.skeletons", { defaultValue: "Skeletons" })}>
        <SubSection title={t("designGuide.individual", { defaultValue: "Individual" })}>
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-8 w-full max-w-sm" />
            <Skeleton className="h-20 w-full" />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.pageSkeletonList", { defaultValue: "Page Skeleton (list)" })}>
          <div className="border border-border rounded-md p-4">
            <PageSkeleton variant="list" />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.pageSkeletonDetail", { defaultValue: "Page Skeleton (detail)" })}>
          <div className="border border-border rounded-md p-4">
            <PageSkeleton variant="detail" />
          </div>
        </SubSection>
        <SubSection title={t("designGuide.taskConversationLoading", { defaultValue: "Task conversation loading" })}>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="relative h-96 overflow-hidden rounded-md border border-border">
              <TaskChatLoadingShell mobile={false} streamlined coordinator={false} />
            </div>
            <div className="coordinator-workspace relative h-96 overflow-hidden rounded-md border border-border">
              <TaskChatLoadingShell mobile streamlined coordinator />
            </div>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  SEPARATOR                                                    */}
      {/* ============================================================ */}
      <Section title={t("designGuide.separator", { defaultValue: "Separator" })}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{t("designGuide.horizontal", { defaultValue: "Horizontal" })}</p>
          <Separator />
          <div className="flex items-center gap-4 h-8">
            <span className="text-sm">{t("designGuide.left", { defaultValue: "Left" })}</span>
            <Separator orientation="vertical" />
            <span className="text-sm">{t("designGuide.right", { defaultValue: "Right" })}</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  ICON REFERENCE                                               */}
      {/* ============================================================ */}
      {/*  TEAM CATALOG                                                 */}
      {/* ============================================================ */}
      <Section title={t("designGuide.teamCatalog", { defaultValue: "Team Catalog" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.teamCatalogIntro", { defaultValue: "Components from the Team Catalog browse/install surface (" })}<code className="font-mono text-xs">/teams-catalog</code>{t("designGuide.teamCatalogFixtures", { defaultValue: "). Fixtures are shared with the Storybook stories." })}
        </p>

        <SubSection title={t("designGuide.teamRowBrowseList", { defaultValue: "TeamRow (browse list)" })}>
          <div className="w-(--sz-28rem) rounded-md border border-border">
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">
              {t("designGuide.bundledOne", { defaultValue: "Bundled · 1" })}
            </div>
            <TeamRow team={sampleTeam} selected onSelect={() => {}} />
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">
              {t("designGuide.optionalTwo", { defaultValue: "Optional · 2" })}
            </div>
            <TeamRow team={optionalTeam} selected={false} onSelect={() => {}} />
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">
              {t("designGuide.installedTwo", { defaultValue: "Installed · 2" })}
            </div>
            <TeamRow team={sampleTeam} selected={false} onSelect={() => {}} installed={outOfDateInstalledState} />
            <TeamRow team={warnTeam} selected={false} onSelect={() => {}} installed={currentInstalledState} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.installedTeamsCollapse", { defaultValue: "Installed teams collapse under " })}<code className="font-mono">INSTALLED · N</code>{t("designGuide.anOutOfDateInstall", { defaultValue: "; an out-of-date install (server " })}<code className="font-mono">originHash</code>{t("designGuide.notEqualToCatalog", { defaultValue: " ≠ catalog " })}<code className="font-mono">contentHash</code>{t("designGuide.showsAmberBadge", { defaultValue: ") shows the amber " })}<code className="font-mono">↑</code>{t("designGuide.badgePap10256", { defaultValue: " badge (PAP-10256)." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.teamCardOnboardingGrid", { defaultValue: "TeamCard (onboarding grid)" })}>
          <p className="text-xs text-muted-foreground">
            {t("designGuide.squareTileForOnboarding", { defaultValue: "Square tile for the onboarding “Pick a starter team” grid. Selected tile gets " })}<code className="font-mono">ring-2 ring-ring</code>{t("designGuide.drivesTheFlow", { defaultValue: ". Drives the " })}<code className="font-mono">useInstallTeamCatalogEntry</code>{t("designGuide.simplifiedFlow", { defaultValue: " simplified flow." })}
          </p>
          <TeamCardShowcase />
        </SubSection>

        <SubSection title="TeamHierarchyPreview">
          <div className="max-w-md">
            <TeamHierarchyPreview team={sampleTeam} />
          </div>
        </SubSection>

        <SubSection title="RequiredSkillsList">
          <div className="max-w-xl">
            <RequiredSkillsList skills={sampleTeam.requiredSkills} />
          </div>
        </SubSection>

        <SubSection title="EnvInputsList">
          <div className="max-w-xl">
            <EnvInputsList inputs={sampleTeam.envInputs} />
          </div>
        </SubSection>

        <SubSection title="ExternalSourcesList">
          <div className="max-w-xl">
            <ExternalSourcesList sources={sampleTeam.sourceRefs} />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.sourcePolicyStep", { defaultValue: "Source policy step (StepSourcePolicy)" })}>
          <div className="max-w-xl rounded-md border border-border p-4">
            <StepSourcePolicy
              team={warnTeam}
              allowExternalSources={allowExternal}
              allowUnpinnedOptionalSources={allowUnpinned}
              allowLocalPathSources={allowLocalPath}
              onChange={(key, value) => {
                if (key === "external") setAllowExternal(value);
                if (key === "unpinned") setAllowUnpinned(value);
                if (key === "localPath") setAllowLocalPath(value);
              }}
            />
          </div>
        </SubSection>

        <SubSection title={t("designGuide.skillPlanStep", { defaultValue: "Skill plan step (StepSkillPlan)" })}>
          <div className="max-w-xl rounded-md border border-border p-4">
            <StepSkillPlan team={sampleTeam} preparations={sampleSkillPreparations} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      <Section title={t("designGuide.commonIconsLucide", { defaultValue: "Common Icons (Lucide)" })}>
        <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
          {[
            ["Inbox", Inbox],
            ["ListTodo", ListTodo],
            ["CircleDot", CircleDot],
            ["Hexagon", Hexagon],
            ["Target", Target],
            ["LayoutDashboard", LayoutDashboard],
            ["Bot", Bot],
            ["DollarSign", DollarSign],
            ["History", History],
            ["Search", Search],
            ["Plus", Plus],
            ["Trash2", Trash2],
            ["Settings", Settings],
            ["User", User],
            ["Mail", Mail],
            ["Upload", Upload],
            ["Zap", Zap],
          ].map(([name, Icon]) => {
            const LucideIcon = Icon as React.FC<{ className?: string }>;
            return (
              <div key={name as string} className="flex flex-col items-center gap-1.5 p-2">
                <LucideIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-(length:--text-nano) text-muted-foreground font-mono">{name as string}</span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  KEYBOARD SHORTCUTS                                           */}
      {/* ============================================================ */}
      <Section title={t("designGuide.keyboardShortcuts", { defaultValue: "Keyboard Shortcuts" })}>
        <div className="border border-border rounded-md divide-y divide-border text-sm">
          {[
            ["Cmd+K / Ctrl+K", t("designGuide.openCommandPaletteShortcut", { defaultValue: "Open Command Palette" })],
            ["C", t("designGuide.newIssueOutsideInputs", { defaultValue: "New Issue (outside inputs)" })],
            ["[", t("designGuide.toggleSidebar", { defaultValue: "Toggle Sidebar" })],
            ["]", t("designGuide.togglePropertiesPanel", { defaultValue: "Toggle Properties Panel" })],

            ["Enter / Shift+Enter", t("designGuide.submitTaskMessage", { defaultValue: "Submit task message / add a new line (Command/Ctrl+Enter is available in Experimental settings)" })],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between px-4 py-2">
              <span className="text-muted-foreground">{desc}</span>
              <kbd className="px-2 py-0.5 text-xs font-mono bg-muted rounded border border-border">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </Section>

      <Section title={t("designGuide.issueOutputSurface", { defaultValue: "Issue Output Surface" })}>
        <SubSection title={t("designGuide.multipleOutputs", { defaultValue: "Multiple outputs (primary video + 'Also produced')" })}>
          <IssueOutputSection workProducts={DESIGN_GUIDE_OUTPUTS} />
        </SubSection>
        <SubSection title={t("designGuide.degradedOutput", { defaultValue: "Degraded output (invalid / failed attachment metadata)" })}>
          <IssueOutputSection workProducts={DESIGN_GUIDE_DEGRADED_OUTPUTS} />
        </SubSection>
        <SubSection title={t("designGuide.emptyStateLower", { defaultValue: "Empty state" })}>
          <p className="text-xs text-muted-foreground">
            {t("designGuide.issueOutputEmptyParagraph", { defaultValue: "When an issue has produced no artifact work products, the Output section renders nothing at all (no placeholder card)." })}
          </p>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TOOLS & ACCESS (PAP-10389)                                   */}
      {/* ============================================================ */}
      <Section title={t("designGuide.toolsAndAccess", { defaultValue: "Tools & Access" })}>
        <SubSection title={t("designGuide.enforcementBannerDefault", { defaultValue: "EnforcementBanner — default / denied-detected" })}>
          <div className="space-y-3">
            <EnforcementBanner companyId="" forceVariant="default" recentDenialCount={0} />
            <EnforcementBanner companyId="" forceVariant="denied-detected" recentDenialCount={3} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.enforcementBannerDefaultParagraph1", { defaultValue: "Persistent at the top of the Tools & Access surface. Tints to " })}<code>denied-detected</code>{t("designGuide.enforcementBannerDefaultParagraph2", { defaultValue: " when governed tool calls were denied or failed in the last hour. Observability only — enforcement lives in the tool gateway." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.enforcementBannerTones", { defaultValue: "EnforcementBanner — presentational tones (info / warning / error)" })}>
          <div className="space-y-3">
            <EnforcementBanner
              tone="info"
              title={t("designGuide.effectiveAccessResolved", { defaultValue: "Effective access — server resolved." })}
              body={t("designGuide.effectiveAccessBody", { defaultValue: "This is exactly what the tool gateway will accept. Profile and policy edits reflect within ~5s; the prompt cannot expand it." })}
            />
            <EnforcementBanner
              tone="warning"
              title={t("designGuide.localStdioTitle", { defaultValue: "Local stdio is local code execution, not a security sandbox." })}
              body={t("designGuide.localStdioBody", { defaultValue: "A local-stdio slot runs with the orchestrator's privileges. Only bind trusted commands; quarantine anything you would not run yourself." })}
            />
            <EnforcementBanner
              tone="error"
              title={t("designGuide.runtimeFailedClosed", { defaultValue: "Runtime failed closed." })}
              body={t("designGuide.runtimeFailedClosedBody", { defaultValue: "The supervisor is restarting (attempt 2/3). The gateway returns runtime-error and the agent does not see partial output." })}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.staticGovernanceCopy1", { defaultValue: "Static governance copy with a tone. Used for the PAP-10400 trust-tier banner on Runtime and the effective-access banner on Agent → Tools. Pass " })}<code>title</code>{t("designGuide.staticGovernanceCopy2", { defaultValue: "/" })}<code>body</code>{t("designGuide.staticGovernanceCopy3", { defaultValue: " and an optional " })}<code>icon</code>{t("designGuide.staticGovernanceCopy4", { defaultValue: "." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.actionApprovalCardPendingStale", { defaultValue: "Action approval card — pending / stale (surfaces 11/12)" })}>
          <div className="grid gap-4 lg:grid-cols-2">
            <ActionCard
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉", unfurl_links: false }}
              reason={t("designGuide.toolCanWriteToWorkspace", { defaultValue: "This tool can write to your workspace, so a human signs off before the agent posts." })}
              policyNumber={7}
              expiresInLabel={t("designGuide.expiresIn23h51m", { defaultValue: "expires in 23h 51m" })}
            />
            <ActionCard
              variant="stale"
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:7d793037a0760186574b0282f2f435e7a4b1b2b0b822cd15d6c15b0f00a0e3f1",
                previousCatalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉", unfurl_links: false }}
              reason={t("designGuide.toolCanWriteToWorkspace", { defaultValue: "This tool can write to your workspace, so a human signs off before the agent posts." })}
              policyNumber={7}
              expiresInLabel={t("designGuide.expiresIn18h02m", { defaultValue: "expires in 18h 02m" })}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.signedPayloadSha1", { defaultValue: "Signed payload sha256 + expiry surface on every variant (PAP-10400). The " })}<code>stale</code>{t("designGuide.signedPayloadSha2", { defaultValue: " variant tints the border amber, banners the catalog-hash mismatch, strikes through the previous hash next to the current one, and renders " })}<code>Approve</code>{t("designGuide.signedPayloadSha3", { defaultValue: " disabled until the request is re-issued." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.actionApprovalCardMobile", { defaultValue: "Action approval card — mobile (390×844, surface 99)" })}>
          <div className="w-(--sz-390px) max-w-full rounded-xl border border-border bg-background p-3">
            <ActionCardMobile
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉" }}
              reason={t("designGuide.toolCanWriteToWorkspace", { defaultValue: "This tool can write to your workspace, so a human signs off before the agent posts." })}
              policyNumber={7}
              expiresInLabel={t("designGuide.expiresIn23h51m", { defaultValue: "expires in 23h 51m" })}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.actionApprovalCardMobileParagraph", { defaultValue: "Identical content; the three buttons stack full-width in the order Approve / Deny / Edit & re-sign, and the bindings table uses a 70px label column." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.bindingsTableReused", { defaultValue: "BindingsTable (reused in the audit row drilldown)" })}>
          <BindingsTable
            rows={[
              { label: t("designGuide.application", { defaultValue: "Application" }), value: "Slack · manifest v2.4.1" },
              { label: t("designGuide.connection", { defaultValue: "Connection" }), value: "https://slack.com/api · acme-workspace", mono: true },
              { label: t("designGuide.catalog", { defaultValue: "Catalog" }), value: "sha256:9f86d081…f00a08", mono: true },
              { label: t("designGuide.payload", { defaultValue: "Payload" }), value: "sha256:2c26b46b…66e7ae", mono: true },
            ]}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.twoColumnKeyValue", { defaultValue: "Two-column key/value block with mono values. Lives inside " })}<code>ActionCard</code>{t("designGuide.andReusedStandalone", { defaultValue: " and is reused standalone in the audit row drilldown." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.toolAccessStatusKeys", { defaultValue: "Tool-access status keys (StatusBadge)" })}>
          <div className="flex flex-wrap items-center gap-2">
            {[
              "allowed", "denied", "block", "require-approval", "redacted", "rate-limit",
              "deferred", "hidden", "quarantined", "healthy", "degraded", "runtime-error", "unchecked",
            ].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("designGuide.policyDecisionsRoute", { defaultValue: "Policy decisions, connection/runtime health, and catalog quarantine all route through the canonical " })}<code>StatusBadge</code>{t("designGuide.keysDefinedIn", { defaultValue: " keys defined in " })}<code>lib/status-colors</code>{t("designGuide.period", { defaultValue: "." })}
          </p>
        </SubSection>

        <SubSection title={t("designGuide.emptyStateCanonical", { defaultValue: "EmptyState (canonical, with description + action)" })}>
          <EmptyState
            icon={Inbox}
            message={t("designGuide.noConnectionsYet", { defaultValue: "No connections yet" })}
            description={t("designGuide.addConnectionToApp", { defaultValue: "Add a connection to an application to configure credentials and discover its tools." })}
            action={t("designGuide.newConnection", { defaultValue: "New connection" })}
            onAction={() => {}}
          />
        </SubSection>
      </Section>

      <Section title={t("designGuide.githubSkillSources", { defaultValue: "GitHub skill sources" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.githubSkillSourcesParagraph", { defaultValue: "The shared FileTree explorer layout puts disclosure controls beside selection, with compact folder chains, equal-height rows, inline skill descriptions, and trailing status badges. Folders select descendant packages; package checkboxes select only that package, independently of nested skills. Included files use aligned rows without individual checkboxes (`getCheckboxState` returns null); package rows use `renderNodeExtra` for file counts and inspection. Use arrow keys to navigate and Space to select." })}</p>
        <SkillSourceTreeShowcase />
        <SkillBinaryFile file={{ skillId: "example", path: "assets/example.bin", kind: "asset", content: "AAECAw==", encoding: "base64", language: null, markdown: false, editable: false }} />
      </Section>

      <Section title={t("designGuide.sourceRepositories", { defaultValue: "Source Repositories" })}>
        <SubSection title={t("designGuide.emptyAndDisconnected", { defaultValue: "Empty and disconnected" })}>
          <RepositoryEditor selected={[]} onChange={() => {}} state="disconnected" onConnect={() => {}} onRetry={() => {}} />
        </SubSection>
        <SubSection title={t("designGuide.selectedAndSearchable", { defaultValue: "Selected and searchable" })}>
          <RepositoryEditor selected={[{ id: "1", fullName: "paperclipai/paperclip", url: "https://github.com/paperclipai/paperclip", connections: ["Your GitHub"] }]}
            available={[{ id: "2", fullName: "paperclipai/docs", url: "https://github.com/paperclipai/docs", connections: ["Company GitHub"] }]}
            onChange={() => {}} onConnect={() => {}} onRetry={() => {}} />
        </SubSection>
        <p className="text-sm text-muted-foreground">{t("designGuide.loadingErrorsEmptySearch", { defaultValue: "Loading, errors, empty search, mobile, and short viewports are covered in the Project repos Storybook stories." })}</p>
      </Section>

      <Section title={t("designGuide.environmentVariablesEditor", { defaultValue: "Environment Variables Editor" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.envVarEditorParagraph1", { defaultValue: "Reusable env-var editor (agents, projects, environments, routines). One shared grid, an in-field Text/Secret source switch, a fuzzy secret picker with a pinned “Create secret” item, automatic sensitive-value detection, and inline secret-health warnings. See the Storybook " })}<span className="font-mono">Product/Environment Variables Editor</span>{t("designGuide.envVarEditorParagraph2", { defaultValue: " stories for all 10 states." })}
        </p>
        <EnvironmentVariablesEditorShowcase />
      </Section>

      <Section title={t("designGuide.tasksCreatedFromTask", { defaultValue: "Tasks created from a task" })}>
        <SubSection title={t("designGuide.subtasksIndependent", { defaultValue: "Subtasks and created work are independent" })}>
          <div className="max-w-xl">
            <TaskDetailTasksPanel
              subtasks={[DESIGN_GUIDE_TASK]}
              createdTasks={[
                { ...DESIGN_GUIDE_TASK, projectId: "design-board", project: { id: "design-board", name: t("designGuide.webApp", { defaultValue: "Web app" }) } as Issue["project"] },
                { ...DESIGN_GUIDE_TASK, id: "design-followup", identifier: "PAP-428", title: t("designGuide.writeReleaseNotes", { defaultValue: "Write release notes" }), status: "todo", projectId: null },
              ]}
              projects={[]}
            />
          </div>
        </SubSection>
        <SubSection title={t("designGuide.emptyLoadingFailed", { defaultValue: "Empty, loading and failed" })}>
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} />
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} isLoading />
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} hasError onRetry={() => {}} />
        </SubSection>
      </Section>

      <Section title={t("designGuide.dispositionRecoveryNotice", { defaultValue: "Disposition recovery notice" })}>
        <SubSection title={t("designGuide.needsAttentionInspectable", { defaultValue: "Needs attention, with inspectable details" })}>
          <DispositionRecoveryNotice snapshot={{ kind: "disposition_repair_escalated", actionId: "design-recovery", attemptCount: 2, maxAttempts: 2, reason: "unchanged_source_state_exhausted", assigneeAgentId: null }} defaultExpanded />
        </SubSection>
        <p className="text-sm text-muted-foreground">{t("designGuide.recoveryNoticeStories", { defaultValue: "Storybook’s Recovery notice stories show the actionable, pending, acknowledged, unavailable, failed, and mobile states using this production component." })}</p>
      </Section>

      <Section title={t("designGuide.pendingTaskInputAboveComposer", { defaultValue: "Pending task input above composer" })}>
        <p className="mb-3 text-sm text-muted-foreground">{t("designGuide.pendingTaskInputParagraph", { defaultValue: "A decision card sits above the ordinary message composer. Dismiss the card to keep a reopen control, or resolve it to clear the pending state." })}</p>
        <TaskPendingInputExample />
      </Section>

      <Section title={t("designGuide.executionRecovery", { defaultValue: "Execution recovery" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.executionRecoveryParagraph1", { defaultValue: "Recovery runs in the background. Task lists keep their ordinary status without execution badges. Active transcript headers keep saying Working during automatic recovery. Recovery decisions and attempts belong in the run log; there is no execution status card or reconciliation form." })}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.executionRecoveryParagraph2", { defaultValue: "When retained-file recovery needs another authorized request, the source task and run inspector offer Recover saved files. This queues the existing file-preservation worker. Work remains held until the server verifies the saved files; a queued acknowledgement does not mean that recovery finished." })}
        </p>
      </Section>

      <Section title={t("designGuide.cloudSignInUnavailable", { defaultValue: "Cloud sign-in unavailable" })}>
        <CloudSignIn cloud={{ managed: true, managedBy: "paperclip-cloud", cloudBaseUrl: null, stackSlug: null }} returnTo="/" />
      </Section>

      <Section title={t("designGuide.savedProviderApiKeys", { defaultValue: "Saved provider API keys" })}>
        <SavedProviderKeySelect options={[{ id: "example", label: t("designGuide.claudeApiKeyYourKey", { defaultValue: "Claude API key (Your key)" }), binding: { type: "user_secret_ref", key: "ANTHROPIC_API_KEY", version: "latest" } }]} value="example" onChange={() => {}} loading={false} error={false} />
        <SavedProviderKeySelect options={[]} value="" onChange={() => {}} loading error={false} />
        <SavedProviderKeySelect options={[]} value="" onChange={() => {}} loading={false} error />
      </Section>

      <Section title={t("designGuide.voiceConversations", { defaultValue: "Voice conversations" })}>
        <div className="flex flex-col gap-6">
          <VoiceControls state="working" agentName="Company Phone Agent" onStart={() => {}} onMute={() => {}} onEnd={() => {}} onResumeAudio={() => {}} />
          <VoiceControls state="failed" agentName="Company Phone Agent" error={t("designGuide.microphoneAccessDenied", { defaultValue: "Microphone access was denied. Allow access in your browser, then try again." })} onStart={() => {}} onMute={() => {}} onEnd={() => {}} onResumeAudio={() => {}} />
          <VoiceTranscript agentName="Company Phone Agent" entries={[
            { id: "ack", source: "agent", text: t("designGuide.imCheckingThatNow", { defaultValue: "I’m checking that now." }), final: true },
            { id: "followup", source: "user", text: t("designGuide.includeRevisedDeliveryAddress", { defaultValue: "Include the revised delivery address too." }), final: true },
          ]} />
        </div>
      </Section>

      <Section title={t("designGuide.spekoProviderSetup", { defaultValue: "Speko provider setup" })}>
        <SpekoPhoneCallbackForm onSave={() => {}} />
        <SpekoCallHistoryView onRetry={() => {}} />
        <div className="divide-y divide-border border-y border-border">
          <SpekoCallActivityItem presentation="activity" entry={{session: {id: "demo-call", companyId: "demo", endpointId: "demo", issueId: "demo-task", assignedAgentId: "demo-agent", state: "ended", mode: "browser", generation: 1, callerAuthority: "member", replyCursor: 0, createdAt: "2026-10-07T17:00:00Z", expiresAt: "2026-10-07T17:10:00Z", endedAt: "2026-10-07T17:02:00Z", errorCode: null}, report: {status: "pending", costMicroUsd: null, durationSeconds: null, updatedAt: null, transcript: []}}} />
          <SpekoUnapprovedCallActivityItem presentation="activity" call={{id: "demo-missed", state: "expired", createdAt: "2026-10-07T17:00:00Z", updatedAt: "2026-10-07T17:02:00Z"}} />
        </div>
        <SpekoPhoneLineForm onRefresh={() => {}} onSave={() => {}} />
        <SpekoIncomingCallCard call={{id: "demo", state: "awaiting_approval", approvalCode: "123456", createdAt: "2026-10-07T17:00:00Z", expiresAt: "2026-10-07T17:02:00Z", sessionId: null}} onDecide={() => {}} />
        <SpekoProviderSetup agentName="Company Phone Agent" callbackUrl="https://paperclip.example/api/voice-webhooks/example/tools" credentials={{}} onChange={() => {}} onConnect={() => {}} />
      </Section>

      <Section title={t("designGuide.externalAgentInvitation", { defaultValue: "External agent invitation" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.externalAgentInvitationParagraph", { defaultValue: "Match the harness picker with provider cards. Connection checks reflect confirmed server evidence. AnimatedDialogContent resizes to its content using motion tokens and respects reduced motion." })}</p>
        <ExternalAgentPresetPicker onSelect={() => {}} />
        <DotConnectionChecks state={{ phase: "testing" }} />
        <ExternalAgentPresetPicker museEnabled onSelect={() => {}} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: false, ready: false }} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: true, ready: false, problem: "agent_unavailable" }} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: true, ready: true }} />
        <MuseConnectionDetails connection={{ enabled: false, publicOrigin: null, agentStatus: "idle", agentLifecycleState: "ready", canConfigureConnection: true, binding: null, usage: null, cost: null }} onTest={() => {}} onRepair={() => {}} onPause={() => {}} onDisconnect={() => {}} onRefresh={() => {}} onAttest={() => {}} />
        <Dialog><DialogTrigger asChild><Button variant="outline">{t("designGuide.previewInvitationModal", { defaultValue: "Preview invitation modal" })}</Button></DialogTrigger>
          <AnimatedDialogContent><div className="space-y-4 p-6"><DialogTitle>{t("designGuide.inviteAnExternalAgent", { defaultValue: "Invite an external agent" })}</DialogTitle><DialogDescription>{t("designGuide.chooseAnAgentYouAlreadyUse", { defaultValue: "Choose an agent you already use." })}</DialogDescription><ExternalAgentPresetPicker onSelect={() => {}} /></div></AnimatedDialogContent>
        </Dialog>
      </Section>

      <Section title={t("designGuide.browserSetupPrompt", { defaultValue: "Browser setup prompt" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.browserSetupPromptParagraph1", { defaultValue: "Use AgentSetupPrompt for prompts handed to an external agent: connections, webhook setup, onboarding, and task handoffs. One click copies the complete prompt, opens its preview, and confirms success inline; clipboard failures offer selectable text." })}</p>
        <SetupPrompt prompt={t("designGuide.designGuideExamplePrompt", { defaultValue: "Design guide example. This is a preview, not a real provider setup request." })} />
        <p className="text-sm text-muted-foreground">{t("designGuide.browserSetupPromptParagraph2", { defaultValue: "For a named recipient, pass the optional agent name and logo. The same copy feedback, preview, and manual clipboard recovery apply." })}</p>
        <SetupPrompt prompt={t("designGuide.designGuideExampleForDot", { defaultValue: "Design guide example for Dot. No live pairing code." })} label={t("designGuide.copySetupPrompt", { defaultValue: "Copy setup prompt" })} title={t("designGuide.connectYourDot", { defaultValue: "Connect your Dot" })} agent={{ name: "Dot", src: "/brands/adapters/openai-dot.svg" }} />
      </Section>

      <Section title={t("designGuide.connectionIntent", { defaultValue: "Connection Intent" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.connectionIntentParagraph", { defaultValue: "The task card is the dialog host for the shared connection setup flow. Provider forms, validation, OAuth, access selection, and completion come from the same feature module as the full-page Apps setup; this card owns only audience, dialog, and task refresh behavior. Pending connections stay in the timeline beside a usable composer. The independently addressable Connections/In-task connections stories cover access, OAuth recovery, narrow layouts, completion, and historical outcomes. AgentMail uses an inline API-key field with fixed access defaults; its field and direct key-page link are shared with Apps setup." })}
        </p>
        <div className="grid gap-4 xl:grid-cols-3">
          <IssueThreadInteractionCard
            interaction={pendingConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
          <IssueThreadInteractionCard
            interaction={retryConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
          <IssueThreadInteractionCard
            interaction={connectedConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
        </div>
      </Section>

      <Section title={t("designGuide.agentMailApiKey", { defaultValue: "AgentMail API key" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.agentMailSetupParagraph", { defaultValue: "AgentMail setup has two steps: pick an agent, then pick an email address. Ask for the API key alongside the agent only when needed. Keep address errors beside the field and additional settings under Advanced options." })}</p>
        <p className="text-sm text-muted-foreground">{t("designGuide.previewOnlyParagraph", { defaultValue: "Preview only. This field does not save or submit a credential." })}</p>
        <div className="max-w-md">
          <AgentMailApiKeyField value={agentmailDemoKey} onChange={setAgentmailDemoKey} />
        </div>
      </Section>

      <Section title={t("designGuide.resizablePanels", { defaultValue: "Resizable Panels" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.resizablePanelsParagraph1", { defaultValue: "Design-system wrapper over " })}<span className="font-mono">react-resizable-panels</span>{" "}
          {t("designGuide.resizablePanelsParagraph2", { defaultValue: "(Skill Studio D2). Drag a handle to resize; panels accept percentage or pixel (" })}<span className="font-mono">minSize="240px"</span>{t("designGuide.resizablePanelsParagraph3", { defaultValue: ") constraints and the middle panel is collapsible. Use anywhere a split view is needed." })}
        </p>
        <div className="h-48 max-w-2xl overflow-hidden rounded-md border border-border">
          <ResizablePanelGroup>
            <ResizablePanel id="a" minSize="120px" className="bg-muted/30">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                {t("designGuide.panelA", { defaultValue: "Panel A" })}
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel id="b" minSize="120px" collapsible collapsedSize="40px" className="bg-muted/10">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                {t("designGuide.panelBCollapsible", { defaultValue: "Panel B (collapsible)" })}
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel id="c" minSize="120px" className="bg-muted/30">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                {t("designGuide.panelC", { defaultValue: "Panel C" })}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  INLINE BANNER + BUILT-IN AGENTS                              */}
      {/* ============================================================ */}
      <Section title={t("designGuide.webhookUrlWarnings", { defaultValue: "Webhook URL warnings" })}>
        <div className="space-y-3">
          {["http://localhost:3100", "https://paperclip.internal", "https://paperclip.example-tailnet.ts.net", "http://paperclip.example.com", "not-a-url"].map((url) => <WebhookUrlWarning key={url} url={url} />)}
        </div>
      </Section>

      <Section title={t("designGuide.inlineBanner", { defaultValue: "Inline Banner" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.inlineBannerParagraph1", { defaultValue: "Token-backed full-width notice (" })}<span className="font-mono">brandBanner</span>{t("designGuide.inlineBannerParagraph2", { defaultValue: " tones). Use " })}<span className="font-mono">info</span>{t("designGuide.inlineBannerParagraph3", { defaultValue: " for provenance/context and " })}<span className="font-mono">warning</span>{t("designGuide.inlineBannerParagraph4", { defaultValue: " for paused/attention. Supports an optional bold title and a trailing actions slot. Replaces hand-rolled " })}<span className="font-mono">bg-yellow-*</span>{t("designGuide.inlineBannerParagraph5", { defaultValue: "/" })}<span className="font-mono">bg-blue-*</span>{t("designGuide.inlineBannerParagraph6", { defaultValue: " banners." })}
        </p>
        <div className="space-y-3">
          <InlineBanner
            tone="info"
            title={t("designGuide.builtInAgent", { defaultValue: "Built-in agent" })}
            actions={<Button variant="outline" size="sm">{t("designGuide.resetToDefaults", { defaultValue: "Reset to defaults" })}</Button>}
          >
            {t("designGuide.shipsWithPaperclip", { defaultValue: "Ships with Paperclip and powers " })}<strong>{t("designGuide.briefs", { defaultValue: "Briefs" })}</strong>{t("designGuide.itCanBePausedButNotDeleted", { defaultValue: ". It can be paused but not deleted." })}
          </InlineBanner>
          <InlineBanner
            tone="warning"
            title={t("designGuide.briefsIsPaused", { defaultValue: "Briefs is paused." })}
            actions={
              <>
                <Button variant="ghost" size="sm">{t("designGuide.viewAgent", { defaultValue: "View agent" })}</Button>
                <Button size="sm">{t("designGuide.resumeAgent", { defaultValue: "Resume agent" })}</Button>
              </>
            }
          >
            {t("designGuide.builtInAgentPaused2DaysAgo", { defaultValue: "Its built-in agent was paused 2 days ago, so new briefs aren't being generated." })}
          </InlineBanner>
          <InlineBanner
            tone="danger"
            title={t("designGuide.summaryGenerationFailed", { defaultValue: "Summary generation failed." })}
            actions={<Button size="sm">{t("designGuide.retry", { defaultValue: "Retry" })}</Button>}
          >
            {t("designGuide.linkedIssueReachedTerminalState", { defaultValue: "The linked issue reached a terminal state before a summary was written." })}
          </InlineBanner>
          <InlineBanner tone="info" compact>
            {t("designGuide.compactVariantForEmbedding", { defaultValue: "Compact variant for embedding inside dialogs and modals." })}
          </InlineBanner>
          <RecoveredRetryDisclosure count={1} expanded={false} onToggle={() => {}} />
          <RecoveredAttemptNotice winnerRunId="8f4a21c9-0000-0000-0000-000000000000" agentRouteId="codie" />
        </div>
      </Section>

      <Section title={t("designGuide.textAttachmentTabs", { defaultValue: "Text attachment tabs" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.textAttachmentTabsParagraph", { defaultValue: "Uploaded text opens in a named task tab. Markdown offers Rendered and Raw icon controls; every text file has a download action." })}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <TextAttachmentPreview title="README.md" text={t("designGuide.projectNotesMarkdown", { defaultValue: "# Project notes\n\nReview the **original** file." })} markdown downloadUrl="data:text/markdown,%23%20Project%20notes" />
          <TextAttachmentPreview title="notes.txt" text={t("designGuide.plainTextStaysLiteral", { defaultValue: "Plain text stays literal: <example>" })} markdown={false} downloadUrl="data:text/plain,Plain%20text" />
        </div>
      </Section>

      <Section title={t("designGuide.connectionRecovery", { defaultValue: "Connection recovery" })}>
        <SubSection title={t("designGuide.waitingForServer", { defaultValue: "Waiting for server" })}>
          <CloudAccessError temporary retrying={false} onRetry={() => undefined} />
        </SubSection>
        <SubSection title={t("designGuide.checkingConnection", { defaultValue: "Checking connection" })}>
          <CloudAccessError temporary retrying onRetry={() => undefined} />
        </SubSection>
        <SubSection title={t("designGuide.accessCheckFailed", { defaultValue: "Access check failed" })}>
          <CloudAccessError temporary={false} retrying={false} onRetry={() => undefined} />
        </SubSection>
      </Section>

      <Section title={t("designGuide.browserSessionFooter", { defaultValue: "Browser session footer" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.browserSessionFooterParagraph", { defaultValue: "Fit to pane follows the visible panel. Fixed viewport presets and session actions live in the footer menu. Costs stay in task reporting. The idle countdown appears only in the final five minutes. Full panel, activity, and settings states are in Storybook under Browser Use." })}</p>
        {(["running", "idle", "closing-soon", "closed"] as const).map((state) => (
          <SubSection key={state} title={state === "closing-soon" ? t("designGuide.closingSoon", { defaultValue: "Closing soon" }) : state}>
            <TaskBrowserFooter
              browser={{
                id: "design-browser", sessionId: "design-session", issueId: "design-task",
                status: state === "closing-soon" ? "idle" : state,
                runStatus: "completed", progress: null, error: null, costCents: 15,
                idleDeadline: new Date(state === "closing-soon" ? 282000 : 600000).toISOString(),
                expiresAt: null, createdAt: new Date(0).toISOString(),
              } satisfies TaskBrowser}
              now={0}
              onControl={() => {}}
              onReconnect={() => {}}
              onResize={() => {}}
            />
          </SubSection>
        ))}
      </Section>

      <Section title={t("designGuide.browserActivityInTaskFeed", { defaultValue: "Browser activity in the task feed" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.browserActivityParagraph", { defaultValue: "Each browser appears once at its opening time among the task messages. Its status updates in place; the action opens its side-panel tab." })}</p>
        {(["starting", "running", "idle", "closed", "failed"] as const).map((status) => (
          <SubSection key={status} title={status}>
            <TaskBrowserActivity browser={{
              id: `design-${status}`, sessionId: `design-${status}`, issueId: "design-task", status,
              runStatus: "completed", progress: null, error: null, costCents: 0,
              idleDeadline: null, expiresAt: null, createdAt: new Date(0).toISOString(),
            }} onOpen={() => {}} />
          </SubSection>
        ))}
      </Section>

      <Section title={t("designGuide.mediaArtifacts", { defaultValue: "Media artifacts" })}>
        <p className="text-sm text-muted-foreground">{t("designGuide.mediaArtifactsParagraph", { defaultValue: "Images and videos use gallery tiles. The whole tile opens the task gallery; files and links keep compact, fully clickable rows. Task/Artifact Gallery in Storybook covers playable videos, mixed files, narrow panels, and unavailable previews." })}</p>
        <div className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
          <MediaArtifactCard id="design-image" title={t("designGuide.launchArtwork", { defaultValue: "Launch artwork" })} contentPath="/announcement-preview.svg" contentType="image/svg+xml" originalFilename="launch.svg" detail={t("designGuide.image", { defaultValue: "Image" })} />
          <MediaArtifactCard id="design-video" title={t("designGuide.videoPreviewUnavailable", { defaultValue: "Video preview unavailable" })} contentPath="" contentType="video/mp4" originalFilename="preview.mp4" detail={t("designGuide.video", { defaultValue: "Video" })} />
        </div>
      </Section>

      <Section title={t("designGuide.aiConnections", { defaultValue: "AI Connections" })}>
        <AiConnectionDesignExamples />
      </Section>

      <Section title={t("designGuide.unifiedLabelsAsanaSwatchPicker", { defaultValue: "Unified Labels & Asana Swatch Picker" })}>
        <UnifiedLabelsDesignShowcase />
      </Section>

      <Section title={t("designGuide.builtInAgentLifecycleChips", { defaultValue: "Built-in Agent Lifecycle Chips" })}>
        <p className="text-sm text-muted-foreground">
          {t("designGuide.lifecycleChipParagraph1", { defaultValue: "A derived lifecycle chip (amber) for attention states. The lifecycle chip is separate from the agent status vocabulary and only shows for " })}<span className="font-mono">needs_setup</span>{t("designGuide.lifecycleChipSlash", { defaultValue: " / " })}<span className="font-mono">pending_approval</span>{t("designGuide.lifecycleChipParagraph2", { defaultValue: "." })}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <BuiltInLifecycleChip status="needs_setup" />
          <BuiltInLifecycleChip status="pending_approval" />
          <BuiltInLifecycleChip status="needs_setup" compact />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-mono">&lt;BuiltInAgentGate agentKey&gt;</span>{t("designGuide.composesPageSkeleton", { defaultValue: " composes " })}<span className="font-mono">PageSkeleton</span>{t("designGuide.plusSign", { defaultValue: " + " })}<span className="font-mono">EmptyState</span>{t("designGuide.plusSign", { defaultValue: " + " })}<span className="font-mono">InlineBanner</span>{t("designGuide.toRenderLoadingSetupStates", { defaultValue: " to render the loading / setup / pending-approval / paused / ready states of a feature that depends on a built-in agent." })}
        </p>
      </Section>
    </div>
  );
}

function SkillSourceTreeShowcase() {
  const candidates = [
    { path: ".agents/review/SKILL.md", name: t("designGuide.review", { defaultValue: "Review" }), description: t("designGuide.reviewChangesBeforeRelease", { defaultValue: "Review changes before release." }), error: null, inspection: { requirements: null, references: [], warnings: [], files: [
      { path: "SKILL.md", kind: "skill", sizeBytes: 120, encoding: "utf8" as const, executable: false },
      { path: "scripts/check.sh", kind: "script", sizeBytes: 45, encoding: "utf8" as const, executable: true },
    ] } },
    { path: ".agents/review/nested/SKILL.md", name: t("designGuide.nestedSkill", { defaultValue: "Nested skill" }), description: t("designGuide.independentlySelectedPackage", { defaultValue: "An independently selected package." }), error: null, note: t("designGuide.newSkill", { defaultValue: "New skill" }) },
    { path: "broken/SKILL.md", name: t("designGuide.needsAttention", { defaultValue: "Needs attention" }), description: null, error: t("designGuide.missingRequiredDescription", { defaultValue: "Missing required description." }) },
  ];
  const [selected, setSelected] = useState(new Set(candidates.map(skill => skill.path)));
  const [excluded, setExcluded] = useState<string[]>([]);
  return <SkillSourceTree candidates={candidates} selected={selected} excludedFolders={excluded} onChange={(paths, folders) => { setSelected(paths); setExcluded(folders); }} />;
}

function UnifiedLabelsDesignShowcase() {
  const [swatch, setSwatch] = useState<AsanaLabelSwatchId>("emerald");
  const sampleCatalog: IssueLabel[] = [
    { id: "dg-bug", companyId: "dg", name: t("designGuide.bug", { defaultValue: "Bug" }), labelKey: "bug", labelValue: null, color: "coral", createdAt: new Date(0), updatedAt: new Date(0) },
    { id: "dg-review", companyId: "dg", name: t("designGuide.needsReview", { defaultValue: "Needs Review" }), labelKey: "needs-review", labelValue: null, color: "amber", createdAt: new Date(0), updatedAt: new Date(0) },
    { id: "dg-stage", companyId: "dg", name: "stage=verified", labelKey: "stage", labelValue: "verified", color: swatch, createdAt: new Date(0), updatedAt: new Date(0) },
  ];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t("designGuide.tagsStoredAsEmptyString", { defaultValue: "Tags are stored as empty-string values in " })}<span className="font-mono">issues.kv_labels</span>{t("designGuide.alongsideStructuredKeyValues", { defaultValue: " alongside structured key-values. Both tags and individual " })}<span className="font-mono">key=value</span>{t("designGuide.canCarryAsanaSwatch", { defaultValue: " options can carry an Asana-style 16-swatch color." })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <UnifiedLabelPill labelKey="bug" value="" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="needs-review" value="" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="smoke-tested" value="" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="stage" value="verified" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="worker" value="codex-2" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="paperclip.source" value="sentry" catalog={sampleCatalog} />
        <UnifiedLabelPill labelKey="stage" value="verified" catalog={sampleCatalog} size="compact" />
      </div>
      <div className="max-w-xs rounded-md border border-border bg-popover p-3">
        <AsanaLabelSwatchPicker value={swatch} onChange={setSwatch} targetLabel="stage=verified" scopeHint={t("designGuide.optionColor", { defaultValue: "Option color" })} />
      </div>
    </div>
  );
}
