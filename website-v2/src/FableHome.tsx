import { useEffect, useRef, useState } from "react";
import { atlasRelease, links } from "./content";
import { faq, type FaqItem } from "./faq";
import { heatMap, icons, sheetArt, sheetBody, sheetSize } from "./fable-art";
import { FableStage } from "./FableStage";
import { assetExamples, assetKindLabel, type AssetKind } from "./asset-source";
import { AssetShowcase, NativePreview } from "./AssetShowcase";
import { CopyButton } from "./CopyButton";
import { firstPrompt, localStart, mcpAdd } from "./quickstart";

function Answer({ item }: { item: FaqItem }) {
  if (!item.link) return <p>{item.answer}</p>;
  const [before, after] = item.answer.split(item.link.text);
  return <p>{before}<a href={item.link.href}>{item.link.text}</a>{after}</p>;
}

const buriedMessages = [
  ["u", "nice. unrelated: why is the deploy test flaky?"],
  ["a", "The retry helper swallows the timeout. Looking at the CI logs now."],
  ["u", "ok, fix it"],
  ["a", "Patched. The suite passes three times in a row."],
  ["u", "draft the standup notes"],
  ["a", "Yesterday: thermal chart, CI fix. Today: review prep."],
  ["u", "what should we call the retry helper?"],
  ["a", "withBackoff reads well next to withTimeout."],
  ["u", "summarise this PR for me"],
  ["a", "It moves config loading behind a feature flag."],
  ["u", "rename the flag to something shorter"],
  ["a", "Done: cfgLazy. Two call sites updated."],
  ["u", "where was that camera chart again?"],
] as const;

function Graveyard() {
  const thread = useRef<HTMLOListElement>(null);
  const [count, setCount] = useState(0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShown(buriedMessages.length); setCount(buriedMessages.length); return; }
    const node = thread.current?.parentElement;
    if (!node) return;
    let on = false;
    let n = 0;
    let timer = 0;
    const observer = new IntersectionObserver(entries => { on = entries[0]?.isIntersecting ?? false; }, { threshold: 0.1 });
    observer.observe(node);
    const tick = () => {
      if (on) {
        if (n < buriedMessages.length) {
          n += 1;
          setShown(n);
          setCount(n);
        } else {
          n = 0;
          setShown(0);
          setCount(0);
        }
      }
      timer = window.setTimeout(tick, n === 0 ? 2600 : 1500);
    };
    timer = window.setTimeout(tick, 1500);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, []);
  const buried = count < 1 ? "The work, fresh in the chat." : `The work is ${count} message${count > 1 ? "s" : ""} up.`;
  return <section className="night band" aria-labelledby="graveyard-heading">
    <div className="wrap grave">
      <div>
        <h2 id="graveyard-heading">Chat keeps the thread. The assets get buried.</h2>
        <ul className="truths">
          <li>The diagram, the chart and the report are forty messages up.</li>
          <li>The story in the deck is a screenshot of last month’s numbers.</li>
          <li>Your colleague uses a different assistant and never saw any of it.</li>
        </ul>
        <p className="verdict">A screenshot is not the asset.</p>
      </div>
      <div aria-hidden="true">
        <div className="thread"><ol ref={thread}>
          <li className="u">load thermal-tests.csv from the bench</li>
          <li className="a">Loaded. 24 runs across four temperatures, six exposures each.</li>
          <li className="u">chart the camera tests and highlight what passes</li>
          <li className="art"><b><span>Camera qualification</span><span>artifact</span></b><span dangerouslySetInnerHTML={{ __html: heatMap({ cw: 36, ch: 17, g: 3, lab: 0, head: 0, labels: false, vals: false, outline: false, dark: true }) }} /></li>
          {buriedMessages.slice(0, shown).map(([who, text]) => <li key={text} className={who}>{text}</li>)}
        </ol></div>
        <p className="buried"><i /><span>{buried}</span></p>
      </div>
    </div>
  </section>;
}

