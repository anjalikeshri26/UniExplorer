import { BODY_MAP } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";
import { startAmbient, stopAmbient } from "../../audio/ambient";
import { Icon } from "./Icon";

/** Brand, breadcrumb trail and quick actions. */
export function TopBar() {
  const mode = useExplorer((s) => s.mode);
  const focusId = useExplorer((s) => s.focusId);
  const audioOn = useExplorer((s) => s.audioOn);
  const toggleAudio = useExplorer((s) => s.toggleAudio);
  const setSearchOpen = useExplorer((s) => s.setSearchOpen);
  const goToGalaxy = useExplorer((s) => s.goToGalaxy);
  const focus = useExplorer((s) => s.focus);
  const navOpen = useExplorer((s) => s.navOpen);
  const setNavOpen = useExplorer((s) => s.setNavOpen);

  const body = focusId ? BODY_MAP[focusId] : null;
  const parent = body?.parent ? BODY_MAP[body.parent] : null;

  const crumbs: { label: string; onClick?: () => void }[] = [{ label: "Milky Way", onClick: goToGalaxy }];
  if (mode === "solar") {
    crumbs.push({ label: "Solar System", onClick: () => focus(null) });
    if (parent) crumbs.push({ label: parent.name, onClick: () => focus(parent.id) });
    if (body && body.category !== "galaxy") crumbs.push({ label: body.name });
  }

  return (
    <header className="topbar">
      <button className="icon-btn nav-toggle" onClick={() => setNavOpen(!navOpen)} aria-label="Toggle navigator">
        <Icon name="menu" />
      </button>
      <div className="brand">
        <span className="brand-mark" />
        <span className="brand-name">UNI<b>EXPLORER</b></span>
      </div>
      <nav className="crumbs" aria-label="Location">
        {crumbs.map((c, i) => (
          <span key={c.label} className="crumb">
            {i > 0 && <span className="sep">›</span>}
            {c.onClick && i < crumbs.length - 1 ? <button onClick={c.onClick}>{c.label}</button> : <em>{c.label}</em>}
          </span>
        ))}
      </nav>
      <div className="top-actions">
        <button className="search-btn" onClick={() => setSearchOpen(true)}>
          <Icon name="search" />
          <span>Search the universe</span>
          <kbd>⌘K</kbd>
        </button>
        <button
          className={`icon-btn ${audioOn ? "on" : ""}`}
          aria-label="Toggle sound"
          onClick={() => {
            if (audioOn) stopAmbient();
            else startAmbient();
            toggleAudio();
          }}
        >
          <Icon name={audioOn ? "sound" : "mute"} />
        </button>
      </div>
    </header>
  );
}
