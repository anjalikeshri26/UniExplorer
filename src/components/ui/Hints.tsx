import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExplorer } from "../../store/useExplorer";
import { Icon } from "./Icon";

const SHORTCUTS: [string, string][] = [
  ["Drag", "Look around 360°"],
  ["Scroll", "Zoom in / out"],
  ["Right-drag", "Pan"],
  ["Click", "Fly to any object"],
  ["1 – 9", "Planets & Pluto"],
  ["S", "The Sun"],
  ["G", "Milky Way view"],
  ["Esc", "System overview"],
  ["Space", "Pause time"],
  ["[  ]", "Slower / faster"],
  ["O / L", "Orbits / labels"],
  ["⌘K or /", "Search"],
];

export function Hints() {
  const mode = useExplorer((s) => s.mode);
  const [toast, setToast] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (mode === "galaxy" || mode === "solar") {
      setToast(true);
      const id = setTimeout(() => setToast(false), 6000);
      return () => clearTimeout(id);
    }
  }, [mode]);

  if (mode === "intro") return null;

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast glass" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
            {mode === "galaxy"
              ? "You are outside the Milky Way. Click the glowing marker to warp to our Solar System."
              : "Welcome to the Solar System. Click any planet, moon, comet or star to fly there."}
          </motion.div>
        )}
      </AnimatePresence>
      <button className="icon-btn help-btn glass" onClick={() => setOpen((v) => !v)} aria-label="Keyboard shortcuts">
        <Icon name="keyboard" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="shortcuts glass" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
            <h4>Controls</h4>
            <dl>
              {SHORTCUTS.map(([k, v]) => (
                <div key={k}>
                  <dt><kbd>{k}</kbd></dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