function Thumb({ kind, dy = 0 }: { kind: "chart" | "document" | "story"; dy?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const fit = () => {
      const scale = node.clientWidth / sheetSize[kind][0];
      const inner = node.firstElementChild as HTMLElement | null;
      if (inner) inner.style.transform = `scale(${scale}) translateY(${dy}px)`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, [kind, dy]);
  return <div className="thumb" ref={box}><div className={kind === "story" ? "dk" : ""} style={{ width: sheetSize[kind][0] }} dangerouslySetInnerHTML={{ __html: sheetArt(kind) }} /></div>;
}

function Mechanism() {
  const [rev, setRev] = useState<6 | 7>(6);
  const [saved, setSaved] = useState<6 | 7>(6);
  const [hot, setHot] = useState<"" | "go" | "half">("");
  const behind = rev === 7 && saved === 6;
  const flip = () => {
    const next = rev === 7 ? 6 : 7;
    setRev(next);
    if (next === 6) { setSaved(6); setHot(""); return; }
    setHot("go");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setSaved(6), reduce ? 0 : 520);
  };
  return <section className="band" id="how-it-works" aria-labelledby="mechanism-heading">
    <div className="wrap">
      <div className="once-top">
        <h2 id="mechanism-heading">Change one asset. The others follow.</h2>
        <div>
          <p className="lede">A chart can sit in a document, a diagram can open a story, and a whiteboard can hold the same assets. Publish the source once and the live views that use it follow. Saved views keep their revision until you refresh them.</p>
          <div className="fader">
            <span>rev 6<small>24 runs</small></span>
            <button type="button" role="switch" aria-checked={rev === 7} aria-label="Publish revision 7 of the chart" onClick={flip}><i /></button>
            <span>rev 7<small>30 runs</small></span>
            <em>Flip it, then refresh the saved view yourself.</em>
          </div>
        </div>
      </div>
      <div className="rig" aria-live="polite">
        <div className="src sheet" data-rev={rev}>
          <div dangerouslySetInnerHTML={{ __html: sheetBody("chart") }} />
        </div>
        <svg className="fan" viewBox="0 0 64 300" preserveAspectRatio="none" aria-hidden="true">
          {[50, 150, 250].map((y, index) => <g key={y}>
            <path className={`b${index === 2 ? " pin" : ""}`} d={`M0 150C32 150 32 ${y} 64 ${y}`} />
            <path className={`h${rev === 7 && hot ? ` ${index === 2 && saved === 6 ? "half" : "go"}` : ""}`} pathLength={1} d={`M0 150C32 150 32 ${y} 64 ${y}`} />
          </g>)}
        </svg>
        <div className="views">
          <div className="view" data-rev={rev}><Thumb kind="document" dy={-18} /><div><h3>Readiness report</h3><p className="big">{rev === 7 ? "5/5" : "4/4"}<small>{rev === 7 ? "30 runs" : "24 runs"}</small></p></div><div className="vs"><span className="tag"><i className="led" />live view</span><span className="cap">follows the source</span></div></div>
          <div className="view" data-rev={rev}><Thumb kind="story" /><div><h3>Mission briefing</h3><p className="big">{rev === 7 ? "5/5" : "4/4"}<small>{rev === 7 ? "30 runs" : "24 runs"}</small></p></div><div className="vs"><span className="tag"><i className="led" />live view</span><span className="cap">follows the source</span></div></div>
          <div className={`view saved${behind ? " behind" : ""}`} data-rev={saved}>
            <Thumb kind="story" />
            <div><h3>Board pack</h3><p className="big">{saved === 7 ? "5/5" : "4/4"}<small>{saved === 7 ? "30 runs" : "24 runs"}</small></p></div>
            <div className="vs">
              <span className="tag"><i />{behind ? "saved at rev 6, one behind" : `saved at rev ${saved}`}</span>
              <button type="button" className="refresh" onClick={() => { setHot("go"); const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; window.setTimeout(() => setSaved(7), reduce ? 0 : 520); }}>Refresh to rev 7</button>
            </div>
          </div>
        </div>
      </div>
      <ul className="compose" id="connect">
        <li><b>Chart in a document</b><span>The readiness report shows the same chart. Change the chart and the live figure follows.</span></li>
        <li><b>Diagram in a story</b><span>A story scene can open the diagram the team already maintains.</span></li>
        <li><b>Table feeding a chart</b><span>On the roadmap: a chart reads the table, so one change reaches every view.</span></li>
        <li><b>Form filling a table</b><span>On the roadmap: a form writes each answer into the table its owner keeps.</span></li>
      </ul>
    </div>
  </section>;
}

