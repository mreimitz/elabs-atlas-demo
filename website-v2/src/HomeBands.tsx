import { useState } from "react";
import { atlasRelease, links } from "./content";
import { fileListing, installCommands, mcpCall, temperatures, thermalFrames } from "./drawing-office-data";
import { faq, type FaqItem } from "./faq";
import { Sheet, TitleBlock } from "./Sheet";

function Answer({ item }: { item: FaqItem }) {
  if (!item.link) return <p>{item.answer}</p>;
  const [before, after] = item.answer.split(item.link.text);
  return <p>{before}<a href={item.link.href}>{item.link.text}</a>{after}</p>;
}

export function GraveyardBand() {
  return <section className="do-graveyard" aria-labelledby="graveyard-heading">
    <div className="do-graveyard-grid">
      <h2 id="graveyard-heading">Chat is where good work goes to die.</h2>
      <div className="do-graveyard-copy">
        <p>The diagram your assistant drew on Tuesday is forty messages up.</p>
        <p>The chart in the deck is a screenshot of last month’s numbers.</p>
        <p>Your colleague uses a different assistant and never saw either.</p>
      </div>
      <p className="do-graveyard-close">A screenshot is not a deliverable.</p>
      <div className="do-ghost" aria-hidden="true">
        <span /><span /><span /><span /><span /><span />
        <div className="do-ghost-chart"><b /><b /><b /><b /><em>rev 1</em></div>
      </div>
    </div>
  </section>;
}

export function MechanismBand() {
  const [rev, setRev] = useState<6 | 7>(6);
  const [path, setPath] = useState<string | null>(null);
  const live = rev === 7;
  return <section id="how-it-works" className="do-mechanism" aria-labelledby="mechanism-heading">
    <div className="do-mechanism-copy">
      <h2 id="mechanism-heading">Change it once.</h2>
      <p>Every asset in Atlas can reference another. Publish a change to a source and the live views that use it follow. Saved views keep their revision until you refresh them.</p>
    </div>
    <div className="do-switch-row">
      <p className="do-machine">rev 6</p>
      <button type="button" className="do-slide" role="switch" aria-checked={live} data-on={live || undefined} aria-label="Revision" onClick={() => setRev(live ? 6 : 7)}>
        <span />
      </button>
      <p className="do-machine">rev 7</p>
    </div>
    <div className="do-wire" data-rev={rev} data-path={path || undefined}>
      <i className="do-hop" aria-hidden="true" />
      <div className="do-fork" aria-hidden="true"><i /><i /><i /><i /></div>
      <i className="do-pin" aria-hidden="true" />
      <Sheet className="do-wire-source" live={live} title={<TitleBlock name="thermal-runs" kind="table" revision={`rev ${rev}`} author="Claude Code" />}>
        <button type="button" className="do-wire-hit" onFocus={() => setPath("source")} onBlur={() => setPath(null)} onMouseEnter={() => setPath("source")} onMouseLeave={() => setPath(null)}>
          <table className="do-mini-table"><tbody>{temperatures.map(temp => <tr key={temp}><td>{temp}</td><td>{live || temp !== "+25°C" ? "116" : "—"}</td></tr>)}</tbody></table>
        </button>
      </Sheet>
      <Sheet className="do-wire-chart" live={live} title={<TitleBlock name="thermal-qualification" kind="chart" revision={`rev ${rev}`} author="Claude Code" />}>
        <button type="button" className="do-wire-hit" onFocus={() => setPath("chart")} onBlur={() => setPath(null)} onMouseEnter={() => setPath("chart")} onMouseLeave={() => setPath(null)}>
          <span className="do-mini-matrix" aria-hidden="true">{thermalFrames.flat().slice(0, live ? 30 : 24).map((value, index) => <i key={index} data-pass={value >= 114 || undefined} />)}</span>
          <span>{live ? "30 runs" : "24 runs"}</span>
        </button>
      </Sheet>
      <Sheet className="do-wire-report" live={live} title={<TitleBlock name="readiness-report" kind="document" revision={`rev ${rev}`} author="Claude Code" />}>
        <button type="button" className="do-wire-hit" onFocus={() => setPath("report")} onBlur={() => setPath(null)} onMouseEnter={() => setPath("report")} onMouseLeave={() => setPath(null)}>
          <span className="do-mini-doc" aria-hidden="true"><i /><i /><i /><b /></span>
          Report live
        </button>
      </Sheet>
      <Sheet className="do-wire-story" live={live} title={<TitleBlock name="first-light-briefing" kind="story" revision={`rev ${rev}`} author="Claude Code" />}>
        <button type="button" className="do-wire-hit" onFocus={() => setPath("story")} onBlur={() => setPath(null)} onMouseEnter={() => setPath("story")} onMouseLeave={() => setPath(null)}>
          <strong className="do-mini-numeral">{live ? "30" : "24"}</strong>
          Story live
        </button>
      </Sheet>
      <Sheet className="do-wire-board" title={<TitleBlock name="Board pack" kind="story" revision="rev 6" author="Local owner" refresh={live} />}>
        <button type="button" className="do-wire-hit" onFocus={() => setPath("board")} onBlur={() => setPath(null)} onMouseEnter={() => setPath("board")} onMouseLeave={() => setPath(null)}>
          <strong className="do-mini-numeral">24</strong>
          Board pack, saved view
        </button>
      </Sheet>
    </div>
    <p><a className="do-text-link" href={`${links.examples}#shared-asset`}>Take the First Light tour</a></p>
  </section>;
}

