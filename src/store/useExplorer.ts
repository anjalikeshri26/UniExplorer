import { create } from "zustand";
import { BODY_MAP } from "../data/bodies";

export type Mode = "intro" | "galaxy" | "solar";

interface ExplorerState {
  mode: Mode;
  warping: boolean;
  focusId: string | null;
  /** Body to fly to once a galaxy → solar warp finishes. */
  pendingFocus: string | null;
  hoveredId: string | null;
  speed: number; // simulated days per real second
  paused: boolean;
  showOrbits: boolean;
  showLabels: boolean;
  audioOn: boolean;
  navOpen: boolean;
  searchOpen: boolean;
  loaded: boolean;
  exploreOpen: boolean;
  setExploreOpen: (v: boolean) => void;

  begin: () => void;
  warpToSolar: () => void;
  finishWarp: () => void;
  goToGalaxy: () => void;
  focus: (id: string | null) => void;
  hover: (id: string | null) => void;
  setSpeed: (s: number) => void;
  togglePause: () => void;
  toggleOrbits: () => void;
  toggleLabels: () => void;
  toggleAudio: () => void;
  setNavOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  setLoaded: () => void;
}

export const useExplorer = create<ExplorerState>((set, get) => ({
  mode: "intro",
  warping: false,
  focusId: null,
  pendingFocus: null,
  hoveredId: null,
  speed: 7,
  paused: false,
  showOrbits: true,
  showLabels: true,
  audioOn: false,
  navOpen: true,
  searchOpen: false,
  loaded: false,
  exploreOpen: false,
  setExploreOpen: (v) => set({ exploreOpen: v }),

  begin: () => set({ mode: "galaxy", focusId: "milkyway" }),
  warpToSolar: () => {
    if (get().warping) return;
    set({ warping: true });
  },
  finishWarp: () =>
    set((st) => ({ warping: false, mode: "solar", focusId: st.pendingFocus, pendingFocus: null })),
  goToGalaxy: () => set({ mode: "galaxy", focusId: "milkyway" }),
  focus: (id) => {
    const { mode, warping } = get();
    if (warping) return;
    if (id === "milkyway") {
      set({ mode: "galaxy", focusId: "milkyway" });
      return;
    }
    if (id && mode === "galaxy" && BODY_MAP[id]) {
      // Jump from the galaxy into the Solar System first, then fly to the body.
      set({ warping: true, pendingFocus: id });
      return;
    }
    set({ focusId: id });
  },
  hover: (id) => set({ hoveredId: id }),
  setSpeed: (s) => set({ speed: s, paused: false }),
  togglePause: () => set((st) => ({ paused: !st.paused })),
  toggleOrbits: () => set((st) => ({ showOrbits: !st.showOrbits })),
  toggleLabels: () => set((st) => ({ showLabels: !st.showLabels })),
  toggleAudio: () => set((st) => ({ audioOn: !st.audioOn })),
  setNavOpen: (v) => set({ navOpen: v }),
  setSearchOpen: (v) => set({ searchOpen: v }),
  setLoaded: () => set({ loaded: true }),
}));
