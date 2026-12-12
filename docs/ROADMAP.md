# Roadmap

Milestone 1 is the island. Later milestones add someone to walk it, creatures to live on it, and the small loops of a life sim. Each one should land as its own change. None of them require a server.

## Milestone 1 — The island (this change)

Implemented:

- Seeded low-poly island: sandy beach, grassy hills, forest floor, dirt path, stone plaza
- Rocky brim and underside so the landmass reads as a chunk of earth in the sea
- Animated faceted water, gradient sky, fog, drifting clouds, a few birds
- Three cottages (coral, butter, lilac) around a fountain plaza, with lanterns, a sign, a dock, a beached boat, and a picnic spot
- Instanced trees (round, pine, blossom), rocks, grass, flowers, bushes, reeds, mushrooms, shells
- Orbit camera with damping and a target clamped to the island
- Static Rapier trimesh collider, ready for a character controller
- Performance caps in `game/config/performance.ts`

Explicitly not in this milestone: a player, creatures, inventory, crafting, day/night, audio, save games.

## Milestone 2 — Walk the cove

Implemented:

- Third-person character in `src/game/player` and `src/render/player`
- WASD movement with acceleration, deceleration, and jumping
- A kinematic Rapier capsule and character controller on the existing trimesh
- Follow camera with mouse rotation, plus the orbit rig as a fallback (`O`)
- Footing on slopes, the dock deck, and the plaza
- Procedural idle, walk, and jump poses

Explicitly not in this milestone: creatures, inventory, crafting, day/night, audio, save games.

## Milestone 3 — Creatures

Implemented:

- Species records and spawn tables in `src/game/creatures`
- Deterministic rabbit, fox, deer, and turtle homes from the island seed
- Rabbits on the meadow and forest edges, foxes in the forest, deer in forest clearings, turtles on the beach
- Low-poly models with idle motion and wandering inside a species radius
- Habitat checks that keep creatures on the island and out of the ocean
- Shared geometries and materials in `src/render/creatures`
- Verified: the island seed spawns 5 rabbits, 3 foxes, 3 deer, and 4 turtles; the same seed repeats those homes; creatures stay inside their wander radius and habitat; rabbits, foxes, deer, and turtles move between idle and wander

Explicitly not in this milestone: interactions, inventory, conversations, crafting, day/night, audio, save games.

## Milestone 4 — Hands and pockets

Implemented:

- Proximity interaction in `src/game/interaction` for the three cottages, the island sign, and the beached boat
- `E` uses the nearest object inside its interaction radius, and the HUD shows that prompt
- A local inventory in the Zustand store, with add and remove that reject invalid quantities
- `I` opens and closes the pocket panel
- Seeded shells, flowers, and mushrooms that can be picked up, added to the inventory, and removed from the world

Explicitly not in this milestone: crafting, day/night, audio, save games.

## Milestone 5 — Time of day

Implemented:

- A local day clock with a normalized 0–1 time, configurable start time, day length, and speed
- Clock advance uses the full frame delta, pauses and resumes with `P`, and wraps at the end of the day
- Pause state, speed, and day length live in `useCoveStore`; the live time stays outside the store
- Morning, day, sunset, and night change sun direction, light color, intensity, sky, and fog
- Cottage windows and lanterns brighten after dusk
- The HUD shows the current period and whether the clock is paused
- `npm test` covers wrap, pause, resume, speed, day length, frame-rate agreement, large deltas, periods, and atmosphere continuity
- Verified locally: typecheck, lint, clock tests, and the production build passed; morning, day, sunset, and night each showed distinct lighting, and night windows glowed

Limitations:

- The clock is not saved and starts again at the configured morning-day time
- The HUD shows the period, not an hour
- Night stays readable so the island, creatures, and paths remain visible
- There is no weather, season, or calendar beyond the repeating day cycle
- A GitHub Actions workflow is in the repo for typecheck, lint, tests, and build; remote runs start after the workflow is pushed

## Milestone 6 — Remember the island

Implemented:

- A versioned local save in `src/game/save`, stored under `creature-cove.save` in `localStorage`
- The save records the world seed, player position and facing, inventory, collected ids, time of day, pause, speed, and day length
- Startup restores a valid save, including collected items that should stay removed
- Missing saves start a fresh island; malformed or unsupported saves are rejected and left in storage
- The HUD has Save and Load buttons, with confirmation before a load replaces current progress

Save format, version 1:

```
{
  version: 1,
  seed,
  player: { x, y, z, facing },
  inventory: [{ id, quantity }],
  collectedIds: string[],
  clock: { time, paused, speed, dayLength }
}
```

Versioning:

- Current writes use version 1
- Version 0, a pre-release shape with clock fields beside the seed, migrates into version 1
- Newer or unknown versions are rejected
- A write happens only after the snapshot validates, so invalid data does not replace a stored save

Verified:

