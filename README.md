[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/dyn92/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/dyn92/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# 🏮 Lantern Vale — The Cartographer's Errand

An original open-world game in one static folder: five districts, one winding
Lantern Road, and a map that only finishes if you cross the whole vale.

Mara the Cartographer hands you a parcel at **Dawn Harbor**. Deliver it to
Elder Jun at the neon-lit **Lantern Market**, light the three beacons
(**Hill Shrine**, **Star Observatory**, **Dawn Lighthouse**), gather five
fallen star shards, and bring the finished map home. Walk it as a pilgrimage —
or borrow Mara's **lantern-cart** and drive the Lantern Road through the
**Bamboo Grove**, past the Old Windmill, across the **Ember Dunes** and up
into the snow-capped **Pine Highlands**.

## The world

- **5200 × 3800** hand-seeded world: sea and sailboats, a river with bridges
  and the Singing Falls, bamboo, dunes with an oasis, pine highlands and
  Watchpeak, a lantern-strung market village with neon signs.
- **Landmarks with name plates**: lighthouse (rotating beam), hill shrine,
  observatory with telescope, windmill, waterfall with rainbow, market arch.
- **Six named NPCs** who wander, face you, and talk in dialogue bubbles.
- **Day–night cycle** with dawn/dusk tint, stars and moon, fireflies, birds,
  drifting clouds, and lanterns that bloom after dark.
- **Always-on minimap** (terrain, road, landmark icons, route dashes to your
  task) plus a full parchment **map of the vale** on `M`.
- **Procedural music and chimes** (WebAudio pentatonic plucks, no audio files).
- Everything is canvas paths — **no images, no libraries, no network**.

## How to play

| Input | Action |
|---|---|
| `WASD` / arrows | Walk (or drive the cart) |
| `Shift` | Sprint on foot / hurry in the cart |
| `E` | Talk · ride / hop off the lantern-cart · light a beacon |
| `Space` | Hop |
| `M` | Full map of Lantern Vale (route, landmarks, task) |
| Click | Drop a waypoint (teal diamond) |
| `F` | Hand-lantern on/off |
| `O` | Music on/off |
| `T` | Hurry time forward |

Follow the gold pin, the dashed route on the minimap, and the quest card.
The quest tracker always shows your current task and its distance; the edge
arrow points the way when the target is off-screen.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (make.fun harness): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` to `out/` and writes `out/dossier.json`.

Deterministic screenshot staging: `?shot=cover|vehicle|map|night&seed=1`
(see `shots.json`).

## Source layout (`game/src/`)

- `config.js` — districts, landmarks, the Lantern Road route, NPC cast, palette
- `world.js` — seeded terrain painting, roads, river, props, houses, boats
- `render.js` — terrain, props, houses, landmarks, cast, cart, sky mood
- `character.js` — player on foot, lantern-cart driving, NPC wander
- `quests.js` — the four-chapter errand and its objectives
- `minimap.js` — minimap + full parchment map with route and task ribbon
- `audio.js` — procedural WebAudio music and chimes
- `input.js` — keyboard + mouse waypoint input
- `main.js` — loop, camera, HUD, dialogue, banners, screenshot staging

MIT licensed. Built for the make.fun "best open world game" competition.
