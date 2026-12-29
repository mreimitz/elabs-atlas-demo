/**
 * Atlas Sites, a design mockup. One page, eight screens and a bare site view, all on hash
 * routes so that every state the mockup can show has an address.
 */
import { lazy, Suspense, type ReactNode } from "react";
import { Toaster, TooltipProvider } from "@elabs-ai/components-ui";
import { MockupBar, Sidebar } from "./shell";
import { MockProvider, useRoute, type Route } from "./state";
import { OverviewScreen } from "./screens/overview";
import { BareSite, SiteScreen } from "./screens/site-view";

const LibraryScreen = lazy(() => import("./screens/library"));
const EditorScreen = lazy(() => import("./screens/editor"));
const ReviewScreen = lazy(() => import("./screens/review"));
const PublishScreen = lazy(() => import("./screens/publish"));
const ConnectScreen = lazy(() => import("./screens/connect"));
const DashboardScreen = lazy(() => import("./screens/dashboard"));

function screenFor(route: Route): ReactNode {
  switch (route.screen) {
    case "overview":
      return <OverviewScreen />;
    case "sites":
      return <SiteScreen site={route.site} />;
    case "assets":
      return <LibraryScreen asset={route.asset} />;
    case "editor":
      return <EditorScreen site={route.site} />;
    case "review":
      return <ReviewScreen />;
    case "publish":
      return <PublishScreen site={route.site} />;
    case "connect":
      return <ConnectScreen />;
    case "dashboard":
      return <DashboardScreen />;
    case "view":
      return null;
  }
}

function Frame() {
  const route = useRoute();
  if (route.screen === "view") {
    return (
      <div className="flex h-dvh flex-col bg-background text-foreground">
        <MockupBar route={route} bare />
        <BareSite site={route.site} />
      </div>
    );
  }
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <MockupBar route={route} />
      <div className="flex min-h-0 flex-1">
        <Sidebar route={route} />
        <main id="main" className="min-h-0 min-w-0 flex-1" key={route.screen}>
          <Suspense fallback={<div className="h-full" aria-busy="true" />}>{screenFor(route)}</Suspense>
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <MockProvider>
      <TooltipProvider>
        <Frame />
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </MockProvider>
  );
}
