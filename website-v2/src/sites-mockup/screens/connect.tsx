/**
 * "Sign in to Atlas": how an AI client connects. The client's side is on the left, the page
 * Atlas opens in the browser is on the right, and the person decides what the client may do.
 */
import { useState, type ReactNode } from "react";
import { ArrowLeft, Ban, Check, CircleCheck, Lock, Plug, ShieldCheck, Unplug } from "lucide-react";
import { BrandLogo } from "@elabs-ai/components-icons";
import { Avatar, AvatarFallback, Badge, Button, CopyableValue, StatusBadge, Switch, cn, toast } from "@elabs-ai/components-ui";
import { ASSISTANTS, CLIENTS, NEVER, PEOPLE, SCOPES, SITES, SITE_ORDER, VIEWER, WORKSPACE, type ClientId, type ScopeId } from "../data";
import { AssistantTag, ScreenHeader } from "../shell";
import { href, useDispatch, useMock } from "../state";

type Step = "signin" | "consent";

interface ClientSetup {
  /** Where the person adds the server, in the client's own words. */
  place: string;
  surface: "terminal" | "settings";
  lines: { kind: "command" | "text" | "config"; text: string }[];
  waiting: string;
  returnsTo: string;
}

const SETUP: Record<ClientId, ClientSetup> = {
  "claude-code": {
    place: "Terminal",
    surface: "terminal",
    lines: [{ kind: "command", text: `claude mcp add --transport http atlas ${WORKSPACE.mcp}` }],
    waiting: "Opening your browser to sign in to Atlas",
    returnsTo: "Claude Code on this computer",
  },
  chatgpt: {
    place: "Settings, Connectors",
    surface: "settings",
    lines: [
      { kind: "text", text: "Add a custom connector" },
      { kind: "config", text: "Name   Atlas" },
      { kind: "config", text: `URL    ${WORKSPACE.mcp}` },
    ],
    waiting: "ChatGPT opens the Atlas sign-in page",
    returnsTo: "chatgpt.com",
  },
  codex: {
    place: "Terminal",
    surface: "terminal",
    lines: [
      { kind: "command", text: `codex mcp add atlas --url ${WORKSPACE.mcp}` },
      { kind: "command", text: "codex mcp login atlas" },
    ],
    waiting: "Opening your browser to sign in to Atlas",
    returnsTo: "Codex CLI on this computer",
  },
  "lm-studio": {
    place: "mcp.json",
    surface: "settings",
    lines: [
      { kind: "config", text: "{" },
      { kind: "config", text: '  "mcpServers": {' },
      { kind: "config", text: `    "atlas": { "url": "${WORKSPACE.mcp}" }` },
      { kind: "config", text: "  }" },
      { kind: "config", text: "}" },
    ],
    waiting: "LM Studio opens the Atlas sign-in page",
    returnsTo: "LM Studio on this computer",
  },
};

/* ── The client's side ─────────────────────────────────────────────────────── */

