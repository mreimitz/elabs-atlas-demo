import { useState } from "react";

export function CopyButton({ text, label, track }: { text: string; label: string; track: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return <button type="button" className="copy" data-track={track} data-track-label={label} onClick={() => void copy()}>
    {copied ? "Copied" : "Copy"}
  </button>;
}
