import { useEffect, useRef, useState } from "react";
import { sheetBody } from "./fable-art";

type Box = [number, number, number, number];
type Mode = "wide" | "tall";
type TermLine = { kind: "prompt" | "call" | "res" | "exit" | "closed"; text: string };

const layouts: Record<Mode, { W: number; H: number; p: Record<string, Box> }> = {
  wide: { W: 1360, H: 716, p: { term: [0, 44, 372, 232], csv: [40, 316, 292, 236], chart: [400, 14, 540, 404], diagram: [344, 468, 348, 196], document: [1004, 0, 340, 440], story: [900, 428, 440, 281] } },
  tall: { W: 720, H: 1312, p: { term: [10, 0, 372, 232], csv: [412, 34, 292, 236], chart: [90, 300, 540, 404], document: [20, 740, 340, 440], story: [262, 1010, 440, 281], diagram: [362, 760, 348, 196] } },
};

const wires: [string, string, string, string, number, number][] = [
  ["term", "csv", "b", "t", 0.45, 0.5],
  ["csv", "chart", "r", "l", 0.42, 0.5],
  ["chart", "document", "r", "l", 0.36, 0.36],
  ["chart", "story", "b", "l", 0.6, 0.45],
];

const prompt = "add the +25 °C hot-test runs to the chart";
const termIcon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4l3 3-3 3M7 10.5h5"/></svg>';

function anchor(box: Box, side: string, fraction: number): [number, number] {
  const [x, y, w, h] = box;
  if (side === "r") return [x + w, y + h * fraction];
  if (side === "l") return [x, y + h * fraction];
  if (side === "b") return [x + w * fraction, y + h];
  return [x + w * fraction, y];
}

function wirePath(a: Box, b: Box, sideA: string, sideB: string, fa: number, fb: number) {
  const [x1, y1] = anchor(a, sideA, fa);
  const [x2, y2] = anchor(b, sideB, fb);
  const bend = Math.max(36, Math.hypot(x2 - x1, y2 - y1) * 0.42);
  const delta = (side: string): [number, number] => side === "r" ? [bend, 0] : side === "l" ? [-bend, 0] : side === "b" ? [0, bend] : [0, -bend];
  const [ax, ay] = delta(sideA);
  const [bx, by] = delta(sideB);
  return { d: `M${x1} ${y1}C${x1 + ax} ${y1 + ay} ${x2 + bx} ${y2 + by} ${x2} ${y2}`, x1, y1, x2, y2 };
}

