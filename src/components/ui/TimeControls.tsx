import { useEffect, useState } from "react";
import { simDate } from "../../three/sim";
import { useExplorer } from "../../store/useExplorer";
import { Icon } from "./Icon";

const SPEEDS = [
  { v: 1 / 24, label: "1 hr/s" },
  { v: 1, label: "1 day/s" },
  { v: 7, label: "1 wk/s" },
  { v: 30, label: "1 mo/s" },
  { v: 365, label: "1 yr/s" },
];

/** Simulation date, play/pause, time-warp and display toggles. */
export function TimeControls() {
  const mode = useExplorer((s) => s.mode);
  const speed = useExplorer((s) => s.speed);
  const paused = useExplorer((s) => s.paused);
  const setSpeed = useExplorer((s) => s.setSpeed);
  const togglePause = useExplorer((s) => s.togglePause);
  const showOrbits = useExplorer((s) => s.showOrbits);
  const showLabels = useExplorer((s) => s.showLabels);
  const toggleOrbits = useExplorer((s) => s.toggleOrbits);
  const toggleLabels = useExplorer((s) => s.toggleLabels);
  const [date, setDate] = useState(simDate());

  useEffect(() => {
    const id = setInterval(() => setDate(simDate()), 120);
    return () => clearInterval(id);
  }, []);

  if (mode !== "solar") return null;

  return (
    <div className="timebar glass">
      <div className="date">
        <small>Simulation date</small>
        <strong>
          {date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
        </strong>
      </div>
      <button className="icon-btn play" onClick={togglePause} aria-label={paused ? "Play" : "Pause"}>
        <Icon name={paused ? "play" : "pause"} />
      </button>
      <div className="speeds" role="group" aria-label="Time speed">
        {SPEEDS.map((s) => (
          <button key={s.label} className={!paused && Math.abs(speed - s.v) < 1e-6 ? "active" : ""} onClick={() => setSpeed(s.v)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="toggles">
        <button className={`icon-btn ${showOrbits ? "on" : ""}`} onClick={toggleOrbits} aria-label="Toggle orbits" title="Orbits (O)">
          <Icon name="orbit" />
        </button>
        <button className={`icon-btn ${showLabels ? "on" : ""}`} onClick={toggleLabels} aria-label="Toggle labels" title="Labels (L)">
          <Icon name="tag" />
        </button>
      </div>
    </div>
  );
}
