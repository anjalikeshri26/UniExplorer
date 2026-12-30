import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BODIES, CATEGORY_LABELS } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";
import { Icon } from "./Icon";

/** ⌘K / Ctrl+K command palette to jump anywhere instantly. */
export function SearchPalette() {
  const open = useExplorer((s) => s.searchOpen);
  const setOpen = useExplorer((s) => s.setSearchOpen);
  const focus = useExplorer((s) => s.focus);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return BODIES;
    // Rank: exact name > name starts with > word in name starts with > category > tagline.
    const score = (b: (typeof BODIES)[number]) => {
      const n = b.name.toLowerCase();
      if (n === s) return 5;
      if (n.startsWith(s)) return 4;
      if (n.split(/[\s']+/).some((w) => w.startsWith(s))) return 3;
      if (n.includes(s)) return 2.5;
      if (b.category.includes(s) || CATEGORY_LABELS[b.category].toLowerCase().includes(s)) return 2;
      if (b.tagline.toLowerCase().includes(s)) return 1;
      return 0;
    };
    return BODIES.map((b) => ({ b, sc: score(b) }))
      .filter((x) => x.sc > 0)
      .sort((x, y) => y.sc - x.sc)
      .map((x) => x.b);
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    focus(id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            className="palette glass"
            initial={{ y: -20, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="palette-input">
              <Icon name="search" />
              <input
                ref={input}
                value={q}
                placeholder="Where to? Try “Saturn”, “comet”, “moon”…"
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSel((v) => Math.min(results.length - 1, v + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((v) => Math.max(0, v - 1));
                  } else if (e.key === "Enter" && results[sel]) {
                    go(results[sel].id);
                  } else if (e.key === "Escape") {
                    setOpen(false);
                  }
                }}
              />
              <kbd>esc</kbd>
            </div>
            <ul className="palette-list">
              {results.map((b, i) => (
                <li key={b.id}>
                  <button
                    className={i === sel ? "sel" : ""}
                    style={{ ["--accent" as string]: b.color }}
                    onMouseEnter={() => setSel(i)}
                    onClick={() => go(b.id)}
                  >
                    <span className="swatch" />
                    <span className="p-name">{b.name}</span>
                    <span className="p-tag">{b.tagline}</span>
                    <span className="p-cat">{CATEGORY_LABELS[b.category]}</span>
                  </button>
                </li>
              ))}
              {results.length === 0 && <li className="empty">Nothing found in this corner of the universe.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
