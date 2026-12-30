export type Category =
  | "galaxy"
  | "star"
  | "planet"
  | "dwarf"
  | "moon"
  | "small"
  | "region";

export type TextureKind =
  | "rocky"
  | "earth"
  | "venus"
  | "mars"
  | "gas"
  | "ice"
  | "moon"
  | "icy-moon"
  | "volcanic";

export interface TextureSpec {
  kind: TextureKind;
  /** Colour stops from dark/low to bright/high. */
  palette: string[];
  seed: number;
  /** Number of latitude bands for gas/ice giants. */
  bands?: number;
  /** How much noise distorts the bands or terrain. */
  turbulence?: number;
  /** Optional big storm (Jupiter's Great Red Spot, Neptune's Dark Spot). */
  storm?: { lat: number; lon: number; size: number; color: string };
  craters?: number;
  resolution?: number;
}

export interface RingSpec {
  inner: number; // multiples of the planet radius
  outer: number;
  colors: string[];
  opacity: number;
}

export interface Stat {
  label: string;
  value: string;
}

export interface CelestialBody {
  id: string;
  name: string;
  category: Category;
  /** Parent body id for moons. Planets orbit the Sun at the origin. */
  parent?: string;
  /** Scene radius (compressed scale). */
  radius: number;
  /** Semi-major axis in scene units. */
  orbitRadius?: number;
  /** Orbital period in Earth days (negative = retrograde). */
  orbitPeriod?: number;
  eccentricity?: number;
  /** Orbital inclination in degrees. */
  inclination?: number;
  /** Argument of periapsis, degrees. */
  periArg?: number;
  /** Starting mean anomaly, radians. */
  phase?: number;
  /** Rotation period in hours (negative = retrograde spin). */
  rotationPeriod?: number;
  /** Axial tilt in degrees. */
  tilt?: number;
  /** Fixed position for objects that do not orbit (distant stars, galaxy). */
  position?: [number, number, number];
  color: string;
  texture?: TextureSpec;
  ring?: RingSpec;
  atmosphere?: { color: string; intensity: number };
  clouds?: boolean;
  /** Camera distance when focused, in multiples of radius. */
  viewDistance?: number;
  tagline: string;
  description: string;
  stats: Stat[];
  facts: string[];
}
