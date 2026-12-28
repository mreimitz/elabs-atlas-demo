import { Header, Footer } from "./SiteChrome";
import { FableHome } from "./FableHome";
import "./fable.css";

export function App() {
  return <div className="fable">
    <a href="#main" className="skip-link">Skip to content</a>
    <div id="top" />
    <Header />
    <main id="main">
      <FableHome />
    </main>
    <Footer />
  </div>;
}
