# Creature Cove

A cozy, stylized low-poly island you can walk in the browser. Cottages, a plaza, a forest, a beach, a dock, and the sea. Rabbits, foxes, deer, and turtles wander their habitats. Shells, flowers, and mushrooms can be picked up and kept in a local pocket.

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
| `npm test` | Clock and save unit tests |

No accounts, no network APIs, no paid assets. `npm install` and `npm run dev` are the whole setup.

## Walk around

- WASD or arrow keys to walk
- Space to jump
- E uses the nearest cottage, sign, boat, or collectible
- I opens and closes the pocket
- P pauses and resumes the day clock
- Save stores the island locally; Load restores it after confirmation
- Drag to rotate the follow camera
- Scroll to zoom
- O toggles the island orbit camera

The follow camera stays behind the character. The orbit view is a fallback for looking over the whole cove. Creatures idle and wander on their own. They do not react to the player yet.

## Where to read next

- [Architecture](docs/ARCHITECTURE.md) — folders, data flow, and the performance budget
- [Roadmap](docs/ROADMAP.md) — this milestone, and what comes after it
