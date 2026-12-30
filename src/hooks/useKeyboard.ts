import { useEffect } from "react";
import { PLANETS } from "../data/bodies";
import { useExplorer } from "../store/useExplorer";

const SPEEDS = [0, 1 / 24, 1, 7, 30, 365];

/** Global keyboard shortcuts. */
export function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useExplorer.getState();
      if (s.mode === "intro") return;
      if (s.exploreOpen) {
        if (e.key === "Escape") s.setExploreOpen(false);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        s.setSearchOpen(!s.searchOpen);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (s.searchOpen || e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key) {
        case "Escape":
          if (s.mode === "solar") s.focus(null);
          break;
        case " ":
          e.preventDefault();
          s.togglePause();
          break;
        case "/":
          e.preventDefault();
          s.setSearchOpen(true);
          break;
        case "g":
        case "G":
          s.goToGalaxy();
          break;
        case "s":
        case "S":
          s.focus("sun");
          break;
        case "l":
        case "L":
          s.toggleLabels();
          break;
        case "o":
        case "O":
          s.toggleOrbits();
          break;
        case "[": {
          const i = SPEEDS.findIndex((v) => v >= s.speed);
          s.setSpeed(SPEEDS[Math.max(1, i - 1)]);
          break;
        }
        case "]": {
          const i = SPEEDS.findIndex((v) => v >= s.speed);
          s.setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, i + 1)]);
          break;
        }
        default:
          if (/^[1-8]$/.test(e.key)) s.focus(PLANETS[Number(e.key) - 1].id);
          if (e.key === "9") s.focus("pluto");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