function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function FableStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const wiresEl = useRef<SVGSVGElement>(null);
  const [mode, setMode] = useState<Mode>("wide");
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState(() => structuredClone(layouts.wide.p));
  const [rev, setRev] = useState<Record<string, 6 | 7>>({ csv: 6, chart: 6, document: 6, story: 6, diagram: 6 });
  const [lines, setLines] = useState<TermLine[]>([{ kind: "prompt", text: "" }]);
  const [caret, setCaret] = useState(true);
  const [closed, setClosed] = useState(false);
  const [step, setStep] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [zTop, setZTop] = useState(20);
  const [zIndex, setZIndex] = useState<Record<string, number>>({ term: 2, csv: 3, chart: 4, diagram: 5, document: 6, story: 7 });
  const [cursor, setCursor] = useState({ on: false, x: 0, y: 0, instant: false });
  const gen = useRef(0);
  const drag = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number } | null>(null);
  const posRef = useRef(pos);
  posRef.current = pos;
  const layout = layouts[mode];

  useEffect(() => {
    const node = wrap.current;
    if (!node) return;
    const fit = () => {
      const next: Mode = node.clientWidth < 780 ? "tall" : "wide";
      setMode(current => {
        if (current !== next) setPos(structuredClone(layouts[next].p));
        return next;
      });
      setScale(node.clientWidth / layouts[next].W);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function mark(id: string, next: 6 | 7, pulse = false) {
    setRev(current => ({ ...current, [id]: next }));
    if (pulse) {
      setFlash(id);
      window.setTimeout(() => setFlash(current => current === id ? null : current), 1800);
    }
  }

  function settle(next: 6 | 7) {
    gen.current += 1;
    setRev({ csv: next, chart: next, document: next, story: next, diagram: next });
    setClosed(next === 7);
    setStep(next === 7 ? 5 : 0);
    setCaret(next === 6);
    setCursor(current => ({ ...current, on: false }));
    setLines(next === 6
      ? [{ kind: "prompt", text: "" }]
      : [
        { kind: "prompt", text: prompt },
        { kind: "call", text: "atlas chart  verb: write  operations: addRows" },
        { kind: "res", text: "thermal-qualification  rev 6 → rev 7" },
        { kind: "exit", text: "/exit" },
        { kind: "closed", text: "session closed" },
      ]);
  }

  async function pulse(id: string, dur = 620) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const group = wiresEl.current?.querySelector(`[data-w="${id}"]`);
    const hot = group?.querySelector<SVGPathElement>(".hot");
    const dot = group?.querySelector<SVGCircleElement>(".dot");
    if (reduce || !hot || !dot) return;
    const len = hot.getTotalLength();
    hot.style.strokeDasharray = String(len);
    hot.style.opacity = "1";
    dot.style.opacity = "1";
    await new Promise<void>(resolve => {
      const t0 = performance.now();
      const frame = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        const pt = hot.getPointAtLength(len * e);
        hot.style.strokeDashoffset = String(len * (1 - e));
        dot.setAttribute("cx", String(pt.x));
        dot.setAttribute("cy", String(pt.y));
        if (k < 1) requestAnimationFrame(frame);
        else {
          dot.style.opacity = "0";
          hot.style.transition = "opacity .9s";
          hot.style.opacity = "0";
          window.setTimeout(() => { hot.style.transition = ""; resolve(); }, 950);
        }
      };
      requestAnimationFrame(frame);
    });
  }

  async function play() {
    const token = ++gen.current;
    const alive = () => gen.current === token;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { settle(7); return; }
    setRev({ csv: 6, chart: 6, document: 6, story: 6, diagram: 6 });
    setClosed(false);
    setStep(1);
    setCaret(true);
    setCursor({ on: false, x: posRef.current.document[0] + 200, y: posRef.current.document[1] + 470, instant: true });
    setLines([{ kind: "prompt", text: "" }]);
    await wait(700);
    if (!alive()) return;
    setCursor(current => ({ ...current, instant: false }));
    for (let i = 1; i <= prompt.length; i++) {
      if (!alive()) return;
      setLines([{ kind: "prompt", text: prompt.slice(0, i) }]);
      await wait(24);
    }
    await wait(380);
    if (!alive()) return;
    setLines([{ kind: "prompt", text: prompt }, { kind: "call", text: "atlas chart  verb: write  operations: addRows" }]);
    await wait(420);
    if (!alive()) return;
    await pulse("term-csv", 420);
    if (!alive()) return;
    mark("csv", 7, true);
    await wait(900);
    if (!alive()) return;
    setStep(2);
    await pulse("csv-chart");
    if (!alive()) return;
    mark("chart", 7, true);
    await wait(950);
    if (!alive()) return;
    await Promise.all([pulse("chart-document", 480), pulse("chart-story", 720)]);
    if (!alive()) return;
    mark("document", 7, true);
    mark("story", 7, true);
    await wait(500);
    if (!alive()) return;
    setLines([
      { kind: "prompt", text: prompt },
      { kind: "call", text: "atlas chart  verb: write  operations: addRows" },
      { kind: "res", text: "thermal-qualification  rev 6 → rev 7" },
    ]);
    await wait(1700);
    if (!alive()) return;
    setStep(3);
    setCaret(false);
    setLines([
      { kind: "prompt", text: prompt },
      { kind: "call", text: "atlas chart  verb: write  operations: addRows" },
      { kind: "res", text: "thermal-qualification  rev 6 → rev 7" },
      { kind: "exit", text: "/exit" },
    ]);
    await wait(480);
    if (!alive()) return;
    setLines([
      { kind: "prompt", text: prompt },
      { kind: "call", text: "atlas chart  verb: write  operations: addRows" },
      { kind: "res", text: "thermal-qualification  rev 6 → rev 7" },
      { kind: "exit", text: "/exit" },
      { kind: "closed", text: "session closed" },
    ]);
    setClosed(true);
    await wait(1700);
    if (!alive()) return;
    setStep(4);
    setCursor({ on: true, x: posRef.current.diagram[0] + 232, y: posRef.current.diagram[1] + 138, instant: false });
    await wait(1250);
    if (!alive()) return;
    mark("diagram", 7, true);
    await wait(1500);
    if (!alive()) return;
    setCursor({ on: true, x: posRef.current.diagram[0] + 300, y: posRef.current.diagram[1] + 176, instant: false });
    await wait(1200);
    if (!alive()) return;
    setStep(5);
  }

  useEffect(() => {
    const node = wrap.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { settle(7); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        window.setTimeout(() => { void play(); }, 500);
      }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLElement>, id: string) {
    if (event.button !== 0) return;
    const box = pos[id];
    drag.current = { id, sx: event.clientX, sy: event.clientY, ox: box[0], oy: box[1] };
    setDragId(id);
    setZTop(value => {
      const next = value + 1;
      setZIndex(current => ({ ...current, [id]: next }));
      return next;
    });
    const move = (next: PointerEvent) => {
      const active = drag.current;
      if (!active) return;
      const current = pos[active.id];
      const nextX = Math.max(-40, Math.min(layout.W - current[2] + 40, active.ox + (next.clientX - active.sx) / scale));
      const nextY = Math.max(-20, Math.min(layout.H - current[3] + 20, active.oy + (next.clientY - active.sy) / scale));
      setPos(value => ({ ...value, [active.id]: [nextX, nextY, current[2], current[3]] }));
    };
    const up = () => {
      drag.current = null;
      setDragId(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  const sheets: { id: string; kind?: "csv" | "chart" | "document" | "story" | "diagram"; dark?: boolean }[] = [
    { id: "term" },
    { id: "csv", kind: "csv" },
    { id: "chart", kind: "chart" },
    { id: "diagram", kind: "diagram" },
    { id: "document", kind: "document" },
    { id: "story", kind: "story", dark: true },
  ];

  return <>
    <div className="stagewrap" id="stagewrap" ref={wrap} style={{ height: layout.H * scale }}>
      <div className="stage" id="stage" style={{ width: layout.W, height: layout.H, transform: `scale(${scale})` }}>
        <svg className="wires" ref={wiresEl} width={layout.W} height={layout.H} aria-hidden="true" style={{ display: mode === "tall" ? "none" : undefined }}>
          {wires.map(([a, b, sa, sb, fa, fb]) => {
            const path = wirePath(pos[a], pos[b], sa, sb, fa, fb);
            return <g key={`${a}-${b}`} data-w={`${a}-${b}`}>
              <path className="base" d={path.d} />
              <path className="hot" d={path.d} />
              <circle className="port" r="3.4" cx={path.x1} cy={path.y1} />
              <circle className="port" r="3.4" cx={path.x2} cy={path.y2} />
              <circle className="dot" r="5" />
            </g>;
          })}
        </svg>
        {sheets.map(sheet => {
          const box = pos[sheet.id];
          return <article
            key={sheet.id}
            className={`sheet${sheet.id === "term" ? " term" : ""}${sheet.dark ? " dk" : ""}${flash === sheet.id ? " flash" : ""}${closed && sheet.id === "term" ? " closed" : ""}${dragId === sheet.id ? " drag" : ""}`}
            data-id={sheet.id}
            data-rev={sheet.id === "term" ? undefined : rev[sheet.id]}
            style={{ left: box[0], top: box[1], width: box[2], height: box[3], zIndex: zIndex[sheet.id] }}
            onPointerDown={event => onPointerDown(event, sheet.id)}
          >
            {sheet.id === "term"
              ? <>
                <div className="sh-h"><span dangerouslySetInnerHTML={{ __html: termIcon }} /><span className="nm">Claude Code</span><span className="rev"><i className="led" />atlas, over MCP</span></div>
                <div className="t-b">
                  {lines.map((line, index) => <div key={`${line.kind}-${index}`}>
                    {line.kind === "prompt" && <><span className="pr">&gt; </span>{line.text}</>}
                    {line.kind === "call" && <span className="call"><i /><span>atlas <b>chart</b>  verb: write  operations: addRows</span></span>}
                    {line.kind === "res" && <span className="res">  ⎿ {line.text}</span>}
                    {line.kind === "exit" && <><span className="pr">&gt; </span>{line.text}</>}
                    {line.kind === "closed" && <span className="res">{line.text}</span>}
                    {caret && index === lines.length - 1 && <span className="caret" />}
                  </div>)}
                </div>
              </>
              : <div dangerouslySetInnerHTML={{ __html: sheetBody(sheet.kind!) }} />}
          </article>;
        })}
        <div className={`cur${cursor.on ? " on" : ""}`} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, transition: cursor.instant ? "none" : undefined }}>
          <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5v15.2l4.2-3.6 2.7 5.6 2.5-1.2-2.7-5.5H14z" fill="#FF4D1C" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          <span>Mara</span>
        </div>
      </div>
    </div>
    <div className="stagebar">
      <ol className="steps">
        {["Claude Code appends the hot-test row over MCP.", "The chart, the report and the story follow. The same workspace also holds diagrams and the other asset types.", "The chat closes. The assets stay yours.", "Mara picks up the diagram in the editor. Same workspace, same history."].map((text, index) =>
          <li key={text} className={step > index + 1 || step > 4 ? "done" : step === index + 1 ? "on" : ""}><b>0{index + 1}</b>{text}</li>)}
      </ol>
      <div className="ctl">
        <div className="seg" role="group" aria-label="Workspace revision">
          <button type="button" aria-pressed={rev.chart === 6} onClick={() => settle(6)}>rev 6</button>
          <button type="button" aria-pressed={rev.chart === 7} onClick={() => settle(7)}>rev 7</button>
        </div>
        <button type="button" className="replay" onClick={() => void play()}>Replay</button>
      </div>
    </div>
    <p className="note">Sample workspace with fictional data. The desk shows a chart, a diagram, a document and a story linked together. Drag any sheet: the links hold.</p>
  </>;
}