const configs = {
  cc: `<i># one command, then talk to it</i>
<u>$</u> claude mcp add --transport http atlas http://localhost:6190/mcp \\
    --header <b>"Authorization: Bearer &lt;your-api-key&gt;"</b>

<u>&gt;</u> add the +25 °C hot-test runs to the camera chart

<span style="color:#FF4D1C">●</span> atlas  <b>chart</b>  verb: write  operations: addRows
  <i>⎿ thermal-qualification  rev 6 → rev 7</i>`,
  any: `<i>// any client that can send a static header</i>
<i>// field names vary by client</i>
{
  "mcpServers": {
    "atlas": {
      "url": "http://localhost:6190/mcp",
      "headers": {
        <b>"Authorization": "Bearer &lt;your-api-key&gt;"</b>
      }
    }
  }
}`,
};

function Guest() {
  const [tab, setTab] = useState<"cc" | "any">("cc");
  return <section className="night band" id="ownership" aria-labelledby="guest-heading">
    <div className="wrap">
      <div className="guest-top">
        <h2 id="guest-heading">Your assistant is a guest.</h2>
        <p className="lede">People and assistants come in through the same door and leave the same kind of revision. Swap the assistant and the assets stay yours.</p>
      </div>
      <div className="doors">
        <div className="cli">
          <div className="tabs" role="tablist" aria-label="Client">
            <button type="button" role="tab" aria-selected={tab === "cc"} onClick={() => setTab("cc")}>Claude Code <small>verified</small></button>
            <button type="button" role="tab" aria-selected={tab === "any"} onClick={() => setTab("any")}>Your MCP client <small>static bearer</small></button>
          </div>
          <pre tabIndex={0} dangerouslySetInnerHTML={{ __html: configs[tab] }} />
        </div>
        <div className="hist sheet">
          <div className="sh-h"><span>history</span><span className="nm">readiness-report</span><span className="rev"><i className="led" />live</span></div>
          <ol>
            <li><span className="r">rev 9</span><span className="av m">M</span><span>Reworded the verdict<small>Mara</small></span><span className="door">editor</span></li>
            <li><span className="r">rev 8</span><span className="av bot">c</span><span>Refreshed figure 1 from the chart<small>Claude Code</small></span><span className="door mcp">MCP</span></li>
            <li><span className="r">rev 7</span><span className="av m">M</span><span>Published for review<small>Mara</small></span><span className="door">editor</span></li>
            <li><span className="r">rev 6</span><span className="av bot">c</span><span>Drafted the report from the chart<small>Claude Code</small></span><span className="door mcp">MCP</span></li>
          </ol>
        </div>
      </div>
      <div className="bound">
        <div>
          <div className="pipe">
            <div className="box"><b>Your assistant</b><span>Runs the model, on your account with its vendor.</span></div>
            <div className="line"><span>MCP over HTTP<br />one bearer header</span></div>
            <div className="box you"><b>Atlas, on your host</b><span>Assets, permissions and revision history.</span><em><i className="led" />no model inside</em></div>
          </div>
          <p className="fine"><strong>Atlas makes no model calls and needs no model API key.</strong> Authorized content may be sent to whichever assistant you connect.</p>
        </div>
        <ul className="compat">
          <li><span>Claude Code</span><b><i className="led" />Verified</b></li>
          <li><span>Any MCP client that sends a static bearer header</span><b><i className="led" />Works</b></li>
          <li><span>Clients that only support OAuth discovery</span><b className="no"><i />Cannot connect directly</b></li>
        </ul>
      </div>
    </div>
  </section>;
}

const themes = [
  ["Lime", "#D4EE5A", "#52650A", "#131518"],
  ["Powder blue", "#B9D4F4", "#2A5B8E", "#131518"],
  ["Muted forest", "#7FAE8C", "#2E5E40", "#0D0F12"],
  ["Signal amber", "#FFB626", "#8A5A00", "#131518"],
] as const;

