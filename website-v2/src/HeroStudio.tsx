import { ThermalChart } from "./MissionChart";
import "./hero-studio.css";

/** One architectural Atlas Studio canvas: the live camera chart, two synced views, and a quiet MCP command. */
export function HeroStudio() {
  return <figure className="hero-studio">
    <div className="hero-studio-stage">
      <div className="hero-studio-window" data-theme="dark">
        <header className="hero-studio-chrome">
          <span className="hero-studio-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="hero-studio-title">Atlas Studio</span>
          <span className="hero-studio-file">camera-qualification</span>
        </header>
        <div className="hero-studio-canvas">
          <div className="hero-studio-chart-head">
            <p>Camera qualification</p>
            <span>Shared chart · v2</span>
          </div>
          <ThermalChart revision={2} variant="embedded" interactive={false} />
        </div>
        <div className="hero-studio-sync" aria-hidden="true">
          <span>Report · synced v2</span>
          <span>Story · synced v2</span>
        </div>
        <p className="hero-studio-command"><span>claude</span> → atlas.publish("camera-qualification")</p>
      </div>
    </div>
    <figcaption>One shared asset. Many reusable views.</figcaption>
  </figure>;
}
