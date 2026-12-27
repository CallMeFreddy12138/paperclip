import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, HelpCircle } from "lucide-react";
import { isValidRoutineDateString, syncRoutineVariablesWithTemplate, type RoutineVariable } from "@paperclipai/shared";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/i18n";

const variableTypes: RoutineVariable["type"][] = ["text", "textarea", "number", "boolean", "select", "date"];

const variableTypeLabels: Record<RoutineVariable["type"], string> = {
  text: t("routineVars.typeText", { defaultValue: "text" }),
  textarea: t("routineVars.typeTextarea", { defaultValue: "textarea" }),
  number: t("routineVars.typeNumber", { defaultValue: "number" }),
  boolean: t("routineVars.typeBoolean", { defaultValue: "boolean" }),
  select: t("routineVars.typeSelect", { defaultValue: "select" }),
  date: t("routineVars.typeDate", { defaultValue: "date" }),
};

function serializeVariables(value: RoutineVariable[]) {
  return JSON.stringify(value);
}

function parseSelectOptions(value: string) {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function updateVariableList(
  variables: RoutineVariable[],
  name: string,
  mutate: (variable: RoutineVariable) => RoutineVariable,
) {
  return variables.map((variable) => (variable.name === name ? mutate(variable) : variable));
}

function defaultValueForType(type: RoutineVariable["type"], current: RoutineVariable["defaultValue"]) {
  if (type === "boolean") return null;
  if (type === "date") {
    return typeof current === "string" && isValidRoutineDateString(current) ? current : null;
  }
  return current;
}

export function RoutineVariablesEditor({
  title,
  description,
  value,
  onChange,
  variant = "default",
}: {
  title: string;
  description: string;
  value: RoutineVariable[];
  onChange: (value: RoutineVariable[]) => void;
  /** `compact` puts each variable on one row under shared column labels. */
  variant?: "default" | "compact";
}) {
  const [open, setOpen] = useState(true);
  const syncedVariables = useMemo(
    () => syncRoutineVariablesWithTemplate([title, description], value),
    [description, title, value],
  );
  const syncedSignature = serializeVariables(syncedVariables);
  const currentSignature = serializeVariables(value);

  useEffect(() => {
    if (syncedSignature !== currentSignature) {
      onChange(syncedVariables);
    }
  }, [currentSignature, onChange, syncedSignature, syncedVariables]);

  if (syncedVariables.length === 0) {
    return null;
  }

  if (variant === "compact") {
    return (
      <CompactVariableRows
        variables={syncedVariables}
        onPatch={(name, mutate) => onChange(updateVariableList(syncedVariables, name, mutate))}
      />
    );
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="overflow-hidden rounded-lg border border-border/70">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-3 py-2 text-left">
        <div>
          <p className="text-sm font-medium">{t("routineVars.variables", { defaultValue: "Variables" })}</p>
          <p className="text-xs text-muted-foreground">
            {t("routineVars.detectedFrom", { defaultValue: "Detected from `{{name}}` placeholders in the title and instructions." })}
          </p>
        </div>
        {open ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
      </CollapsibleTrigger>
      <CollapsibleContent className="divide-y divide-border/70 border-t border-border/70">
        {syncedVariables.map((variable) => (
          <div key={variable.name} className="p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                {`{{${variable.name}}}`}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {t("routineVars.promptUser", { defaultValue: "Prompt the user for this value before each manual run." })}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs">{t("routineVars.label", { defaultValue: "Label" })}</Label>
                <Input
                  value={variable.label ?? ""}
                  onChange={(event) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                    ...current,
                    label: event.target.value || null,
                  })))}
                  placeholder={variable.name.replaceAll("_", " ")}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">{t("routineVars.type", { defaultValue: "Type" })}</Label>
                <Select
                  value={variable.type}
                  onValueChange={(type) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                    ...current,
                    type: type as RoutineVariable["type"],
                    defaultValue: defaultValueForType(type as RoutineVariable["type"], current.defaultValue),
                    options: type === "select" ? current.options : [],
                  })))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {variableTypes.map((type) => (
                      <SelectItem key={type} value={type}>{variableTypeLabels[type]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <Label className="text-xs">{t("routineVars.defaultValue", { defaultValue: "Default value" })}</Label>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={variable.required}
                      onChange={(event) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                        ...current,
                        required: event.target.checked,
                      })))}
                    />
                    {t("routineVars.required", { defaultValue: "Required" })}
                  </label>
                </div>

                {variable.type === "textarea" ? (
                  <Textarea
                    rows={3}
                    value={variable.defaultValue == null ? "" : String(variable.defaultValue)}
                    onChange={(event) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                      ...current,
                      defaultValue: event.target.value || null,
                    })))}
                  />
                ) : variable.type === "boolean" ? (
                  <Select
                    value={variable.defaultValue === true ? "true" : variable.defaultValue === false ? "false" : "__unset__"}
                    onValueChange={(next) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                      ...current,
                      defaultValue: next === "__unset__" ? null : next === "true",
                    })))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__unset__">{t("routineVars.noDefault", { defaultValue: "No default" })}</SelectItem>
                      <SelectItem value="true">{t("routineVars.true", { defaultValue: "True" })}</SelectItem>
                      <SelectItem value="false">{t("routineVars.false", { defaultValue: "False" })}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : variable.type === "select" ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("routineVars.options", { defaultValue: "Options" })}</Label>
                      <Input
                        value={variable.options.join(", ")}
                        onChange={(event) => {
                          const options = parseSelectOptions(event.target.value);
                          onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                            ...current,
                            options,
                            defaultValue:
                              typeof current.defaultValue === "string" && options.includes(current.defaultValue)
                                ? current.defaultValue
                                : null,
                          })));
                        }}
                        placeholder="high, medium, low"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">{t("routineVars.defaultOption", { defaultValue: "Default option" })}</Label>
                      <Select
                        value={typeof variable.defaultValue === "string" ? variable.defaultValue : "__unset__"}
                        onValueChange={(next) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                          ...current,
                          defaultValue: next === "__unset__" ? null : next,
                        })))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("routineVars.noDefault", { defaultValue: "No default" })} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__unset__">{t("routineVars.noDefault", { defaultValue: "No default" })}</SelectItem>
                          {variable.options.map((option) => (
                            <SelectItem key={option} value={option}>{option}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ) : variable.type === "date" ? (
                  <Input
                    type="date"
                    value={typeof variable.defaultValue === "string" ? variable.defaultValue : ""}
                    onChange={(event) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                      ...current,
                      defaultValue: event.target.value || null,
                    })))}
                  />
                ) : (
                  <Input
                    type={variable.type === "number" ? "number" : "text"}
                    value={variable.defaultValue == null ? "" : String(variable.defaultValue)}
                    onChange={(event) => onChange(updateVariableList(syncedVariables, variable.name, (current) => ({
                      ...current,
                      defaultValue: event.target.value || null,
                    })))}
                    placeholder={variable.type === "number" ? "42" : t("routineVars.defaultValue", { defaultValue: "Default value" })}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

const compactColumns = {
  name: "w-full shrink-0 sm:w-48",
  type: "w-28 shrink-0",
  defaultValue: "min-w-0 flex-1 basis-32",
  required: "flex w-16 shrink-0 justify-center",
};

/** One row per variable: name, type, default and required, with the column labels shown once.
 * A saved label is kept as-is; this layout does not edit it. */
function CompactVariableRows({
  variables,
  onPatch,
}: {
  variables: RoutineVariable[];
  onPatch: (name: string, mutate: (variable: RoutineVariable) => RoutineVariable) => void;
}) {
  return (
    <div className="flex flex-col gap-2" role="group" aria-label={t("routineVars.variables", { defaultValue: "Variables" })}>
      <Label>{t("routineVars.variables", { defaultValue: "Variables" })}</Label>
      <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex" aria-hidden="true">
        <span className={compactColumns.name}>{t("routineVars.name", { defaultValue: "Name" })}</span>
        <span className={compactColumns.type}>{t("routineVars.type", { defaultValue: "Type" })}</span>
        <span className={compactColumns.defaultValue}>{t("routineVars.default", { defaultValue: "Default" })}</span>
        <span className={compactColumns.required}>{t("routineVars.required", { defaultValue: "Required" })}</span>
      </div>
      {variables.map((variable) => {
        const patch = (change: Partial<RoutineVariable>) => onPatch(variable.name, (current) => ({ ...current, ...change }));
        return (
          <div key={variable.name} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <code className={`${compactColumns.name} truncate font-mono text-xs`} title={`{{${variable.name}}}`}>
                {`{{${variable.name}}}`}
              </code>
              <Select
                value={variable.type}
                onValueChange={(type) => onPatch(variable.name, (current) => ({
                  ...current,
                  type: type as RoutineVariable["type"],
                  defaultValue: defaultValueForType(type as RoutineVariable["type"], current.defaultValue),
                  options: type === "select" ? current.options : [],
                }))}
              >
                <SelectTrigger className={compactColumns.type} aria-label={t("routineVars.typeOfAria", { name: variable.name, defaultValue: "Type of {{name}}" })}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {variableTypes.map((type) => (
                    <SelectItem key={type} value={type}>{variableTypeLabels[type]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className={compactColumns.defaultValue}>
                {variable.type === "boolean" ? (
                  <Select
                    value={variable.defaultValue === true ? "true" : variable.defaultValue === false ? "false" : "__unset__"}
                    onValueChange={(next) => patch({ defaultValue: next === "__unset__" ? null : next === "true" })}
                  >
                    <SelectTrigger className="w-full" aria-label={t("routineVars.defaultForAria", { name: variable.name, defaultValue: "Default for {{name}}" })}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__unset__">{t("routineVars.noDefault", { defaultValue: "No default" })}</SelectItem>
                      <SelectItem value="true">{t("routineVars.true", { defaultValue: "True" })}</SelectItem>
                      <SelectItem value="false">{t("routineVars.false", { defaultValue: "False" })}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : variable.type === "select" ? (
                  <Select
                    value={typeof variable.defaultValue === "string" ? variable.defaultValue : "__unset__"}
                    onValueChange={(next) => patch({ defaultValue: next === "__unset__" ? null : next })}
                  >
                    <SelectTrigger className="w-full" aria-label={t("routineVars.defaultForAria", { name: variable.name, defaultValue: "Default for {{name}}" })}>
                      <SelectValue placeholder={t("routineVars.noDefault", { defaultValue: "No default" })} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__unset__">{t("routineVars.noDefault", { defaultValue: "No default" })}</SelectItem>
                      {variable.options.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : variable.type === "textarea" ? (
                  <Textarea
                    rows={1}
                    aria-label={t("routineVars.defaultForAria", { name: variable.name, defaultValue: "Default for {{name}}" })}
                    value={variable.defaultValue == null ? "" : String(variable.defaultValue)}
                    placeholder={t("routineVars.noDefault", { defaultValue: "No default" })}
                    onChange={(event) => patch({ defaultValue: event.target.value || null })}
                  />
                ) : (
                  <Input
                    type={variable.type === "number" ? "number" : variable.type === "date" ? "date" : "text"}
                    aria-label={t("routineVars.defaultForAria", { name: variable.name, defaultValue: "Default for {{name}}" })}
                    value={variable.defaultValue == null ? "" : String(variable.defaultValue)}
                    placeholder={t("routineVars.noDefault", { defaultValue: "No default" })}
                    onChange={(event) => patch({ defaultValue: event.target.value || null })}
                  />
                )}
              </div>
              <label className={`${compactColumns.required} items-center gap-2 text-xs text-muted-foreground`}>
                <input
                  type="checkbox"
                  checked={variable.required}
                  aria-label={t("routineVars.requiredAria", { name: variable.name, defaultValue: "{{name}} is required" })}
                  onChange={(event) => patch({ required: event.target.checked })}
                />
                <span className="sm:hidden">{t("routineVars.required", { defaultValue: "Required" })}</span>
              </label>
            </div>
            {variable.type === "select" ? (
              <div className="flex items-center gap-2">
              <span className={`${compactColumns.name} hidden sm:block`} aria-hidden="true" />
              <Input
                className="min-w-0 flex-1"
                aria-label={t("routineVars.optionsForAria", { name: variable.name, defaultValue: "Options for {{name}}" })}
                value={variable.options.join(", ")}
                placeholder={t("routineVars.optionsCommaPlaceholder", { defaultValue: "Options, separated by commas: high, medium, low" })}
                onChange={(event) => {
                  const options = parseSelectOptions(event.target.value);
                  onPatch(variable.name, (current) => ({
                    ...current,
                    options,
                    defaultValue:
                      typeof current.defaultValue === "string" && options.includes(current.defaultValue)
                        ? current.defaultValue
                        : null,
                  }));
                }}
              />
              <span className={`${compactColumns.required} hidden sm:block`} aria-hidden="true" />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

type BuiltinVariableDoc = {
  name: string;
  example: string;
  description: string;
};

const BUILTIN_VARIABLE_DOCS: BuiltinVariableDoc[] = [
  {
    name: "date",
    example: "2026-04-28",
    description: t("routineVars.builtinDateDesc", { defaultValue: "Current date in YYYY-MM-DD format (UTC) at the time the routine runs." }),
  },
  {
    name: "timestamp",
    example: "April 28, 2026 at 12:17 PM UTC",
    description: t("routineVars.builtinTimestampDesc", { defaultValue: "Human-readable date and time (UTC) at the time the routine runs." }),
  },
];

export function RoutineVariablesHint() {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-border/70 px-3 py-2 text-xs text-muted-foreground">
        <span>
          {t("routineVars.hintText", { defaultValue: "Use `{{variable_name}}` placeholders in the title or instructions to prompt for inputs when the routine runs." })}
        </span>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="shrink-0 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t("routineVars.showVariableHelp", { defaultValue: "Show variable help" })}
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </div>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("routineVars.routineVariables", { defaultValue: "Routine variables" })}</DialogTitle>
            <DialogDescription>
              {t("routineVars.helpDesc", { defaultValue: "How to prompt for inputs and which variables Paperclip fills in automatically." })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 text-sm">
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
                {t("routineVars.customVariables", { defaultValue: "Custom variables" })}
              </h3>
              <p className="text-muted-foreground">
                {t("routineVars.customBodyBefore", { defaultValue: "Type " })}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                  {"{{variable_name}}"}
                </code>
                {t("routineVars.customBodyAfter", { defaultValue: " anywhere in the title or instructions. Paperclip detects each placeholder, lists it under " })}
                <span className="font-medium text-foreground">{t("routineVars.variables", { defaultValue: "Variables" })}</span>
                {t("routineVars.customBodyEnd", { defaultValue: ", and prompts for a value before each run." })}
              </p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                <li>{t("routineVars.nameRule", { defaultValue: "Names must start with a letter and may use letters, numbers, and underscores." })}</li>
                <li>{t("routineVars.typeRule", { defaultValue: "Pick a type (text, textarea, number, boolean, select, date), default value, and whether it is required." })}</li>
                <li>{t("routineVars.dateRule", { defaultValue: "Variable names ending in capital Date, such as startDate, are created as date variables by default." })}</li>
                <li>{t("routineVars.reuseRule", { defaultValue: "The same name reused across the title and instructions is treated as one variable." })}</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-(--tracking-caps) text-muted-foreground">
                {t("routineVars.builtinVariables", { defaultValue: "Built-in variables" })}
              </h3>
              <p className="text-muted-foreground">
                {t("routineVars.builtinDesc", { defaultValue: "These are filled in automatically — no setup needed and they will not appear in the Variables list." })}
              </p>
              <div className="max-w-full overflow-x-auto rounded-lg border border-border/70">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/40 text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">{t("routineVars.placeholderCol", { defaultValue: "Placeholder" })}</th>
                      <th className="px-3 py-2 font-medium">{t("routineVars.exampleCol", { defaultValue: "Example" })}</th>
                      <th className="px-3 py-2 font-medium">{t("routineVars.descriptionCol", { defaultValue: "Description" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {BUILTIN_VARIABLE_DOCS.map((entry) => (
                      <tr key={entry.name} className="align-top">
                        <td className="px-3 py-2">
                          <Badge variant="outline" className="font-mono text-xs">{`{{${entry.name}}}`}</Badge>
                        </td>
                        <td className="px-3 py-2 font-mono text-muted-foreground">{entry.example}</td>
                        <td className="px-3 py-2 text-muted-foreground">{entry.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
