import { links } from "./content";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  /** A phrase of the answer that is shown as a link. The wording stays the same with or without it. */
  link?: { text: string; href: string };
};

/** The visible FAQ and the FAQPage structured data both read this list, so their wording cannot differ. */
export const faq: FaqItem[] = [
  {
    id: "faq-what-is-atlas",
    question: "What is Atlas?",
    answer: "Atlas by Elabs AI is an open-source, self-hosted workspace. People and MCP-compatible AI assistants create, edit, share, review and publish diagrams, charts, illustrations, whiteboards, documents and stories. User tables, linked tables, workbooks, forms and polls, and design systems as folder assets are on the Atlas roadmap and are not available in this release. Atlas does not call a model and does not need a model API key.",
  },
  {
    id: "faq-assistants",
    question: "Which AI assistants work with Atlas?",
    answer: "MCP clients that support a static bearer header. Claude Code is verified. Other MCP clients can connect when they send that header. Clients that only support OAuth discovery cannot connect directly. Connection steps are in the Get started guide.",
    link: { text: "Get started guide", href: `${links.getStarted}#connect` },
  },
  {
    id: "faq-notion-miro",
    question: "How is Atlas different from Notion or Miro?",
    answer: "Notion and Miro are collaborative documents and boards. Atlas is a self-hosted workspace of independently governed assets with structured source, MCP access and publication history. A document, story or whiteboard can reference the same diagram or chart. Live views follow the latest readable source. Saved views keep their recorded revision until an editor refreshes the pins and publishes.",
  },
  {
    id: "faq-free-self-hosted",
    question: "Is Atlas free and self-hosted?",
    answer: "Yes. Atlas is Apache 2.0 licensed. You can run the release candidate on Docker Desktop, or self-host a team workspace. The hosted demo at this address is invitation-only.",
  },
  {
    id: "faq-export",
    question: "What formats can I export?",
    answer: "Structured source, including YAML. Supported published views export as self-contained HTML, SVG or PNG.",
  },
  {
    id: "faq-without-ai",
    question: "Does Atlas work without an AI assistant?",
    answer: "Yes. People can author visually, and assistants are optional MCP clients. The public examples need no account.",
  },
];
