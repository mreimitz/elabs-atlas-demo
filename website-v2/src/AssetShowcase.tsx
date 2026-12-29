import { assetTiles } from "./asset-range";

export function NativePreview({ kind }: { kind: "table" | "linked" | "form" | "workbook" | "design" }) {
  if (kind === "table") return <div className="range-native" aria-hidden="true">
    <table>
      <thead><tr><th>Order</th><th>Days</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>A-104</td><td>4</td><td>Open</td></tr>
        <tr><td>A-105</td><td>2</td><td>Delivered</td></tr>
        <tr><td>A-106</td><td>7</td><td>Paid</td></tr>
      </tbody>
    </table>
  </div>;
  if (kind === "linked") return <div className="range-native range-linked" aria-hidden="true">
    <p>Suppliers</p>
    <span>Alder</span>
    <span>North quay</span>
    <p>Orders</p>
    <span>A-104 → Alder</span>
    <span>A-105 → North quay</span>
  </div>;
  if (kind === "workbook") return <div className="range-native range-linked" aria-hidden="true">
    <p>Workbook</p>
    <span>Suppliers</span>
    <span>Orders</span>
    <span>Shared status list</span>
  </div>;
  if (kind === "design") return <div className="range-native range-linked" aria-hidden="true">
    <p>Design system</p>
    <span>Folder default</span>
    <span>Nearest system</span>
    <span>Workspace default</span>
  </div>;
  return <div className="range-native range-form" aria-hidden="true">
    <p>Report an open point</p>
    <label>Point<input readOnly value="Seal check" /></label>
    <label>Area<input readOnly value="Dock 2" /></label>
    <label>Supplier<input readOnly value="Alder" /></label>
  </div>;
}

export function AssetShowcase() {
  return <section className="band range" id="asset-range" aria-labelledby="range-heading">
    <div className="wrap">
      <div className="range-top">
        <h2 id="range-heading">Every asset your assistant makes.</h2>
        <p className="lede">Diagrams, charts, documents, illustrations, stories and whiteboards are in this release. Tables, linked tables, workbooks, forms and polls, and design systems are on the roadmap and are marked as planned.</p>
      </div>
      <p className="scroll-hint">Swipe sideways to see every asset type.</p>
      <ul className="range-rail">
        {assetTiles.map(tile => <li key={tile.id} data-asset-tile={tile.id} data-planned={tile.planned ? "true" : undefined} className={tile.planned ? "planned" : undefined}>
          <figure>
            {tile.native ? <NativePreview kind={tile.native} /> : <img src={tile.preview} alt={tile.previewAlt} />}
            <figcaption>
              <b>{tile.name}{tile.planned && <em>On the roadmap</em>}</b>
              <span>{tile.line}</span>
              {tile.status && <small>{tile.status}</small>}
            </figcaption>
          </figure>
        </li>)}
      </ul>
    </div>
  </section>;
}
