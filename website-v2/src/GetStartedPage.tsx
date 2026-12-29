import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Box, Check, Cloud, Copy,
  FileText, GitBranch, Github, KeyRound, Link2, Monitor, Plug, ShieldCheck, Terminal,
} from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { DraftingSheet } from "./DraftingSheet";
import { Header, Footer } from "./SiteChrome";
import { atlasRelease, links } from "./content";
import recipes from "./examples-data.json";
import { composePowershell, composeUp, composeUrl, firstPrompt, mcpAdd } from "./quickstart";
import "./get-started.css";

const releaseVersion = atlasRelease.version;
const localCommand = composeUp;
const powershellCommand = composePowershell;

function Copyable({ text, label = "Copy", variant = "command" }: { text: string; label?: string; variant?: "command" | "prompt" }) {
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");
  const field = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("selected");
    }
  }
  return <div className={`start-copy start-copy-${variant}`}>
    <textarea aria-label={variant === "prompt" ? "First asset prompt" : "Installation command"} readOnly ref={field} value={text} spellCheck={false} rows={variant === "prompt" ? 5 : text.split("\n").length} />
    <div className="start-copy-actions">
      <span role="status" aria-live="polite">{status === "copied" ? "Copied" : status === "selected" ? "Selected. Use your device’s copy shortcut." : ""}</span>
      <Button variant={variant === "prompt" ? "default" : "outline"} size="sm" data-track={variant === "prompt" ? "copy_prompt" : "copy_command"} data-track-label={label} onClick={copy}>
        {status === "copied" ? <Check size={17} /> : <Copy size={17} />}
        {status === "copied" ? "Copied" : label}
      </Button>
    </div>
  </div>;
}

function ReleaseLink() {
  return <a className="start-text-link" href={links.release}>Release {releaseVersion} <ArrowUpRight size={15} /></a>;
}