- `npm test` passed 13 tests, including save serialization, validation, migration, and storage failure
- Typecheck, lint, and the production build passed
- Saving and loading restored seed, inventory, collected ids, clock, and player position
- Reloading the page restored the previous save
- Corrupted and unsupported saves started or kept a fresh island
- Walking, creatures, pickup, and time of day still worked after the save checks

Limitations:

- Saving is manual; unsaved progress is not kept across a reload
- There is one save slot
- Creature positions, camera look, and whether the pocket is open are not saved
- Still no backend

Explicitly not in this milestone: audio, weather, seasons, crafting, human NPCs.

## Milestone 7 — Island Residents, Conversations & Fish

Implemented:

- Three residents live at the existing cottages: Rowan Hale at the coral cottage, Mira Bell at the butter cottage, and Theo Wren at the lilac cottage
- Each resident has a name, personality, home, walking speed, and wander radius
- Mira uses a dress, bun, and narrower silhouette. Rowan wears a coral shirt and trousers with short dark hair. Theo wears a lilac coat and swept sandy hair
- Morning leaves home, daytime wanders the village, sunset returns toward the cottage, and night moves inside the cottage
- Walking stays on island ground and avoids cottages, the fountain, the picnic spot, trees, rocks, and other residents
- Approaching a resident shows a talk prompt. `E` opens a dialogue panel with the resident's name, a greeting, and lines for the time of day
- Continue advances the conversation, Finish closes it after the last line, Close and Escape dismiss it, and walking pauses while it is open
- Thirteen low-poly fish swim in three schools around the island: nine dart fish and four ribbon fish, with different speeds, directions, and tail motion
- The ocean shader is transparent so the fish remain visible under the water

Verified:

- `npm run typecheck`, `npm run lint`, and `npm run build` passed
- `npm test` passed 19 tests, including resident count and cottage assignment, Mira's identity and appearance, routine changes, walkable movement, deterministic fish spawning, ocean bounds, and dialogue advance and close
- In the browser, the three residents appeared at their cottages, changed routine with morning, day, sunset, and night, and wandered during the day
- Approaching a resident showed the talk prompt. `E` opened the panel, Continue advanced the line, Finish closed it, and Escape closed an open conversation
- Walking stayed paused while a conversation was open and resumed after it closed
- Fish moved in the live scene, stayed in ocean water, and were visible as small shapes in the surrounding water

Limitations:

- Resident positions, open conversations, and fish are not part of the local save
- Fish follow fixed schools outside the coast. Fishing is not included
- Dialogue is a short local script for each resident. There is no quest or friendship system

## Milestone 8 — Cottage interiors

Implemented:

- The coral, butter, and lilac cottages can be entered from their existing interaction prompts
- Each cottage has a separate low-poly interior with its own palette and furniture
- Rowan has a workbench and wooden furniture, Mira has plants, flowers, and warm decor, and Theo has bookshelves, a reading chair, and a desk
- Entering stores the outdoor position and facing, and leaving restores them
- Interior walls, furniture colliders, and a containment check keep the player inside the room
- At night, residents move inside their own cottages. Morning, day, and sunset keep the existing outdoor routines
- Interior layouts use the world seed, so the same seed rebuilds the same rooms
- Saving while inside stores the outdoor position, so a later load returns the player outside

Verified:

- `npm run typecheck`, `npm run lint`, and `npm test` passed
- `npm test` passed 25 tests, including enter and exit, position restoration, deterministic interiors, indoor containment, and indoor night behaviour across morning, day, sunset, and night
- In the browser, each cottage showed an enter prompt, opened its own room, and showed a leave prompt
- Leaving restored the outdoor position, and saving while inside recorded that outdoor position
- Walking inside stayed within the room
- At night, Rowan was visible inside the coral cottage, and Theo was visible inside the lilac cottage

Limitations:

- Interiors are separate rooms, reached through the door prompt, rather than spaces inside the outdoor cottage mesh
- Resident positions and the current interior visit are not saved
- The follow camera can sit close to nearby geometry for a moment after leaving a cottage

## Milestone 9 — Feel

- A small set of generated or tiny local audio clips (wind, water, footsteps). No streaming service
- Quality preset that drops the shadow map and DPR further for weaker GPUs
- Capture the orbit and follow cameras for screenshots inside the game

## Implementation notes for milestone 1

The order of work was:

1. Pure world math first (`height`, `terrain`, `scatter`, `village`) so the picture could change without rewriting React.
2. One `WorldLayout` value, memoized from the seed, passed through context inside the canvas.
3. Instanced nature and unique buildings as separate render modules.
4. Lighting, water, and sky tuned against screenshots, not against a debug grid.
5. Rapier added as a fixed collider only, loaded lazily so the view appears before WASM.

Landmarks are composed. Dressing is seeded. That split is worth keeping: a new cottage belongs in `layout.ts`, a new patch of flowers belongs in `scatter.ts`.
