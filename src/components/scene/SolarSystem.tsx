import { BODIES, DISTANT_STARS, ORBITERS } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";
import { Sun } from "./Sun";
import { OrbitingBody } from "./OrbitingBody";
import { AsteroidBelt, KuiperBelt } from "./Belts";
import { DistantStar, RegionAnchor } from "./DistantStar";
import { Meteors } from "./Meteors";

export function SolarSystem({ visible }: { visible: boolean }) {
  const mode = useExplorer((s) => s.mode);
  return (
    <group visible={visible}>
      <ambientLight intensity={0.05} color="#8ea2ff" />
      {visible && (
        <>
          <Sun />
          {ORBITERS.map((b) => (
            <OrbitingBody key={b.id} body={b} />
          ))}
          {DISTANT_STARS.map((b) => (
            <DistantStar key={b.id} body={b} />
          ))}
          {BODIES.filter((b) => b.category === "region").map((b) => (
            <RegionAnchor key={b.id} body={b} />
          ))}
        </>
      )}
      <AsteroidBelt />
      <KuiperBelt />
      {mode === "solar" && <Meteors />}
    </group>
  );
}
