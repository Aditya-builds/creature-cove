# Creature Cove

A cozy, stylized low-poly island you can orbit in the browser. This is the first milestone: the place itself. Cottages, a plaza, a forest, a beach, and the sea. Creatures, a player, and an inventory come later, and the folders are already waiting for them.

The scene is built to feel at home on a laptop GPU (tested against the budget of an RTX 3050 Ti with 4 GB of VRAM): one shadow map, instanced trees and rocks, a capped pixel ratio, and no postprocessing stack.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, warnings treated as errors |

No accounts, no network APIs, no paid assets. `npm install` and `npm run dev` are the whole setup.

## Look around

- Drag to orbit
- Scroll to zoom
- Right-drag to pan

The camera stays aimed at the island.

## Where to read next

- [Architecture](docs/ARCHITECTURE.md) — folders, data flow, and the performance budget
- [Roadmap](docs/ROADMAP.md) — this milestone, and what comes after it
