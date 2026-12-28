import { BASE } from "./base";

/** Registration marks echo the ruled sheet in Atlas Home and sign-in. */
function RegistrationTarget({ className }: { className: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1">
    <circle cx="18" cy="18" r="8.5" />
    <circle cx="18" cy="18" r="2.5" />
    <path d="M18 0v11m0 14v11M0 18h11m14 0h11" />
  </svg>;
}

/** The plotted sheet's frame and rulers sit outside the reading area. */
export function DraftingSheet({ className = "" }: { className?: string }) {
  return <div className={`drafting-sheet ${className}`} aria-hidden="true">
    <div className="drafting-sheet-rule">
      <span className="drafting-ruler-x" />
      <span className="drafting-ruler-y" />
      <RegistrationTarget className="drafting-register drafting-register-start" />
      <RegistrationTarget className="drafting-register drafting-register-end" />
    </div>
  </div>;
}

/** The genuine Atlas sign-in blueprint, reused as static illustration. */
export function AtlasArchitectureBlueprint() {
  return <figure className="closing-blueprint blueprint-paper">
    <picture>
      <source media="(max-width: 560px)" srcSet={`${BASE}assets/brand/atlas-blueprint-detail.svg`} />
      <img src={`${BASE}assets/brand/atlas-blueprint.svg`} alt="Atlas blueprint of YAML compiling into an architecture linking sources, an engine, apps and people." loading="eager" width="520" height="400" />
    </picture>
  </figure>;
}
