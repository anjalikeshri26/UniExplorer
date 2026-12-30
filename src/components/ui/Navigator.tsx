import { AnimatePresence, motion } from "framer-motion";
import { BODIES, CATEGORY_LABELS } from "../../data/bodies";
import type { Category } from "../../data/types";
import { useExplorer } from "../../store/useExplorer";

const ORDER: Category[] = ["galaxy", "star", "planet", "dwarf", "moon", "small", "region"];

/** Left-hand directory of everything you can visit. */
export function Navigator() {
  const navOpen = useExplorer((s) => s.navOpen);
  const mode = useExplorer((s) => s.mode);
  const focusId = useExplorer((s) => s.focusId);
  const focus = useExplorer((s) => s.focus);
  const hover = useExplorer((s) => s.hover);
  const setNavOpen = useExplorer((s) => s.setNavOpen);

  return (
    <AnimatePresence>
      {navOpen && mode !== "intro" && (
        <motion.aside
          className="navigator glass"
          initial={{ x: -340, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -340, opacity: 0 }}
          transition={{ type: "spring", damping: 26, stiffness: 220 }}
        >
          <div className="nav-head">
            <span>Navigator</span>
            <small>{BODIES.length} destinations</small>
          </div>
          <div className="nav-scroll">
            {ORDER.map((cat) => {
              const items = BODIES.filter((b) => b.category === cat);
              return (
                <section key={cat} className="nav-section">
                  <h3>{CATEGORY_LABELS[cat]}</h3>
                  <ul>
                    {items.map((b) => {
                      const active = focusId === b.id;
                      return (
                        <li key={b.id}>
                          <button
                            className={`nav-item ${active ? "active" : ""} ${b.parent ? "child" : ""}`}
                            style={{ ["--accent" as string]: b.color }}
                            onMouseEnter={() => hover(b.id)}
                            onMouseLeave={() => hover(null)}
                            onClick={() => {
                              focus(b.id);
                              if (window.innerWidth < 760) setNavOpen(false);
                            }}
                          >
                            <span className="swatch" />
                            <span className="nav-name">{b.name}</span>
                            {b.parent && <span className="nav-parent">{b.parent}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
