import type { ReactNode } from "react";

export function CropMarks() {
  return <span className="do-crops" aria-hidden="true"><i /><i /><i /><i /></span>;
}

export function TitleBlock({
  name, kind, revision, author, refresh, expanded, listing, onToggle,
}: {
  name: string;
  kind: string;
  revision: string;
  author: string;
  refresh?: boolean;
  expanded?: boolean;
  listing?: string[];
  onToggle?: () => void;
}) {
  const body = <>
    <span><em>name</em><b>{name}</b></span>
    <span><em>kind</em><b>{kind}</b></span>
    <span><em>rev</em><b>{revision}</b></span>
    <span><em>by</em><b>{author}</b></span>
    {refresh && <span className="do-refresh" data-redline="true">refresh available</span>}
    {expanded && listing && <span className="do-listing">{listing.map(file => <code key={file}>{file}</code>)}</span>}
  </>;
  if (!onToggle) return <div className="do-titleblock">{body}</div>;
  return <button type="button" className="do-titleblock" onClick={onToggle} aria-pressed={expanded} aria-label={`${name} title block, ${expanded ? "showing source" : "showing sheet"}`}>
    {body}
  </button>;
}

export function Sheet({
  id, className, children, title, yaml, flipped, onFlip, live,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  title: ReactNode;
  yaml?: string;
  flipped?: boolean;
  onFlip?: () => void;
  live?: boolean;
}) {
  return <article id={id} className={`do-sheet${className ? ` ${className}` : ""}`} data-live={live || undefined} data-flipped={flipped || undefined}>
    <CropMarks />
    <div className="do-sheet-face">
      {flipped && yaml ? <pre className="do-yaml">{yaml}</pre> : children}
    </div>
    {title}
  </article>;
}
