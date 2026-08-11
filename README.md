# Johnny's CEO: The Road to the Empire

Mobile-first React + HTML5 Canvas vertical-slice prototype for a 2D isometric / 3/4 simulation adventure.

## Implemented Slice

- Canvas game engine with requestAnimationFrame rendering, isometric tile projection, depth-sorted sprites, traffic, pedestrians, Old Town landmarks, and dynamic day/night lighting.
- React overlay HUD, mission tracker, virtual joystick, action buttons, dialogue lower-third, and in-game smartphone apps.
- Persistent state with LocalStorage autosave after economy, mission, time, and overlay transactions.
- Vertical-slice loop: start with $2,487, buy a defective Class E car, repair it with Malik, list it, and sell it for profit.

## Asset Pipeline

`src/engine/AssetLoader.js` declares the intended open-source asset slots for free isometric packs such as Kenney Isometric City, Kenney Isometric Vehicles, OpenGameArt urban/isometric car packs, and LPC / Universal LPC character spritesheets. If matching local files are later placed under `/assets/**`, the loader will use them through `Image.onload`; if an image is unavailable, it falls back to procedural pixel-art canvases so the game always starts.

## Commands

```bash
npm install
npm run dev
npm run build
```
