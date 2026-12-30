import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExplorer } from "../../store/useExplorer";
import { preloadTextures } from "../../three/preload";
import { startAmbient } from "../../audio/ambient";

const TITLE = "UNIEXPLORER";

/** Opening title screen + loading progress while worlds are generated. */
export function Intro() {
  const mode = useExplorer((s) => s.mode);
  const loaded = useExplorer((s) => s.loaded);
  const setLoaded = useExplorer((s) => s.setLoaded);
  const begin = useExplorer((s) => s.begin);
  const toggleAudio = useExplorer((s) => s.toggleAudio);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("Igniting stars");

  useEffect(() => {
    // Let the title animation play before the heavy texture generation starts.
    const id = setTimeout(() => {
      preloadTextures((p, l) => {
        setProgress(p);
        setLabel(l);
      }).then(setLoaded);
    }, 1800);
    return () => clearTimeout(id);
  }, [setLoaded]);

  const start = (withSound: boolean) => {
    if (withSound) {
      startAmbient();
      toggleAudio();
    }
    begin();
  };

  return (
    <AnimatePresence>
      {mode === "intro" && (
        <motion.div
          className="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08, filter: "blur(12px)" }}
          transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
        >
          <motion.p
            className="intro-kicker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 1 }}
          >
            An interactive journey through space
          </motion.p>
          <h1 className="intro-title" aria-label={TITLE}>
            {TITLE.split("").map((ch, i) => (
              <span key={i} className="intro-letter" style={{ animationDelay: `${0.4 + i * 0.07}s` }}>
                {ch}
              </span>
            ))}
          </h1>
          <motion.p
            className="intro-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 1.2 }}
          >
            From the spiral arms of the Milky Way to the boiling surface of the Sun,
            <br />
            every planet, moon, comet and meteor — in full 360°.
          </motion.p>

          <motion.div className="intro-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8 }}>
            {!loaded ? (
              <div className="loader">
                <div className="loader-bar">
                  <motion.div className="loader-fill" animate={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <span>{label}… {Math.round(progress * 100)}%</span>
              </div>
            ) : (
              <>
                <button className="btn-primary" onClick={() => start(true)}>
                  <span>Begin the Journey</span>
                  <svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button className="btn-ghost" onClick={() => start(false)}>Start without sound</button>
              </>
            )}
          </motion.div>
          <motion.p className="intro-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 2.4 }}>
            Best with headphones · Drag to look around · Scroll to zoom
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
