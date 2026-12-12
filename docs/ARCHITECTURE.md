# Architecture

Creature Cove is a React app. The world is data. Rendering is a view of that data. Those two sides do not import each other in the wrong direction: `src/game` never imports `src/render` or `three`.

## Folder structure

```
src/
  main.tsx                 app entry
  App.tsx                  canvas shell, HUD, WebGL error boundary
  styles/global.css
  game/
    config/                palette, layout, camera, lighting, performance budgets
    world/                 seeded generation: height, terrain, scatter, village
    state/                 Zustand store (seed today, sim state later)
    player/                movement, capsule size, and shared pose
    creatures/             species, seeded spawns, and wandering
    inventory/             carried items and quantity rules
    interaction/           proximity use of landmarks and collectibles
    collectibles/          seeded shell, flower, and mushroom placements
    simulation/            local day clock and atmosphere sampling
    save/                  versioned localStorage save, validation, and migration
    npcs/                  residents, daily routines, walking, and dialogue
    fish/                  fish species, seeded schools, and swimming
    interiors/             cottage rooms, enter and exit, and indoor resident movement
  render/
    Scene.tsx              wires the view together
    world/                 React context that holds one generated WorldLayout
    camera/                follow rig, with the orbit camera as a fallback
    lighting/
    sky/                   gradient sky, drifting clouds, birds
    water/                 animated low-poly ocean
    terrain/               island mesh
    vegetation/            instanced trees and ground cover
    props/                 instanced rocks
    village/               cottages and plaza
    landmarks/             dock, boat, sign, lanterns, picnic
    geometry/              prototype meshes and buffer upload
    instancing/            shared InstancedMesh helper
    physics/               static Rapier trimesh and walkable prop colliders
    player/                kinematic character and low-poly mesh
    creatures/             shared low-poly creature models
    npcs/                  shared resident models and idle or walk poses
    fish/                  shared fish models and tail motion
    interiors/             shared low-poly furniture and cottage rooms
  ui/                      HUD, prompts, pockets, and conversation panel
docs/
  ARCHITECTURE.md
  ROADMAP.md
```

`src/game/simulation` holds the day clock. Live time stays outside Zustand and advances from the full frame delta. `npm test` loads clock, save, resident, dialogue, fish, and interior functions through Vite and checks the pure calculations. Player motion lives in `src/game/player` and does not import Three.js. The matching mesh and Rapier body live in `src/render/player`. Creature homes and wandering live in `src/game/creatures`. Their meshes live in `src/render/creatures`. Per-frame creature motion stays outside Zustand. Interaction range checks also stay outside the store, which only records the current prompt, inventory, collected ids, and the open conversation.

## Data flow

```
seed (Zustand)
  -> generateWorld(seed)          pure TypeScript, no Three.js
  -> WorldLayout                  positions, colors, placements
  -> WorldProvider                memoized React context inside the canvas
  -> render components            upload buffers, instance matrices, lights
```

`generateWorld` is deterministic. The same seed rebuilds the same cove: a mulberry32 RNG plus value noise, with landmarks (plaza, cottages, path, dock) art-directed in `game/config/layout.ts` and the dressing (trees, rocks, flowers) scattered around them.

Terrain colors are stored as sRGB floats in `MeshData` and converted to linear when the buffer is uploaded. Authored hex colors on materials go through `THREE.Color`, which does the same conversion. That keeps the pastel palette from washing out.

Gameplay code that needs the ground later should raycast the Rapier trimesh. `sampleHeight` is the analytic function the mesh was built from, and it is close, but the collider matches the triangles the camera sees.

## What lives where

| Concern | Home |
| --- | --- |
| Colors, island radius, cottage plans | `game/config` |
| Height, biomes, mesh triangles, scatter | `game/world` |
| Seed, inventory, collected ids, clock settings, and the open conversation | `game/state/useCoveStore.ts` |
| Resident homes, routines, walking, and dialogue | `game/npcs` |
| Fish schools and swimming | `game/fish` |
| Cottage interiors, enter and exit, and indoor routines | `game/interiors` |
| Versioned save, validation, and migration | `game/save` |
| Meshes, materials, shaders, shadows | `src/render` |
| Labels and prompts | `src/ui` |

