import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { WorkflowFilmArt } from "./WorkflowFilmArt";
import { links } from "./content";
import "./workflow-film.css";

type ChapterIndex = 0 | 1 | 2 | 3 | 4;
const chapters = [
  {
    label: "Create", start: 0, duration: 6,
    title: "Start with an idea.",
    narration: "Tell your AI assistant what you need. Atlas turns it into editable, reusable assets in your workspace.",
    context: "The checkout team creates a payment-flow diagram and a recovery-test chart.",
  },
  {
    label: "Publish & share", start: 6, duration: 6,
    title: "Give the work a home.",
    narration: "Review, publish and share the assets with your team. Each keeps its own identity, source and revision history.",
    context: "The approved routing diagram and test chart are ready for the launch team to use.",
  },
  {
    label: "Reuse & present", start: 12, duration: 8,
    title: "Build on what you know.",
    narration: "Reference the same assets in a designed report and interactive story. Present the flow, take a detour into the detail, then return.",
    context: "Both deliverables use the same architecture and evidence, including an optional detour into outage results.",
  },
  {
    label: "Update", start: 20, duration: 7,
    title: "Change it once.",
    narration: "A second assistant adds a backup route. Publish the reviewed change and both live references follow the updated source.",
    context: "The diagram becomes revision 2 in the report figure and the story scene. Saved views retain their recorded revision.",
  },
  {
    label: "Own your work", start: 27, duration: 5,
    title: "Your assets stay yours.",
    narration: "Your team and your next compatible assistant can work with the same library. The knowledge lives in Atlas.",
    context: "The chart, diagram, report and story are independent, shareable assets in the workspace you own.",
  },
] as const;
const duration = 32;

function formatTime(seconds: number) {
  return `0:${String(Math.floor(seconds)).padStart(2, "0")}`;
}

function currentChapter(elapsed: number): ChapterIndex {
  for (let index = chapters.length - 1; index >= 0; index--) {
    if (elapsed >= chapters[index].start) return index as ChapterIndex;
  }
  return 0;
}

