import { AnimatePresence, motion } from "framer-motion";
import { BODY_MAP, CATEGORY_LABELS, moonsOf } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";
import { Icon } from "./Icon";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] } },
};

/** Right-hand panel with facts and figures about the focused object. */
export function InfoPanel() {
  const focusId = useExplorer((s) => s.focusId);
  const mode = useExplorer((s) => s.mode);
  const focus = useExplorer((s) => s.focus);
  const warpToSolar = useExplorer((s) => s.warpToSolar);
  const warping = useExplorer((s) => s.warping);
  const body = focusId ? BODY_MAP[focusId] : null;
  const show = !!body && mode !== "intro" && !warping;
  const moons = body ? moonsOf(body.id) : [];
  const parent = body?.parent ? BODY_MAP[body.parent] : null;

  return (
    <AnimatePresence mode="wait">
      {show && body && (
        <motion.aside
          key={body.id}
          className="info glass"
          style={{ ["--accent" as string]: body.color }}
          initial={{ x: 60, opacity: 0, filter: "blur(8px)" }}
          animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ x: 60, opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <button className="icon-btn info-close" aria-label="Close" onClick={() => focus(null)}>
            <Icon name="close" />
          </button>
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.span variants={item} className="info-cat">
              {CATEGORY_LABELS[body.category]}
              {parent && ` · orbits ${parent.name}`}
            </motion.span>
            <motion.h2 variants={item} className="info-title">{body.name}</motion.h2>
            <motion.p variants={item} className="info-tag">{body.tagline}</motion.p>
            <motion.p variants={item} className="info-desc">{body.description}</motion.p>

            <motion.div variants={item} className="stats">
              {body.stats.map((s) => (
                <div key={s.label} className="stat">
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </motion.div>

            <motion.div variants={item} className="facts">
              <h4>Did you know?</h4>
              <ul>
                {body.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </motion.div>

            {moons.length > 0 && (
              <motion.div variants={item} className="moons">
                <h4>Visit its moons</h4>
                <div className="chips">
                  {moons.map((m) => (
                    <button key={m.id} className="chip" style={{ ["--accent" as string]: m.color }} onClick={() => focus(m.id)}>
                      {m.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div variants={item} className="info-actions">
              {mode === "galaxy" ? (
                <button className="btn-primary" onClick={warpToSolar}>
                  <span>Travel to the Solar System</span>
                  <Icon name="chevron" />
                </button>
              ) : (
                <>
                  {parent && (
                    <button className="btn-ghost" onClick={() => focus(parent.id)}>
                      Back to {parent.name}
                    </button>
                  )}
                  <button className="btn-ghost" onClick={() => focus(null)}>
                    <Icon name="home" size={16} /> System overview
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
