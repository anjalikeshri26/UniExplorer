import { useFrame } from "@react-three/fiber";
import { sim } from "../../three/sim";
import { stepDays } from "../../three/time";

/** Advances the global simulation clock once per frame. */
export function TimeKeeper() {
  useFrame((_, delta) => {
    sim.days += stepDays(delta);
  });
  return null;
}