export function GetStartedPage() {
  const [recipeId, setRecipeId] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("example");
    setRecipeId(recipes.some(recipe => recipe.id === id) ? id : null);
  }, []);
  const recipe = recipes.find(item => item.id === recipeId);
  const returnHref = recipe ? `${links.examples}?example=${encodeURIComponent(recipe.id)}` : links.examples;

  return <div className="fable">
    <a href="#main" className="skip-link">Skip to content</a>
    <Header page="start" />
    <main id="main" className="getting-started">
      <section className="start-hero" aria-labelledby="start-title">
        <DraftingSheet />
        <div className="page-width start-hero-grid">
          <div className="start-hero-copy">
            <div className="start-release-tag"><span className="start-status-dot" /> Release candidate <a href={links.release}>{releaseVersion}</a></div>
            <h1 id="start-title">Create your first<br className="start-break" /> Atlas asset.</h1>
            <p>Set up a workspace you control, connect a compatible AI assistant, and make an asset you own. The first prompt makes a diagram. Charts, stories, whiteboards and illustrations need their tool groups. Tables, forms and design systems are on the roadmap.</p>
            <div className="start-hero-actions">
              <Button asChild size="lg"><a href="#local">Start with Docker Desktop <ArrowDown size={19} /></a></Button>
              <a className="start-text-link" href={returnHref}>{recipe ? `Return to ${recipe.title}` : "Explore examples"} <ArrowUpRight size={17} /></a>
            </div>
          </div>
          <figure className="start-route-drawing blueprint-paper" aria-label="Three steps from local workspace to editable asset">
            <DraftingSheet />
            <div className="start-drawing-node"><Monitor size={28} /><div><strong>Your workspace</strong><small>Local or self-hosted</small></div></div>
            <div className="start-drawing-edge"><span>URL + API key</span><ArrowDown size={20} /></div>
            <div className="start-drawing-node"><Plug size={28} /><div><strong>Your AI client</strong><small>Compatible MCP connection</small></div></div>
            <div className="start-drawing-edge"><span>Describe the work</span><ArrowDown size={20} /></div>
            <div className="start-drawing-node start-drawing-result"><GitBranch size={29} /><div><strong>Your Atlas asset</strong><small>Editable in Personal</small></div><Check size={22} /></div>
          </figure>
        </div>
      </section>

      <section className="page-width start-pathways" aria-labelledby="route-title">
        <div className="start-section-heading">
          <h2 id="route-title">Choose where Atlas runs.</h2>
          <p>These are three different ways to use Atlas. The public example tour needs no account or installation.</p>
        </div>
        <div className="start-route-list">
          <a className="start-route start-route-primary" href="#local">
            <div className="start-route-icon"><Monitor size={28} /></div>
            <div><span className="start-route-label">Single owner · No sign-in</span><h3>Try on your computer</h3><p>Use Docker Desktop to evaluate Atlas privately on localhost.</p><strong>Local installation <ArrowRight size={17} /></strong></div>
          </a>
          <a className="start-route" href="#team">
            <div className="start-route-icon"><Box size={28} /></div>
            <div><span className="start-route-label">Managed deployment</span><h3>Self-host for your team</h3><p>Plan identity, storage, access and operations for your own deployment.</p><strong>Team setup <ArrowRight size={17} /></strong></div>
          </a>
          <a className="start-route" href="#demo">
            <div className="start-route-icon"><Cloud size={28} /></div>
            <div><span className="start-route-label">Invitation only</span><h3>Use the hosted demo</h3><p>Already invited? Sign in to the existing Atlas demo edition.</p><strong>Demo details <ArrowRight size={17} /></strong></div>
          </a>
        </div>
        <p className="start-existing-connection">Already have a running Atlas workspace? <a className="start-text-link" href="#connect">Connect your AI assistant <ArrowRight size={15} /></a></p>
      </section>

      <section className="start-workbench" aria-labelledby="instructions-title">
        <div className="page-width start-workbench-inner">
          <aside className="start-rail" aria-label="Setup steps">
            <strong>From zero to editable</strong>
            <nav><a href="#local"><span>1</span>Set up Atlas</a><a href="#connect"><span>2</span>Connect a client</a><a href="#first-asset"><span>3</span>Create an asset</a></nav>
            <a href="#team">Team deployment <ArrowDown size={15} /></a>
            <a href="#release">Release limitations <ArrowDown size={15} /></a>
          </aside>
          <div className="start-instructions">
            <h2 id="instructions-title" className="sr-only">Install, connect and create</h2>
            <article id="local" className="start-step">
              <div className="start-step-heading"><span className="start-step-icon"><Monitor size={24} /></span><div><span>Step 1</span><h2>Run Atlas locally.</h2></div></div>
              <p>Install and start Docker Desktop with Docker Compose. The published images support AMD64 and ARM64. Use current Chrome or Edge to open the workspace.</p>
              <ol className="start-instruction-list">
                <li><strong>Download the Compose file.</strong><p>Save it as <code>compose.yaml</code> in an empty folder on your computer.</p><a className="start-text-link" href={composeUrl} target="_blank" rel="noreferrer">Open release-compatible compose.yaml <ArrowUpRight size={15} /></a></li>
                <li><strong>Start the published release.</strong><p>Open a terminal in that folder and run the version shown here. The upstream guide may describe a different candidate as releases change.</p><Copyable text={localCommand} label="Copy command" /><details className="start-powershell"><summary>Using Windows PowerShell?</summary><Copyable text={powershellCommand} label="Copy PowerShell commands" /></details></li>
                <li><strong>Open your workspace.</strong><p>Once the containers are running, open <a href="http://localhost:6190" target="_blank" rel="noreferrer">localhost:6190 <ArrowUpRight size={13} /></a>. Atlas signs you in automatically as the Local owner.</p></li>
              </ol>
              <div className="start-note"><ShieldCheck size={22} /><div><strong>Keep this installation private.</strong><p>Anyone who can reach the local service can read and change everything. The supplied Compose binds only to 127.0.0.1. For a non-destructive stop, use <code>docker compose down</code>. Updates and backups from the browser are unavailable in this setup.</p></div></div>
              <div className="start-step-links"><a className="start-text-link" href={links.quickstart}>Complete Docker instructions <ArrowUpRight size={15} /></a><ReleaseLink /></div>
            </article>

            <article id="connect" className="start-step">
              <div className="start-step-heading"><span className="start-step-icon"><Plug size={24} /></span><div><span>Step 2</span><h2>Connect your AI assistant.</h2></div></div>
              {recipe && <div className="start-recipe-return"><BookOpen size={20} /><p>Setting up for <strong>{recipe.title}</strong>?</p><a className="start-text-link" href={returnHref}>Return to recipe <ArrowRight size={16} /></a></div>}
              <p>MCP (Model Context Protocol) is the connection that lets a compatible AI client read and change authorized assets in Atlas. Your workspace stays in Atlas while you choose your assistant.</p>
              <ol className="start-instruction-list">
                <li><strong>Create a personal API key.</strong><p>In your own Atlas workspace, open Settings → Personal → API keys. Select the tool groups your task needs. The key is shown once. Store it in your client's secret settings.</p></li>
                <li><strong>Copy the endpoint from Atlas.</strong><p>Open Settings → MCP connection. The local default endpoint is <code>http://localhost:6190/mcp</code>. For an authenticated deployment, use that workspace’s actual origin followed by <code>/mcp</code>.</p></li>
                <li><strong>Configure a compatible client.</strong><p>Use a client that supports remote MCP over streamable HTTP and a static Authorization bearer header. Set the URL and <code>Authorization: Bearer &lt;your-api-key&gt;</code> in its configuration. Clients that only support OAuth discovery cannot connect directly. Claude Code is the verified client for this release.</p></li>
              </ol>
              <p>Connect Claude Code with this command, after you have created the API key:</p>
              <Copyable text={mcpAdd} label="Copy Claude Code command" />
              <div className="start-client-config" data-theme="dark">
                <div className="start-client-caption"><Terminal size={19} /><strong>Example connection</strong><span>Placeholder only</span></div>
                <dl>
                  <div><dt>Transport</dt><dd>Streamable HTTP</dd></div>
                  <div><dt>Server URL</dt><dd><code>http://localhost:6190/mcp</code></dd></div>
                  <div><dt>Header</dt><dd><code>Authorization: Bearer &lt;your-api-key&gt;</code></dd></div>
                </dl>
                <p>Your client must be able to reach the endpoint. A remote service cannot directly use your computer’s localhost. Keep your API key in your client and follow the <a href={links.mcpSetup}>documented client setup</a>, including a bridge where required.</p>
              </div>
              <div className="start-note"><Plug size={22} /><div><strong>Find the tools for your example.</strong><p>A new key lists the core tools by default. Ask your connected assistant to call <code>tools_enable</code> with the groups needed for your task, such as <code>charts</code>, <code>whiteboards</code> or <code>stories</code>. Reconnect the client or refresh its tool list. The selected groups affect discovery; permissions still control access. <a href={links.toolGroups}>Tool groups in this release</a>.</p></div></div>
              <div className="start-step-links"><a className="start-text-link" href={links.mcpSetup}>MCP client setup and examples <ArrowUpRight size={15} /></a><a className="start-text-link" href={links.apiKeys}>API key permissions <ArrowUpRight size={15} /></a></div>
            </article>

            <article id="first-asset" className="start-step">
              <div className="start-step-heading"><span className="start-step-icon"><GitBranch size={24} /></span><div><span>Step 3</span><h2>Make one asset that stays yours.</h2></div></div>
              <p>With your client connected, paste this simple prompt into the assistant. It uses a core diagram tool. After that, ask for a chart, document, story, illustration or whiteboard once the matching tool group is enabled.</p>
              <Copyable text={firstPrompt} label="Copy first asset prompt" variant="prompt" />
              <div className="start-expected">
                <div><strong>Expected structure</strong><small>Illustration of the requested diagram</small></div>
                <figure aria-label="Illustrative diagram with Source connected to Process connected to Result" className="start-expected-diagram">
                  <span>Source</span><ArrowRight size={17} /><span>Process</span><ArrowRight size={17} /><span>Result</span>
                </figure>
              </div>
              <h3>Verify it in Atlas.</h3>
              <p>Open the returned Atlas link, or find “My first Atlas asset” in your Personal area. Check that the diagram is editable. If an assistant cannot access the diagram tools, confirm the key's allowed groups and the correct endpoint.</p>
              <div className="start-next-actions"><Button asChild size="lg"><a href={returnHref}>{recipe ? "Return to your selected recipe" : "Build a real example"} <ArrowRight size={19} /></a></Button><a className="start-text-link" href={links.examples}>Browse all 25 recipes <ArrowUpRight size={15} /></a></div>
            </article>
          </div>
        </div>
      </section>

      <section className="page-width start-team-section" aria-labelledby="team-heading">
        <div id="team" className="start-team">
          <div><Box size={27} /><h2 id="team-heading">A team workspace.</h2><p>Deploy the published Atlas release with your organization’s identity provider, database and operation services. Plan personal API key permissions, access controls, updates and recovery.</p></div>
          <div><h3>Follow release-compatible guidance</h3><p>The upstream run/deploy guide describes Microsoft Entra ID for the neutral core. The hosted demo edition documents an invite-only Google sign-in through Better Auth. These are distinct setups. Check the identity instructions for the edition you are deploying.</p><div className="start-step-links"><a className="start-text-link" href={links.install}>Deployment documentation <ArrowUpRight size={15} /></a><a className="start-text-link" href={links.edition}>Hosted edition reference <ArrowUpRight size={15} /></a></div></div>
        </div>
        <div id="demo" className="start-team start-demo">
          <div><Cloud size={27} /><h2>Already invited?</h2><p>The hosted demo is an authenticated Atlas edition. Public examples remain available without signing in.</p></div>
          <div className="start-step-links"><Button variant="outline" asChild size="lg"><a href={links.app} data-track="cta_signin" data-track-label="get-started">Workspace sign-in <ArrowUpRight size={18} /></a></Button><a className="start-text-link" href={links.invite} data-track="cta_invite" data-track-label="get-started">Request an invite <ArrowUpRight size={15} /></a></div>
        </div>
      </section>

      <section id="release" className="start-trust-section" aria-labelledby="release-heading">
        <div className="page-width">
          <div className="start-section-heading">
            <div><div className="start-release-tag"><span className="start-status-dot" /> {releaseVersion}</div><h2 id="release-heading">Know what you're deploying.</h2></div>
            <p>Atlas is open source. This website and the demo edition use the published release candidate as their capability baseline.</p>
          </div>
          <div className="start-trust-layout">
            <div className="start-trust-intro">
              <div className="start-trust-row"><ShieldCheck size={23} /><div><h3>People, permissions and keys</h3><p>A personal key acts with its owner's access and allowed tool groups. Revoke a key when it is no longer needed. Ordinary asset approval is permission-dependent; design proposals require a person to approve in Atlas.</p></div></div>
              <div className="start-trust-row"><KeyRound size={23} /><div><h3>Data and the AI client</h3><p>Atlas does not call a model provider itself. A connected assistant can receive content its key is authorized to access. Its provider's handling of that content depends on your client and configuration.</p></div></div>
              <div className="start-trust-row"><Link2 size={23} /><div><h3>Supported asset reuse</h3><p>Charts can be placed in documents, story slides and whiteboards in this release. Whiteboard tiles may show the latest or an approved version. Whiteboards cannot yet be placed inside documents or stories. Illustrations are drawn with the diagrams tool group. Tables, linked tables, workbooks, forms and design systems are on the roadmap and are not part of this release.</p></div></div>
            </div>
            <div className="start-release-panel">
              <FileText size={26} /><h3>Release candidate, with documented limitations.</h3><p>The release notes report that complete production readiness has not been established. An edition needs its own compatibility and export checks. Operator restore and import do not support charts, stories and whiteboards. Recovering these requires a database restore.</p><div className="start-release-links"><a href={links.release}>Release notes and verification limits <ArrowUpRight size={16} /></a><a href={links.releaseManifest}>Release manifest <ArrowUpRight size={16} /></a><a href={links.apiKeys}>Personal API key contract <ArrowUpRight size={16} /></a><a href={links.policy}>Managed access policy <ArrowUpRight size={16} /></a></div>
            </div>
          </div>
          <div className="start-source-line"><Github size={20} /><span>Inspect the source, license and available releases.</span><Button variant="outline" asChild><a href={links.github}>Atlas on GitHub <ArrowUpRight size={16} /></a></Button></div>
        </div>
      </section>
    </main>
    <Footer page="start" />
  </div>;
}
