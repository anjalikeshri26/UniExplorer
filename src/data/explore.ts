// Planet values: NASA Planetary Fact Sheet. Rotation in hours (negative = retrograde).
// name, diameter km, mass 10^24 kg, gravity m/s², mean temp °C, orbit days, rotation h
export const PLANET_DATA: [string, number, number, number, number, number, number][] = [
  ["Mercury", 4879, 0.33, 3.7, 167, 88, 1407.6],
  ["Venus", 12104, 4.87, 8.9, 464, 224.7, -5832.5],
  ["Earth", 12756, 5.97, 9.8, 15, 365.2, 23.9],
  ["Mars", 6792, 0.642, 3.7, -65, 687, 24.6],
  ["Jupiter", 142984, 1898, 23.1, -110, 4331, 9.9],
  ["Saturn", 120536, 568, 9.0, -140, 10747, 10.7],
  ["Uranus", 51118, 86.8, 8.7, -195, 30589, -17.2],
  ["Neptune", 49528, 102, 11.0, -200, 59800, 16.1],
];

export const TIMELINE: [string, "Mission" | "Discovery" | "Milestone", string][] = [
  ["1610", "Discovery", "Galileo observes Jupiter's four largest moons"],
  ["1781", "Discovery", "William Herschel discovers Uranus"],
  ["1846", "Discovery", "Neptune is found where mathematics predicted it"],
  ["1930", "Discovery", "Clyde Tombaugh discovers Pluto"],
  ["1957", "Milestone", "Sputnik 1, the first artificial satellite"],
  ["1961", "Milestone", "Yuri Gagarin becomes the first human in space"],
  ["1969", "Milestone", "Apollo 11 lands people on the Moon"],
  ["1977", "Mission", "Voyager 1 and 2 launch"],
  ["1990", "Mission", "Hubble Space Telescope launches"],
  ["1992", "Discovery", "First confirmed exoplanets, around a pulsar"],
  ["1997", "Mission", "Cassini–Huygens launches to Saturn"],
  ["2012", "Mission", "Curiosity rover lands on Mars"],
  ["2014", "Mission", "ISRO's Mangalyaan reaches Mars orbit"],
  ["2015", "Mission", "New Horizons flies past Pluto"],
  ["2021", "Mission", "James Webb Space Telescope launches"],
  ["2023", "Milestone", "Chandrayaan-3 lands near the Moon's south pole"],
];

export interface Constellation {
  name: string;
  info: string;
  // name, right ascension (h), declination (°), apparent magnitude
  stars: [string, number, number, number][];
  lines: [number, number][];
}

export const CONSTELLATIONS: Constellation[] = [
  { name: "Orion", info: "The Hunter, on the celestial equator.", stars: [
    ["Betelgeuse", 5.92, 7.4, 0.5], ["Rigel", 5.24, -8.2, 0.1], ["Bellatrix", 5.42, 6.3, 1.6], ["Saiph", 5.8, -9.7, 2.1],
    ["Alnitak", 5.68, -1.9, 1.8], ["Alnilam", 5.6, -1.2, 1.7], ["Mintaka", 5.53, -0.3, 2.2]],
    lines: [[0, 2], [0, 4], [2, 6], [4, 5], [5, 6], [4, 3], [6, 1]] },
  { name: "Ursa Major (Big Dipper)", info: "Dubhe and Merak point towards Polaris.", stars: [
    ["Dubhe", 11.06, 61.8, 1.8], ["Merak", 11.03, 56.4, 2.4], ["Phecda", 11.9, 53.7, 2.4], ["Megrez", 12.26, 57, 3.3],
    ["Alioth", 12.9, 56, 1.8], ["Mizar", 13.4, 54.9, 2.2], ["Alkaid", 13.79, 49.3, 1.9]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
  { name: "Cassiopeia", info: "A W shape opposite the Big Dipper.", stars: [
    ["Caph", 0.15, 59.1, 2.3], ["Schedar", 0.68, 56.5, 2.2], ["Gamma Cas", 0.95, 60.7, 2.5], ["Ruchbah", 1.43, 60.2, 2.7], ["Segin", 1.91, 63.7, 3.4]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { name: "Cygnus", info: "The Swan, also called the Northern Cross.", stars: [
    ["Deneb", 20.69, 45.3, 1.3], ["Sadr", 20.37, 40.3, 2.2], ["Albireo", 19.51, 28, 3.1], ["Delta Cyg", 19.75, 45.1, 2.9], ["Aljanah", 20.77, 34, 2.5]],
    lines: [[0, 1], [1, 2], [3, 1], [1, 4]] },
];
