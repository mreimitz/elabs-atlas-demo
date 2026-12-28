import { links } from "./content";

const movedSections = ["#assets", "#live-workflow", "#shared-asset"];

/**
 * The asset gallery, the checkout workshop and the First Light tour moved from the homepage to
 * the examples page. Links people already shared (`?asset=tables#assets`,
 * `?tour=briefing#shared-asset`) lead there with their query and anchor.
 */
export function movedToExamples({ search, hash }: { search: string; hash: string }): string | undefined {
  const query = new URLSearchParams(search);
  if (!movedSections.includes(hash) && !query.has("asset") && !query.has("tour")) return undefined;
  const anchor = hash || (query.has("tour") ? "#shared-asset" : "#assets");
  return `${links.examples}${search}${anchor}`;
}