function highlight(source: string) {
  return source.split("\n").map(line => {
    if (/^\s*#/.test(line)) return `<i>${line.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</i>`;
    const match = line.match(/^(\s*(?:- )?)([\w]+)(:)(.*)$/);
    if (!match) return line.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return `${match[1]}<b>${match[2]}</b>${match[3]}${match[4].replace(/&/g, "&amp;").replace(/</g, "&lt;")}`;
  }).join("\n");
}

function Files() {
  const [kind, setKind] = useState<AssetKind>("chart");
  const [theme, setTheme] = useState(0);
  const example = assetExamples[kind];
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--accent", themes[theme][1]);
    root.setProperty("--accent-ink", themes[theme][2]);
    root.setProperty("--on-accent", themes[theme][3]);
  }, [theme]);
  return <section className="band" id="artifacts" aria-labelledby="files-heading">
    <div className="wrap" id="themes">
      <div className="files-top">
        <h2 id="files-heading">You own the assets.</h2>
        <p className="lede">They stay on your own server, under Apache 2.0. The source is readable, diffable and exportable, and the work stays yours when you swap assistants.</p>
      </div>
      <div className="kinds" role="tablist" aria-label="Asset kind">
        {(Object.keys(assetExamples) as AssetKind[]).map(item => <button key={item} type="button" role="tab" aria-selected={kind === item} data-planned={item === "table" || item === "linked" || item === "form" ? "true" : undefined} onClick={() => setKind(item)}><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[item] }} /><span className="kind-label">{assetKindLabel[item]}</span>{(item === "table" || item === "linked" || item === "form") && <small>Planned</small>}</button>)}
      </div>
      <p className="scroll-hint">Swipe sideways to see every asset type, including planned ones.</p>
      <div className="viewer">
        <pre tabIndex={0}><span className="file"><span dangerouslySetInnerHTML={{ __html: icons.file }} />{example.file}</span><span dangerouslySetInnerHTML={{ __html: highlight(example.source) }} /></pre>
        <div className="pv">
          {example.preview ? <img src={example.preview} alt={example.previewAlt} /> : <NativePreview kind={example.kind === "linked" ? "linked" : example.kind === "form" ? "form" : "table"} />}
        </div>
      </div>
      <div className="under">
        <p><b>Take it with you.</b> {example.origin}{(example.kind === "table" || example.kind === "linked" || example.kind === "form") ? " This source is a roadmap format example, not an asset you can create in 0.1.0-rc.5." : " Download structured source such as YAML or Markdown. Export published views as self-contained HTML, SVG or PNG."}</p>
        <div className="theme"><span>One theme.<br />Every sheet follows.</span><div role="group" aria-label="Organisation theme">
          {themes.map((item, index) => <button key={item[0]} type="button" style={{ ["--c" as string]: item[1] }} aria-pressed={theme === index} aria-label={`${item[0]} theme`} onClick={() => setTheme(index)} />)}
        </div></div>
      </div>
      <p className="note"><a className="link" href={links.examples} data-track="cta_examples" data-track-label="artifacts">Browse examples</a></p>
    </div>
  </section>;
}

function TeamBand() {
  return <section className="band" id="team" aria-labelledby="team-heading">
    <div className="wrap">
      <div className="files-top">
        <h2 id="team-heading">Review, publish, and share on your terms.</h2>
        <p className="lede">People keep drafts private, share folders, propose a change, review it and publish it with its history. Folder permissions decide who can read and edit. One organisation theme applies to every sheet.</p>
      </div>
      <ul className="team-grid">
        <li><b>Review</b><span>Propose a change, review it, and publish a specific revision. Ordinary asset approval is permission-dependent.</span></li>
        <li><b>Publish</b><span>Published views keep their history. Live views follow the source. Saved views keep their revision until an editor refreshes them.</span></li>
        <li><b>Permissions</b><span>A personal API key acts with its owner's access. Folder rights decide what a person, and so a connected assistant, can read.</span></li>
        <li><b>Shared themes</b><span>The organisation theme, fonts and logo apply across the assets the workspace renders.</span></li>
      </ul>
      <div className="gov" id="security">
        <h3>Security and governance</h3>
        <p>The Atlas repository documents the threat model, data handling, identity and vulnerability reporting. Audit-record retention is listed as not decided.</p>
        <ul>
          <li><a href={links.threatModel}>Threat model</a></li>
          <li><a href={links.dataHandling}>Data handling</a></li>
          <li><a href={links.identity}>Identity</a></li>
          <li><a href={links.security}>SECURITY.md</a></li>
        </ul>
      </div>
    </div>
  </section>;
}