export function WorkflowFilm() {
  const [elapsed, setElapsed] = useState(0);
  const [playRequested, setPlayRequested] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const time = useRef(0);
  const intention = useRef<"auto" | "play" | "pause">("auto");
  const stage = useRef<HTMLDivElement>(null);
  const chapter = currentChapter(elapsed);
  const active = chapters[chapter];
  const finished = elapsed >= duration;
  const progress = elapsed === 0 && !playRequested ? .88 : Math.min(1, (elapsed - active.start) / active.duration);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      if (preference.matches) {
        if (intention.current === "play") intention.current = "pause";
        setPlayRequested(false);
      } else if (intention.current === "auto") setPlayRequested(true);
    };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const element = stage.current;
    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => {
      const entry = entries[0];
      setInView(entry.isIntersecting && entry.intersectionRatio >= .25);
    }, { threshold: [0, .25] }) : undefined;
    if (element && observer) observer.observe(element);
    else setInView(true);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  // Playback only advances while the film is visible. The time reference also
  // makes seeking and resuming independent of how often React paints a frame.
  useEffect(() => {
    if (!playRequested || !inView || !pageVisible) return;
    let frame = 0;
    let previous: number | undefined;
    let lastPaint = 0;
    const tick = (now: number) => {
      if (previous !== undefined) time.current = Math.min(duration, time.current + Math.min((now - previous) / 1000, .1));
      previous = now;
      if (now - lastPaint >= 33 || time.current === duration) {
        setElapsed(time.current);
        lastPaint = now;
      }
      if (time.current >= duration) {
        intention.current = "pause";
        setPlayRequested(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playRequested, inView, pageVisible]);

  function seek(value: number) {
    const clamped = Math.max(0, Math.min(duration, value));
    time.current = clamped;
    setElapsed(clamped);
    if (clamped === duration) { intention.current = "pause"; setPlayRequested(false); }
  }

  function togglePlayback() {
    if (playRequested && !finished) {
      intention.current = "pause";
      setPlayRequested(false);
    } else {
      if (finished) seek(0);
      intention.current = "play";
      setPlayRequested(true);
    }
  }

  function jumpToChapter(index: ChapterIndex) {
    const target = chapters[index];
    // A chapter selected while paused opens on a complete, readable drawing.
    seek(target.start + (playRequested ? 0 : target.duration * .88));
  }

  const buttonLabel = finished ? "Replay workflow film" : playRequested ? "Pause workflow film" : "Play workflow film";
  const PlaybackIcon = finished ? RotateCcw : playRequested ? Pause : Play;

  return <section id="how-it-works" className="workflow-film-section" data-theme="dark" aria-labelledby="workflow-film-heading">
    <div className="page-width workflow-film-inner">
      <div className="workflow-film-heading">
        <div><h2 id="workflow-film-heading">From idea to <span>connected work.</span></h2><p>See how people and AI create, publish, share and build on the same assets in Atlas.</p></div>
        <p className="workflow-film-duration">32-second illustrated workflow<br/><span>Watch, or jump to any chapter.</span></p>
      </div>
      <figure className="workflow-film-player" aria-label="Illustrated Atlas workflow film">
        <div className="workflow-film-stage" ref={stage} data-theme="light" data-chapter={chapter}>
          <div className="workflow-film-scene-copy" key={`copy-${chapter}`}>
            <div className="workflow-film-chapter-label"><span aria-hidden="true"/>{active.label}</div>
            <h3>{active.title}</h3>
            <p>{active.narration}</p>
            <div className="workflow-film-context">{active.context}</div>
          </div>
          <div className="workflow-film-art"><WorkflowFilmArt chapter={chapter} progress={progress}/></div>
        </div>
        <div className="workflow-film-controls">
          <Button variant="ghost" size="icon" className="workflow-film-play" onClick={togglePlayback} type="button" aria-label={buttonLabel} title={buttonLabel}><PlaybackIcon size={21} aria-hidden="true"/></Button>
          <span className="workflow-film-time" aria-hidden="true">{formatTime(elapsed)} / {formatTime(duration)}</span>
          <input type="range" min={0} max={duration} step={.05} value={elapsed} onChange={event => seek(Number(event.currentTarget.value))} aria-label="Seek through illustrated workflow" aria-valuetext={`${formatTime(elapsed)} of ${formatTime(duration)}, ${active.label}`} className="workflow-film-seek" style={{ backgroundSize: `${elapsed / duration * 100}% 100%` }}/>
          <div className="workflow-film-chapters" role="group" aria-label="Workflow film chapters">{chapters.map((item, index) => <button className="workflow-film-chapter focus-ring" key={item.label} type="button" aria-pressed={chapter === index} onClick={() => jumpToChapter(index as ChapterIndex)}><span className="workflow-film-chapter-line" aria-hidden="true"><span style={{ width: `${Math.min(1, Math.max(0, (elapsed - item.start) / item.duration)) * 100}%` }}/></span>{item.label}</button>)}</div>
        </div>
        <figcaption className="workflow-film-caption"><span>Illustrated with fictional checkout examples and native Atlas asset renderings.</span><details><summary>Read the workflow</summary><ol>{chapters.map(item => <li key={item.label}><strong>{item.title}</strong> {item.narration} {item.context}</li>)}</ol></details></figcaption>
      </figure>
      <div className="workflow-film-next"><div><strong>Now try it yourself.</strong><p>Build the same assets, explore a story detour and publish an update to see the live references change together.</p></div><div><Button size="lg" asChild><a href="#live-workflow">Try the connected workflow <ArrowDown size={19}/></a></Button><Button variant="outline" size="lg" asChild><a href={links.examples}>Explore examples <ArrowUpRight size={17}/></a></Button></div></div>
    </div>
  </section>;
}