Sky, clouds, and birds stay next to their renderer. They are atmosphere, not things a creature will path around. A dock, a cottage, and a tree are layout, so their positions are generated in `game/`.

## Performance budget

Target: a comfortable frame on a 4 GB laptop GPU, and something that still runs if the GPU is integrated.

- Device pixel ratio capped at 1.5
- One shadow-casting directional light, 2048 map, PCF (Three r182 removed the old soft-PCF path)
- No postprocessing
- Terrain is one low-poly mesh (~4k triangles), faceted by unwelding faces so each face is a flat color
- Trees, rocks, grass, flowers, bushes, reeds, mushrooms, shells, and stepping stones are `InstancedMesh` draws
- Tree and flower prototypes are merged geometries
- Grass, flowers, and reeds sway in a tiny vertex shader. They do not cast shadows
- Water is one coarse plane with a custom shader (displacement, faceted lighting, shore foam). It is drawn transparent, without writing depth, so fish below the surface remain visible
- Residents and fish reuse shared geometries and cached materials. They move without physics bodies
- Physics is a fixed terrain trimesh, a few static prop colliders, interior floors and walls, and one kinematic capsule
- Cottage interiors reuse shared box, cylinder, cone, and sphere geometries, and they draw only while the player is inside
- The player uses Rapier's character controller for slopes, steps, and ground snap
- Creatures reuse shared geometries and cached materials. A small population wanders without physics bodies

`@react-three/drei` supplies the orbit controls. Rapier is loaded with `React.lazy` so its WASM runtime is a separate chunk and the island can draw before that chunk finishes.

`@dimforge/rapier3d-compat` 0.19.2 still passes raw WASM bytes into wasm-bindgen's initializer, which logs a deprecation warning. `@react-three/rapier` calls that initializer. `IslandPhysics` ignores that one message. It does not swallow other warnings.

## Creatures

1. Species records in `src/game/creatures` describe count, habitat, wander radius, and speed.
2. `spawnCreatures` places homes from the island seed with `sampleSurface`, the same way trees are scattered.
3. `stepCreatures` idles and wanders inside that radius, and rejects ocean, shore drop-off, and settlement blocked points.
4. `src/render/creatures` draws each animal from shared geometries. Per-frame motion stays outside Zustand.
5. Later interaction can give creatures needs, and Rapier bodies once a player can meet them.

## Residents and fish

1. Three residents are defined in `src/game/npcs`: Rowan Hale at the coral cottage, Mira Bell at the butter cottage, and Theo Wren at the lilac cottage.
2. Homes sit in front of the existing cottage doors. Morning leaves home, day wanders near the village, sunset returns, and night moves each resident inside their own cottage.
3. Walking rejects the ocean, cottage walls, the fountain, the picnic spot, trees, rocks, and a close approach to another resident. Per-frame motion stays outside Zustand.
4. Approaching a resident shows a talk prompt. `E` opens a local conversation. Continue advances a line, Finish or Escape closes it, and walking pauses while the panel is open.
5. `spawnFish` places 13 fish from the world seed: dart fish and ribbon fish in three schools. They orbit outside the coast and stay inside the surrounding ocean.
6. `src/render/npcs` and `src/render/fish` draw those states from shared low-poly parts. Fish tails sway from the swimming phase.

## Cottage interiors

1. The coral, butter, and lilac doors use the existing interaction prompt. `E` enters the cottage and stores the outdoor pose.
2. Each cottage has a separate room away from the island. Rowan has a workbench and wooden furniture, Mira has plants and warm decor, and Theo has bookshelves, a reading chair, and a desk.
3. Furniture placement uses the world seed, so the same seed rebuilds the same rooms.
4. Leaving restores the saved outdoor position and facing. Saving while inside records that outdoor pose.
5. Walls, furniture, and a containment check keep the player inside the room during the visit.
6. At night, a resident who has reached home moves inside that cottage. Morning, day, and sunset keep them outdoors on the existing routines.
