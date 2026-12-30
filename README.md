# 🌌 UniExplorer

An interactive 3D journey from the Milky Way to the Solar System, built with React, TypeScript and Three.js.

![Milky Way view](screenshots/galaxy.png)

## ✨ Features

- **Milky Way view** with a warp jump into the Solar System
- **Living Solar System:** elliptical, inclined orbits and adjustable time speed
- **Procedural graphics:** planet textures, Sun shader, rings, comet tails and belts, all generated in code
- **35 destinations** with facts and figures, search and keyboard shortcuts
- **Planet comparison:** two planets side by side
- **Space timeline:** missions, discoveries and milestones
- **Constellations:** star details, connection lines and an identification quiz
- **NASA images:** live search of the NASA Image and Video Library with credits

## 📸 Screenshots

| Saturn | Planet comparison |
|---|---|
| ![Saturn](screenshots/saturn.png) | ![Compare](screenshots/compare.png) |

![Constellation explorer](screenshots/constellations.png)

## 🚀 Getting started

Requires Node.js 18+ and a WebGL2 browser.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`

## 🎮 Controls

| Input | Action |
|---|---|
| Drag / scroll or pinch | Rotate / zoom |
| Click an object | Fly there |
| 1–8, 9, S | Planets, Pluto, Sun |
| G / Esc | Galaxy view / system overview |
| Space, [ ] | Pause, change speed |
| O / L | Toggle orbits / labels |
| Ctrl+K, ⌘K or / | Search |

## 🛠️ Tech stack

React 18 · TypeScript · Vite · Three.js · React Three Fiber · drei · postprocessing · Framer Motion · Zustand · simplex-noise

## 📁 Structure

```
src/
├── components/scene   # 3D objects and camera
├── components/ui      # panels and overlays
├── data               # bodies, planet values, timeline, constellations
├── three              # shaders, textures, orbit maths
├── store · hooks · audio
```

## 📚 Data and credits

- Comparison values are based on the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) (stored in the app, not fetched live)
- Images: [NASA Image and Video Library](https://images.nasa.gov/). This project is not affiliated with or endorsed by NASA.

Sizes and distances in the 3D scene are compressed to fit the screen.

## 📄 License

This project is licensed under the terms of the [MIT License](LICENSE).

See the [LICENSE](LICENSE) file for details.

## 👩‍💻 Author

**Anjali Keshri** · [GitHub](https://github.com/anjalikeshri26)