function FaqAndYours() {
  return <>
    <section className="faq" id="faq" aria-labelledby="faq-heading">
      <div className="wrap">
        <h2 id="faq-heading">Questions, answered.</h2>
        <dl>
          {faq.map(item => <div key={item.id} id={item.id}><dt><h3>{item.question}</h3></dt><dd><Answer item={item} /></dd></div>)}
        </dl>
      </div>
    </section>
    <section className="night band yours" id="get-started" aria-labelledby="yours-heading">
      <div className="wrap">
        <h2 id="yours-heading">Yours, down to the last asset.</h2>
        <dl className="plate">
          <div><dt>Licence</dt><dd>Apache 2.0<small>Open source. Read it, fork it, run it.</small></dd></div>
          <div><dt>Hosting</dt><dd>Self-hosted<small>Docker Desktop to evaluate, your own host for a team.</small></dd></div>
          <div><dt>Model calls</dt><dd>None<small>No model API key to configure.</small></dd></div>
          <div><dt>Release</dt><dd>{atlasRelease.version}<small>Release candidate. Current limitations are listed.</small></dd></div>
        </dl>
        <div className="go">
          <ol>
            <li><b>01</b><h3>Download Compose, then run Atlas on Docker Desktop.</h3><div className="codecopy"><code>{localStart}</code><CopyButton text={localStart} label="Compose start" track="copy_command" /></div></li>
            <li><b>02</b><h3>Connect your assistant with one header.</h3><div className="codecopy"><code>{mcpAdd}</code><CopyButton text={mcpAdd} label="Claude Code command" track="copy_command" /></div></li>
            <li><b>03</b><h3>Ask for the first asset.</h3><div className="codecopy"><code>{firstPrompt}</code><CopyButton text={firstPrompt} label="First asset prompt" track="copy_prompt" /></div></li>
          </ol>
          <div className="cta">
            <a className="btn lime" href={links.getStarted} data-track="cta_get_started" data-track-label="closer"><i className="led" />Run Atlas locally</a>
            <a className="link" href={links.github} data-track="cta_github" data-track-label="closer">Read the source on GitHub</a>
            <a className="link" href={links.release}>Release notes and current limitations</a>
            <a className="link" href={links.watch}>Watch releases on GitHub</a>
          </div>
        </div>
      </div>
    </section>
  </>;
}

export function FableHome() {
  return <>
    <section className="hero">
      <div className="wrap">
        <div className="hero-top">
          <div>
            <h1 id="hero-title">Made in chat.<br />Lives in Atlas<span className="dot" aria-hidden="true" /></h1>
            <p className="category">Open-source MCP workspace for every asset your AI makes</p>
            <ul className="hero-range" aria-label="Asset types">
              <li>Diagrams</li><li>Charts</li><li>Documents</li><li>Illustrations</li><li>Stories</li><li>Whiteboards</li>
              <li className="soon">Tables <small>On the roadmap</small></li>
              <li className="soon">Forms <small>On the roadmap</small></li>
            </ul>
          </div>
          <div>
            <p className="lede">Your assistant makes the diagram, chart, document, illustration, story or whiteboard. Atlas keeps those assets yours, on your own server, under Apache 2.0, and they stay yours when you swap assistants.</p>
            <div className="cta">
              <a className="btn" href={links.getStarted} data-track="cta_get_started" data-track-label="hero"><i className="led" />Run Atlas locally</a>
              <a className="link" href={links.examples} data-track="cta_examples" data-track-label="hero">Browse examples</a>
            </div>
            <ul className="spec"><li>Apache 2.0</li><li>Self-hosted</li><li>No model API key</li><li>{atlasRelease.version}</li></ul>
          </div>
        </div>
        <FableStage />
      </div>
    </section>
    <Graveyard />
    <AssetShowcase />
    <Mechanism />
    <Files />
    <Guest />
    <TeamBand />
    <FaqAndYours />
  </>;
}
