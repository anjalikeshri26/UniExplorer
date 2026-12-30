import { useEffect, useState } from "react";
import { CONSTELLATIONS, PLANET_DATA, TIMELINE } from "../../data/explore";
import { useExplorer } from "../../store/useExplorer";

const TABS = ["Compare", "Timeline", "Constellations", "NASA images"] as const;

function Compare() {
  const [ids, setIds] = useState([2, 3]);
  const rows = ["Diameter (km)", "Mass (10²⁴ kg)", "Gravity (m/s²)", "Mean temp (°C)", "Orbital period (days)", "Rotation (h, − = retrograde)"];
  return (
    <>
      <table>
        <thead><tr><th />{ids.map((id, col) => (
          <th key={col}><select value={id} onChange={(e) => setIds(ids.map((v, i) => (i === col ? +e.target.value : v)))}>
            {PLANET_DATA.map((p, i) => <option key={p[0]} value={i}>{p[0]}</option>)}
          </select></th>))}</tr></thead>
        <tbody>{rows.map((r, k) => (
          <tr key={r}><td>{r}</td>{ids.map((id, col) => <td key={col}>{PLANET_DATA[id][k + 1].toLocaleString()}</td>)}</tr>))}</tbody>
      </table>
      <p>Source: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noreferrer">NASA Planetary Fact Sheet</a></p>
    </>
  );
}

function Timeline() {
  const [kind, setKind] = useState("All");
  return (
    <>
      <div className="row">{["All", "Mission", "Discovery", "Milestone"].map((k) => (
        <button key={k} className={k === kind ? "on" : ""} onClick={() => setKind(k)}>{k}</button>))}</div>
      <ol>{TIMELINE.filter((t) => kind === "All" || t[1] === kind).map(([y, k, text]) => (
        <li key={text}><b>{y}</b> {text} <small>{k}</small></li>))}</ol>
    </>
  );
}

function Sky() {
  const [i, setI] = useState(0);
  const [star, setStar] = useState<number | null>(null);
  const [quiz, setQuiz] = useState(false);
  const [links, setLinks] = useState(true);
  const [miss, setMiss] = useState(false);
  const c = CONSTELLATIONS[i];
  // Flat projection, east to the left, as seen in the sky.
  const dec0 = c.stars.reduce((s, v) => s + v[2], 0) / c.stars.length;
  const raw = c.stars.map((s) => [-s[1] * 15 * Math.cos((dec0 * Math.PI) / 180), -s[2]]);
  const xs = raw.map((p) => p[0]), ys = raw.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const k = 260 / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0);
  const pts = raw.map((p) => [20 + (p[0] - x0) * k, 20 + (p[1] - y0) * k]);
  const s = star === null ? null : c.stars[star];
  const pick = (n: number) => { setI(n); setStar(null); };
  return (
    <>
      <div className="row">
        {quiz ? <span>Which constellation is this?</span> : null}
        {CONSTELLATIONS.map((x, n) => (
          <button key={x.name} className={!quiz && n === i ? "on" : ""} onClick={() => {
            setMiss(false); if (!quiz) return pick(n);
            if (n === i) setQuiz(false); else setMiss(true);
          }}>{x.name}</button>))}
      </div>
      <div className="row">
        <button onClick={() => setLinks(!links)}>{links ? "Hide" : "Show"} connections</button>
        <button onClick={() => { pick(Math.floor(Math.random() * CONSTELLATIONS.length)); setQuiz(true); }}>Identify quiz</button>
      </div>
      <svg viewBox="0 0 300 300">
        {links && c.lines.map(([a, b]) => <line key={`${a}-${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#7fd7ff66" />)}
        {pts.map((p, n) => (
          <circle key={c.stars[n][0]} cx={p[0]} cy={p[1]} r={Math.max(3, 7 - c.stars[n][3] * 1.5)} fill={n === star ? "#ffd27f" : "#fff"} onClick={() => setStar(n)} />))}
      </svg>
      <p>{quiz ? (miss ? "Not quite, try again." : "Pick a name above.") : s ? `${s[0]}: magnitude ${s[3]}, RA ${s[1]} h, Dec ${s[2]}°` : `${c.info} Tap a star for details.`}</p>
    </>
  );
}

interface Shot { title: string; src: string; credit: string; link: string }

function NasaImages() {
  const focusId = useExplorer((s) => s.focusId);
  const [q, setQ] = useState(focusId && focusId !== "milkyway" ? focusId.replace("-", " ") : "Saturn");
  const [term, setTerm] = useState(q);
  const [shots, setShots] = useState<Shot[]>([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    setStatus("Loading…");
    setShots([]);
    fetch(`https://images-api.nasa.gov/search?media_type=image&page_size=9&q=${encodeURIComponent(term)}`, { signal: abort.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((j) => {
        const list: Shot[] = j.collection.items.filter((x: any) => x.links?.[0]).map((x: any) => ({
          title: x.data[0].title,
          src: x.links[0].href,
          credit: x.data[0].secondary_creator || x.data[0].photographer || `NASA/${x.data[0].center}`,
          link: `https://images.nasa.gov/details/${encodeURIComponent(x.data[0].nasa_id)}`,
        }));
        setShots(list);
        setStatus(list.length ? "" : "No images found.");
      })
      .catch(() => { if (!abort.signal.aborted) setStatus("Couldn't reach NASA. Check your connection."); });
    return () => abort.abort();
  }, [term]);
  return (
    <>
      <div className="row"><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setTerm(q)} />
        <button onClick={() => setTerm(q)}>Search</button></div>
      <p>{status}</p>
      <div className="shots">{shots.map((s) => (
        <a key={s.link} href={s.link} target="_blank" rel="noreferrer"><img src={s.src} alt={s.title} /><span>{s.title}</span><small>{s.credit}</small></a>))}</div>
      <p>Source: NASA Image and Video Library</p>
    </>
  );
}

export function Explore() {
  const open = useExplorer((s) => s.exploreOpen);
  const setOpen = useExplorer((s) => s.setExploreOpen);
  const mode = useExplorer((s) => s.mode);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Compare");
  if (mode === "intro") return null;
  if (!open) return <button className="explore-btn glass" onClick={() => setOpen(true)}>Explore more</button>;
  return (
    <div className="explore glass">
      <div className="row">
        {TABS.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        <button onClick={() => setOpen(false)}>Close ✕</button>
      </div>
      {tab === "Compare" ? <Compare /> : tab === "Timeline" ? <Timeline /> : tab === "Constellations" ? <Sky /> : <NasaImages />}
    </div>
  );
}
