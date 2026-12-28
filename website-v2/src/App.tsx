import { Hero } from "./Hero";
import { Header, Footer } from "./SiteChrome";
import { GraveyardBand, GuestBand, LedgeBand, MechanismBand, OpenFilesBand } from "./HomeBands";
import "./drawing-office.css";

export function App() {
  return <div className="drawing-office">
    <a href="#main" className="skip-link">Skip to content</a>
    <div id="top" />
    <Header />
    <main id="main">
      <Hero />
      <GraveyardBand />
      <MechanismBand />
      <GuestBand />
      <LedgeBand />
      <OpenFilesBand />
    </main>
    <Footer />
  </div>;
}
