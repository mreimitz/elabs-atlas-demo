import { Check, Clock3, GitBranch, Image as ImageIcon, Link2 } from "lucide-react";
import { ThermalChart } from "./MissionChart";
import { example, exampleThumbnail } from "./content";
import "./mission-outputs.css";

type Revision = 1 | 2;

function QualificationConclusion({ revision }: { revision: Revision }) {
  return revision === 2
    ? <>Select a 2 s exposure. It meets the ≥114 usable-frame threshold at all five test temperatures.</>
    : <>Keep the 2 s exposure provisional. The final +25 °C result is still pending.</>;
}

function MissionFigure({ revision }: { revision: Revision }) {
  return <figure className="mission-document-figure">
    <ThermalChart revision={revision} variant="embedded" interactive={false} />
    <figcaption className="mission-document-caption">
      <span>Fig. 02 · Camera qualification matrix</span>
      <span className="mission-figure-reference"><Link2 size={14} aria-hidden="true" /> Referenced chart · v{revision}</span>
    </figcaption>
  </figure>;
}

export function MissionDocument({ revision, availableRevision, published }: { revision: Revision; availableRevision: Revision; published: boolean }) {
  const updateAvailable = availableRevision > revision;
  return <article className="mission-document" data-theme="light" aria-label="First Light mission readiness report preview">
    <header className="mission-document-masthead">
      <div><span className="mission-document-masthead-mark" aria-hidden="true" /> <strong>FIRST LIGHT</strong><span>Mission systems</span></div>
      <span>{published ? "Published report" : "Report draft"}</span>
    </header>
    <div className="mission-document-spread">
      <section className="mission-document-page mission-document-cover">
        <div className="mission-document-page-body">
          <div className="mission-document-kicker">Camera qualification · Technical briefing</div>
          <h3>Ready for<br/>first light?</h3>
          <p className="mission-document-intro">Determine the camera exposure that preserves science-quality images across the full operating temperature range.</p>
          <figure className="mission-document-payload">
            <img src={example("imaging-payload.jpg")} srcSet={`${exampleThumbnail("imaging-payload.jpg",360)} 360w, ${exampleThumbnail("imaging-payload.jpg",720)} 720w`} sizes="(max-width: 840px) 90vw, 40vw" alt="Exploded cutaway of the First Light optical payload, with the detector highlighted between the lens and frame processor." loading="lazy" />
            <figcaption className="mission-document-caption"><span>Fig. 01 · Imaging payload</span><span className="mission-figure-reference"><Link2 size={14} aria-hidden="true" /> Referenced illustration</span></figcaption>
          </figure>
          <div className="mission-document-method">
            <h4>Qualification method</h4>
            <p>Compare six exposure settings at five sensor temperatures. Each measured run contains 120 frames, with a minimum of 114 usable frames required to pass.</p>
          </div>
        </div>
        <footer className="mission-document-folio"><span>First Light / Mission readiness</span><span>01</span></footer>
      </section>
      <section className="mission-document-page mission-document-results">
        <div className="mission-document-page-body">
          <div className="mission-document-kicker">Results &amp; operating decision</div>
          <h3>{revision === 2 ? "The 2-second setting qualifies." : "One test remains."}</h3>
          <div className="mission-document-result">
            <strong>{revision === 2 ? "5/5" : "4/5"}</strong>
            <div><span className="mission-document-result-label">Temperatures passed at 2 s</span><p>{revision === 2 ? "All five temperatures tested" : "+25 °C measurement pending"}</p></div>
          </div>
          <MissionFigure revision={revision} />
          <aside className="mission-document-decision">
            <h4>{revision === 2 ? "Operating recommendation" : "Provisional recommendation"}</h4>
            <p><QualificationConclusion revision={revision} /></p>
          </aside>
          {updateAvailable && <p className="mission-document-update"><Clock3 size={15} aria-hidden="true" /> Chart revision v{availableRevision} is available. This report still refers to v{revision}.</p>}
        </div>
        <footer className="mission-document-folio"><span>Fictional mission · Chart v{revision}</span><span>02</span></footer>
      </section>
    </div>
  </article>;
}

export function MissionWhiteboard({ revision }: { revision: Revision }) {
  return <section className="mission-evidence-board" data-theme="dark" aria-label="First Light qualification review whiteboard preview">
    <header className="mission-board-header">
      <div><h3>Qualification review</h3><p>Which exposure should the camera use?</p></div>
      <span>First Light / Mission readiness</span>
    </header>
    <div className="mission-board-layout">
      <figure className="mission-board-chart">
        <figcaption className="mission-board-asset-label"><span><GitBranch size={16} aria-hidden="true" /> Camera qualification</span><span>Approved · v{revision}</span></figcaption>
        <ThermalChart revision={revision} variant="embedded" interactive={false} />
      </figure>
      <div className="mission-board-side">
        <figure className="mission-board-image">
          <figcaption className="mission-board-asset-label"><span><ImageIcon size={16} aria-hidden="true" /> Imaging payload</span><span>Illustration</span></figcaption>
          <img src={example("imaging-payload.jpg")} srcSet={`${exampleThumbnail("imaging-payload.jpg",360)} 360w, ${exampleThumbnail("imaging-payload.jpg",720)} 720w`} sizes="(max-width: 700px) 90vw, 33vw" alt="Exploded First Light optical payload with the detector highlighted." loading="lazy" />
        </figure>
        <aside className="mission-board-note">
          <div className="mission-board-note-label">{revision === 2 ? <Check size={16} aria-hidden="true" /> : <Clock3 size={16} aria-hidden="true" />} {revision === 2 ? "Decision" : "Next test"}</div>
          <h4>{revision === 2 ? "2 seconds qualifies" : "Confirm the hot run"}</h4>
          <p><QualificationConclusion revision={revision} /></p>
        </aside>
      </div>
    </div>
    <footer className="mission-board-footer"><Link2 size={16} aria-hidden="true" /> The chart tile follows the published revision of the shared asset.</footer>
  </section>;
}