const configs = {
  claude: {
    label: "Claude Code (verified)",
    lines: [
      "claude mcp add --transport http atlas http://localhost:6190/mcp \\",
      '  --header "Authorization: Bearer <your-api-key>"',
      `${mcpCall.tool}  verb: ${mcpCall.verb}  operations: ${mcpCall.operation}`,
    ],
  },
  other: {
    label: "Your MCP client (static bearer)",
    lines: [
      "Server URL  http://localhost:6190/mcp",
      "Authorization: Bearer <your-api-key>",
      `${mcpCall.tool}  verb: ${mcpCall.verb}  operations: ${mcpCall.operation}`,
    ],
  },
} as const;

export function GuestBand() {
  const [client, setClient] = useState<"claude" | "other">("claude");
  const config = configs[client];
  return <section id="ownership" className="do-guest" aria-labelledby="guest-heading">
    <div className="do-guest-intro">
      <h2 id="guest-heading">Your assistant is a guest.</h2>
      <p>People and assistants come in through the same door and leave the same kind of revision. Swap the assistant and the files do not notice.</p>
    </div>
    <div className="do-guest-split">
      <div className="do-guest-left">
        <div className="do-selector" role="group" aria-label="MCP client">
          <button type="button" className="do-key" aria-pressed={client === "claude"} onClick={() => setClient("claude")}>Claude Code (verified)</button>
          <button type="button" className="do-key" aria-pressed={client === "other"} onClick={() => setClient("other")}>Your MCP client (static bearer)</button>
        </div>
        <pre className="do-config">{config.lines.join("\n")}</pre>
      </div>
      <div className="do-guest-right">
        <Sheet title={<TitleBlock name="readiness-report" kind="document" revision="rev 9" author="Local owner" />}>
          <div className="do-editor">
            <p>First Light readiness report</p>
            <p>The 2-second setting qualifies across every test temperature.</p>
            <p className="do-caret">Local owner is editing this paragraph.</p>
          </div>
        </Sheet>
      </div>
      <ol className="do-history">
        <li><span>rev 8</span><span>MCP</span><span>Claude Code</span></li>
        <li><span>rev 9</span><span>editor</span><span>Local owner</span></li>
      </ol>
    </div>
    <table className="do-compat">
      <tbody>
        <tr><th>Claude Code</th><td>Verified</td></tr>
        <tr><th>Any MCP client that sends a static bearer header</th><td>Works</td></tr>
        <tr><th>Clients that only support OAuth discovery</th><td>Cannot connect directly</td></tr>
      </tbody>
    </table>
    <p>Atlas makes no model calls and needs no model API key. Authorized content may be sent to whichever assistant you connect.</p>
    <p className="do-link-row">
      <a className="do-text-link" href={`${links.getStarted}#connect`}>Connect a client</a>
      <a className="do-text-link" href={links.apiKeys}>Create a bearer token</a>
      <a className="do-text-link" href={links.policy}>Permissions and policy</a>
    </p>
  </section>;
}

const themes = [
  { id: "lime", name: "Lime" },
  { id: "powder-blue", name: "Powder blue" },
  { id: "forest", name: "Muted forest" },
  { id: "amber", name: "Signal amber" },
] as const;

const ledge = [
  { name: "Diagram" as const, kind: "diagram", copy: "Architecture and process, drawn from an editable source.", shape: "landscape" },
  { name: "Chart" as const, kind: "chart", copy: "The data, the chart and the finding in one file.", shape: "square" },
  { name: "Document" as const, kind: "document", copy: "Pages whose figures stay live.", shape: "portrait" },
  { name: "Story" as const, kind: "story", copy: "Slides and live scenes built from the same assets.", shape: "wide" },
];

