import { atlasRelease, links } from "./content";
import { faq } from "./faq";
import { BASE } from "./base";

/** The production address, used when a build sets no ATLAS_PUBLIC_SITE_URL. */
const canonicalOrigin = "https://atlas.elabs-ai.com";

type PageMetadata = { route: string; title: string; description: string; origin?: string };

/** The JSON-LD graph of one public page. Title and description are the page's own meta tags. */
export function structuredData({ route, title, description, origin = canonicalOrigin }: PageMetadata) {
  const address = (path: string) => new URL(path, origin).href;
  const home = address(BASE);
  const url = address(route);
  const organizationId = `${home}#organization`;
  const softwareId = `${home}#software`;
  const organization = {
    "@type": "Organization",
    "@id": organizationId,
    name: "Elabs AI",
    url: "https://elabs-ai.com/",
    sameAs: [links.github, home],
  };

  if (route !== BASE) return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, inLanguage: "en", publisher: { "@id": organizationId }, breadcrumb: { "@id": `${url}#breadcrumb` } },
      organization,
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Atlas by Elabs AI", item: home },
          { "@type": "ListItem", position: 2, name: route === links.examples ? "Examples" : "Get started", item: url },
        ],
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": softwareId,
        name: "Atlas",
        alternateName: "Atlas by Elabs AI",
        description,
        url: home,
        downloadUrl: address(links.getStarted),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Docker, Linux, macOS, Windows",
        softwareVersion: atlasRelease.version,
        license: `${links.github}/blob/main/LICENSE`,
        codeRepository: links.github,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: { "@type": "Organization", "@id": organizationId, name: "Elabs AI" },
        author: { "@type": "Organization", "@id": organizationId, name: "Elabs AI" },
      },
      organization,
      {
        "@type": "FAQPage",
        "@id": `${home}#faq`,
        url: `${home}#faq`,
        mainEntity: faq.map(item => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}
