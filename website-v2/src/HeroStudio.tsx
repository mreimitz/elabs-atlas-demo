import "./hero-studio.css";

const temperatures = ["−15°C", "−5°C", "5°C", "15°C", "+25°C"] as const;

/** One architectural Atlas Studio canvas: a living readiness document with embedded diagram and chart. */
export function HeroStudio() {
  return <figure className="hero-studio">
    <div className="hero-studio-stage">
      <div className="hero-studio-window" data-theme="dark">
        <header className="hero-studio-chrome">
          <span className="hero-studio-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="hero-studio-title">Atlas Studio</span>
          <span className="hero-studio-path">first-light / readiness-report</span>
          <span className="hero-studio-badge">Document · v2</span>
        </header>
        <div className="hero-studio-canvas">
          <article className="hero-studio-doc" data-theme="light" aria-labelledby="hero-studio-doc-title">
            <p className="hero-studio-kicker">FIRST LIGHT · READINESS BRIEF</p>
            <h2 id="hero-studio-doc-title">2-second exposure qualifies</h2>
            <p className="hero-studio-narrative">All five thermal runs pass the ≥114 frame threshold. Embedded figures stay live-linked to their source.</p>
            <div className="hero-studio-figures">
              <figure className="hero-studio-figure">
                <figcaption><span>DIAGRAM · LIVE</span><i aria-hidden="true" /></figcaption>
                <div className="hero-studio-flow" role="img" aria-label="Imaging pipeline from Imaging to Calibrate to Quality gate to Publish">
                  <span>Imaging</span>
                  <i aria-hidden="true" />
                  <span>Calibrate</span>
                  <i aria-hidden="true" />
                  <span data-live="true">Quality gate</span>
                  <i aria-hidden="true" />
                  <span>Publish</span>
                </div>
              </figure>
              <figure className="hero-studio-figure">
                <figcaption><span>CHART · LIVE</span><i aria-hidden="true" /></figcaption>
                <div className="hero-studio-pass" role="img" aria-label="Thermal summary: 5 of 5 temperatures passed at 2 seconds, from −15°C to +25°C">
                  <p><strong>5/5</strong> passed at 2 s</p>
                  <ul>
                    {temperatures.map(temp => <li key={temp}><span>{temp}</span><b aria-hidden="true" /></li>)}
                  </ul>
                </div>
              </figure>
            </div>
          </article>
        </div>
        <footer className="hero-studio-footer">
          <p className="hero-studio-command"><span>claude</span> → atlas.publish("readiness-report")</p>
          <p className="hero-studio-synced">Diagram · Chart · Story synced</p>
        </footer>
      </div>
    </div>
    <figcaption>One shared asset. Many reusable views.</figcaption>
  </figure>;
}