export function LedgeBand() {
  const [theme, setTheme] = useState<(typeof themes)[number]["id"]>("lime");
  const [open, setOpen] = useState<string | null>(null);
  return <section id="artifacts" className="do-ledge-band" aria-labelledby="ledge-heading" data-theme-ink={theme}>
    <div className="do-ledge-copy">
      <h2 id="ledge-heading">Not a chart library. Not a wiki.</h2>
      <p>Diagrams, charts, documents, illustrations, stories and whiteboards. Each asset stays yours, and each can reference the others.</p>
    </div>
    <div className="do-ledge" id="themes">
      {ledge.map(item => <figure key={item.name} className={`do-ledge-item do-ledge-${item.shape}`} onMouseEnter={() => setOpen(item.name)} onMouseLeave={() => setOpen(null)}>
        <Sheet title={<TitleBlock name={item.name.toLowerCase()} kind={item.kind} revision="rev 7" author="Claude Code" expanded={open === item.name} listing={fileListing[item.name]} onToggle={() => setOpen(open === item.name ? null : item.name)} />}>
          <div className="do-ledge-face" tabIndex={0} onFocus={() => setOpen(item.name)} onBlur={() => setOpen(null)}>
            {item.name === "Diagram" && <div className="do-flow"><span>Imaging</span><i /><span>Calibrate</span><i /><span>Quality gate</span><i /><span>Publish</span></div>}
            {item.name === "Chart" && <div className="do-heat">{thermalFrames.map((row, y) => <div key={y} className="do-heat-row"><span>{temperatures[y]}</span>{row.map((value, x) => <i key={x} data-pass={value >= 114 || undefined}>{value}</i>)}</div>)}</div>}
            {item.name === "Document" && <div className="do-report"><p>First Light readiness</p><h3>2-second exposure qualifies</h3><p>Figures stay live.</p></div>}
            {item.name === "Story" && <div className="do-story"><p className="do-story-numeral">30</p><p>5/5 temperatures passed at 2 s</p></div>}
          </div>
        </Sheet>
        <figcaption><strong>{item.name}</strong> {item.copy}</figcaption>
      </figure>)}
      <div className="do-theme-key" role="group" aria-label="Organisation theme">
        {themes.map(item => <button key={item.id} type="button" className="do-key" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)}>{item.name}</button>)}
      </div>
    </div>
    <p className="do-theme-line">Set colour and type once. Every sheet follows. <a className="do-text-link" href={links.examples}>See the theme editor</a></p>
  </section>;
}

export function OpenFilesBand() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(installCommands);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return <>
    <section id="get-started" className="do-open" aria-labelledby="open-heading">
      <h2 id="open-heading">Open files. Your server. No model inside.</h2>
      <div className="do-open-grid">
        <dl className="do-spec do-spec-night">
          <div><dt>Licence</dt><dd>Apache 2.0</dd></div>
          <div><dt>Hosting</dt><dd>Self-hosted. Docker Desktop on your machine, or your own host for a team.</dd></div>
          <div><dt>Status</dt><dd>Release candidate {atlasRelease.version}. Current limitations are listed.</dd></div>
          <div><dt>Clients</dt><dd>Claude Code, verified. Any MCP client with static bearer auth.</dd></div>
          <div><dt>Model calls</dt><dd>None. No model API key.</dd></div>
          <div><dt>Formats</dt><dd>YAML, HTML, SVG, PNG</dd></div>
          <div><dt>Account</dt><dd>None for the public examples. The hosted demo is invitation only.</dd></div>
        </dl>
        <div className="do-install">
          <div className="do-install-block">
            <pre>{installCommands}</pre>
            <button type="button" className="do-key" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
          </div>
          <ol>
            <li>Run it</li>
            <li>Create a bearer token in Settings</li>
            <li>Ask your assistant for the first sheet</li>
          </ol>
          <a className="do-solid do-solid-paper" href={links.getStarted}>Run Atlas locally</a>
          <p className="do-link-row">
            <a className="do-text-link" href={links.github}>Read the source on GitHub</a>
            <a className="do-text-link" href={links.release}>Release notes and current limitations</a>
          </p>
        </div>
      </div>
    </section>
    <section id="faq" className="do-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Questions, answered.</h2>
      <div className="do-faq-list">
        {faq.map(item => <article key={item.id} id={item.id}>
          <h3>{item.question}</h3>
          <Answer item={item} />
        </article>)}
      </div>
    </section>
  </>;
}
