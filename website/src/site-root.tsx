import { StrictMode, type ReactNode } from "react";
import { ThemeProvider } from "@elabs-ai/components-tokens";

/** Identical theme and component structure in the static and browser renders. */
export function SiteRoot({ children }: { children: ReactNode }) {
  return <StrictMode>
    <ThemeProvider defaultTheme="light" allowedThemes={["light"]} storageKey={null}>
      {children}
    </ThemeProvider>
  </StrictMode>;
}