function ClientSide({ client, connected, granted }: { client: ClientId; connected: boolean; granted: ScopeId[] }) {
  const setup = SETUP[client];
  const entry = CLIENTS.find((item) => item.id === client)!;
  const viewer = PEOPLE[VIEWER];
  return (
    <div className="overflow-hidden rounded-lg border border-terminal-border bg-terminal-background text-terminal-foreground shadow-card" data-testid="client-side">
      <div className="flex items-center gap-2 border-b border-terminal-border px-3 py-2 text-meta text-terminal-muted">
        <span className="font-medium text-terminal-foreground">{entry.name}</span>
        <span aria-hidden="true">/</span>
        <span>{setup.place}</span>
      </div>
      <div className="mk-code flex flex-col gap-1 whitespace-pre-wrap px-4 py-3.5 [overflow-wrap:anywhere]">
        {setup.lines.map((line, index) => (
          <div key={index}>
            {line.kind === "command" ? <span className="select-none text-terminal-muted">$ </span> : null}
            <span className={line.kind === "text" ? "text-terminal-muted" : undefined}>{line.text}</span>
          </div>
        ))}
        {connected ? (
          <>
            <div className="mt-2 text-terminal-accent">
              <Check className="-mt-0.5 me-1.5 inline size-3.5" aria-hidden="true" />
              Connected to Atlas, workspace {WORKSPACE.name}
            </div>
            <div className="text-terminal-muted">
              {"  "}agent for {viewer.name}
            </div>
            <div className="text-terminal-muted">
              {"  "}may {granted.join(", ")}
            </div>
            <div className="text-terminal-muted">{"  "}may not approve</div>
          </>
        ) : (
          <div className="mt-2 text-terminal-muted">
            {setup.waiting} <span className="mk-caret" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── The page Atlas opens ──────────────────────────────────────────────────── */

function BrowserFrame({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-dialog">
      <div className="flex items-center gap-3 border-b border-border bg-surface px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-caption text-muted-foreground">
          <Lock className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            <span className="text-foreground">{WORKSPACE.host}</span>
            {path}
          </span>
        </span>
      </div>
      <div className="mk-paper px-4 py-8 sm:px-8 sm:py-10">{children}</div>
    </div>
  );
}

function Consent({ client, step, setStep }: { client: ClientId; step: Step; setStep: (step: Step) => void }) {
  const state = useMock();
  const dispatch = useDispatch();
  const entry = CLIENTS.find((item) => item.id === client)!;
  const viewer = PEOPLE[VIEWER];
  const connected = state.connected.includes(client);

  if (connected) {
    const granted = SCOPES.filter((scope) => state.scopes[scope.id]);
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 text-center shadow-card sm:p-8" data-testid="connected">
        <CircleCheck className="mx-auto size-9 text-success-text" aria-hidden="true" />
        <h2 className="mt-3 text-title font-semibold text-foreground">{entry.name} is connected</h2>
        <p className="mt-1 text-body text-muted-foreground">
          It works in {WORKSPACE.name} as an agent for you. You can close this tab and go back to {entry.name}.
        </p>
        <ul className="mt-5 flex flex-col gap-2 text-start">
          {granted.map((scope) => (
            <li key={scope.id} className="flex items-start gap-2 text-body text-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden="true" />
              {scope.label}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-2">
          <Button asChild>
            <a href={href("editor", "launch")}>See what assistants do</a>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => toast("Access is managed under Assistants in the workspace.")}>
            <Unplug aria-hidden="true" />
            Remove access
          </Button>
        </div>
      </div>
    );
  }

  if (step === "signin") {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 shadow-card sm:p-8" data-testid="signin">
        <BrandLogo variant="mark" height={32} title="Atlas" />
        <h2 className="mt-4 text-display font-semibold tracking-tight text-foreground">Sign in to Atlas</h2>
        <p className="mt-1.5 text-body text-muted-foreground">
          <span className="font-medium text-foreground">{entry.name}</span> asks to connect to the {WORKSPACE.name} workspace.
        </p>
        <button
          type="button"
          data-testid="continue-as"
          onClick={() => setStep("consent")}
          className="mt-6 flex w-full items-center gap-3 rounded-lg border border-border-strong bg-background p-3 text-start focus-ring hover:bg-accent"
        >
          <Avatar className="size-9">
            <AvatarFallback name={viewer.name} />
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body font-medium text-foreground">Continue as {viewer.name}</span>
            <span className="block truncate text-caption text-muted-foreground">
              {viewer.role}, signed in on this device
            </span>
          </span>
        </button>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => toast("The mockup has one account, Maya Lindqvist.")}>
          Use another account
        </Button>
        <p className="mt-6 border-t border-border pt-4 text-caption text-muted-foreground">
          Atlas never shows your password to {entry.name}. The client gets its own key, which you can take back at any time.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-border bg-card shadow-card" data-testid="consent">
      <div className="p-6 pb-4 sm:p-8 sm:pb-5">
        <button type="button" onClick={() => setStep("signin")} className="inline-flex items-center gap-1 rounded-sm text-caption text-muted-foreground focus-ring hover:text-foreground">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {viewer.name}
        </button>
        <h2 className="mt-3 text-title font-semibold text-foreground">Let {entry.name} work in {WORKSPACE.name}?</h2>
        <p className="mt-1 text-body text-muted-foreground">
          It acts as an agent for you. Everything it does shows your name with an agent mark, and never more than you may do yourself.
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {SCOPES.map((scope) => (
          <li key={scope.id}>
            <label className={cn("flex items-start gap-3 px-6 py-3 sm:px-8", !scope.required && "cursor-pointer")}>
              <span className="min-w-0 flex-1">
                <span className="block text-body font-medium text-foreground">{scope.label}</span>
                <span className="block text-caption text-muted-foreground">{scope.required ? "Always on. " : ""}{scope.detail}</span>
              </span>
              <Switch
                className="mt-0.5"
                checked={state.scopes[scope.id]}
                disabled={scope.required}
                data-testid={`scope-${scope.id}`}
                onCheckedChange={(value) => dispatch({ type: "scope", scope: scope.id, value })}
              />
            </label>
          </li>
        ))}
      </ul>
      <div className="px-6 py-4 sm:px-8">
        <h3 className="text-caption font-semibold text-foreground">No assistant can, whatever you allow</h3>
        <ul className="mt-2 flex flex-col gap-1.5">
          {NEVER.map((line) => (
            <li key={line} className="flex items-start gap-2 text-caption text-muted-foreground">
              <Ban className="mt-px size-3.5 shrink-0 text-destructive-text" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 border-t border-border p-4 sm:flex-row-reverse sm:px-8">
        <Button
          className="sm:flex-1"
          data-testid="allow"
          onClick={() => {
            dispatch({ type: "connect", client });
            toast.success(`${entry.name} is connected.`);
          }}
        >
          <ShieldCheck aria-hidden="true" />
          Allow {entry.name}
        </Button>
        <Button variant="outline" className="sm:flex-1" onClick={() => setStep("signin")}>
          Cancel
        </Button>
      </div>
      <p className="border-t border-border px-6 py-3 text-meta text-muted-foreground sm:px-8">
        After you allow, this page returns to {SETUP[client].returnsTo}.
      </p>
    </div>
  );
}

/* ── The screen ────────────────────────────────────────────────────────────── */

export default function ConnectScreen() {
  const state = useMock();
  const [client, setClient] = useState<ClientId>("claude-code");
  const [steps, setSteps] = useState<Partial<Record<ClientId, Step>>>({});
  const step = steps[client] ?? "signin";
  const connected = state.connected.includes(client);
  const granted = SCOPES.filter((scope) => state.scopes[scope.id]).map((scope) => scope.id);
  const viewer = PEOPLE[VIEWER];
  return (
    <div className="mk-screen mk-scroll h-full">
      <div className="mx-auto max-w-[88rem] px-4 py-6 sm:px-6 lg:px-8">
        <ScreenHeader
          title="Connect an assistant"
          description="Any assistant that speaks MCP can work here. It signs in to Atlas the way an app signs in to your account: you decide what it may do."
        />

        <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <section aria-labelledby="client-title">
              <h2 id="client-title" className="flex items-center gap-2 text-subtitle font-semibold text-foreground">
                <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-meta font-semibold text-background">1</span>
                Add Atlas in the assistant
              </h2>
              <div role="radiogroup" aria-label="Assistant" className="mt-3 grid grid-cols-2 gap-2">
                {CLIENTS.map((entry) => {
                  const active = entry.id === client;
                  const done = state.connected.includes(entry.id);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`client-${entry.id}`}
                      onClick={() => setClient(entry.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-start focus-ring hover:bg-accent",
                        active && "border-foreground ring-1 ring-foreground",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body font-medium text-foreground">{entry.name}</span>
                        <span className="block truncate text-meta text-muted-foreground">{entry.kind}</span>
                      </span>
                      {done ? <CircleCheck className="size-4 shrink-0 text-success-text" aria-label="Connected" /> : null}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3">
                <ClientSide client={client} connected={connected} granted={granted} />
              </div>
              <div className="mt-3 flex flex-col items-start">
                <span className="text-caption text-muted-foreground">The address of this workspace, the same for every assistant</span>
                <CopyableValue value={WORKSPACE.mcp} className="mt-1 max-w-full">
                  <span className="truncate">{WORKSPACE.mcp}</span>
                </CopyableValue>
              </div>
            </section>

            <section aria-labelledby="connected-title">
              <h2 id="connected-title" className="text-subtitle font-semibold text-foreground">
                Connected to this workspace
              </h2>
              <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card" data-testid="connected-list">
                {SITE_ORDER.map((site) => (
                  <li key={site} className="flex items-center gap-3 px-3 py-2.5">
                    <AssistantTag site={site} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-medium text-foreground">{ASSISTANTS[site].client}</span>
                      <span className="block truncate text-caption text-muted-foreground">
                        Agent for {PEOPLE[ASSISTANTS[site].agentFor].name}. Built {SITES[site].name}.
                      </span>
                    </span>
                    <StatusBadge status={{ label: "Active", tone: "success" }} size="sm" hideIcon />
                  </li>
                ))}
                {state.connected.map((id) => {
                  const entry = CLIENTS.find((item) => item.id === id)!;
                  return (
                    <li key={id} className="flex items-center gap-3 px-3 py-2.5">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-accent text-accent-foreground">
                        <Plug className="size-3" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body font-medium text-foreground">{entry.name}</span>
                        <span className="block truncate text-caption text-muted-foreground">Agent for {viewer.name}. Connected just now.</span>
                      </span>
                      <Badge variant="info">New</Badge>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section aria-labelledby="browser-title" className="min-w-0">
            <h2 id="browser-title" className="flex items-center gap-2 text-subtitle font-semibold text-foreground">
              <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-meta font-semibold text-background">2</span>
              Sign in, and choose what it may do
            </h2>
            <div className="mt-3">
              <BrowserFrame path={connected ? "/oauth/done" : step === "signin" ? "/oauth/authorize" : "/oauth/consent"}>
                <Consent key={client} client={client} step={step} setStep={(next) => setSteps((previous) => ({ ...previous, [client]: next }))} />
              </BrowserFrame>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
