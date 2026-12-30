import { Universe } from "./components/scene/Universe";
import { Intro } from "./components/ui/Intro";
import { TopBar } from "./components/ui/TopBar";
import { Navigator } from "./components/ui/Navigator";
import { InfoPanel } from "./components/ui/InfoPanel";
import { TimeControls } from "./components/ui/TimeControls";
import { SearchPalette } from "./components/ui/SearchPalette";
import { WarpOverlay } from "./components/ui/WarpOverlay";
import { Explore } from "./components/ui/Explore";
import { Hints } from "./components/ui/Hints";
import { useKeyboard } from "./hooks/useKeyboard";
import { useExplorer } from "./store/useExplorer";

export default function App() {
  useKeyboard();
  const mode = useExplorer((s) => s.mode);
  return (
    <div className={`app mode-${mode}`}>
      <Universe />
      <div className="hud">
        {mode !== "intro" && <TopBar />}
        <Navigator />
        <InfoPanel />
        <TimeControls />
        <Hints />
      </div>
      <Explore />
      <SearchPalette />
      <WarpOverlay />
      <Intro />
    </div>
  );
}
