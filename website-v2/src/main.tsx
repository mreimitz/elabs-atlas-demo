import "@fontsource-variable/inter-tight";
import "./styles.css";
import "./drafting.css";
import { App } from "./App";
import { mountWebsite } from "./mount";
import { movedToExamples } from "./moved-links";

const moved = movedToExamples(window.location);
if (moved) window.location.replace(moved);
else mountWebsite(<App />);
