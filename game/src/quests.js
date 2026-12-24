// The Cartographer's Errand: a four-chapter quest chain across the vale.
// Chapter 1 deliver the parcel · 2 light three beacons · 3 gather star
// shards · 4 bring the finished map home.
import { LANDMARKS, NPC_CAST, STAR_SHARDS } from './config.js';

export function createQuestState() {
  return {
    chapter: 1,
    beaconsLit: { lighthouse: false, shrine: false, observatory: false },
    shardsFound: STAR_SHARDS.map(() => false),
    parcel: true,
    discovered: new Set(),
    complete: false,
  };
}

const npc = (id) => NPC_CAST.find((n) => n.id === id);
const lm = (id) => LANDMARKS.find((l) => l.id === id);

export function currentObjective(quest, player) {
  if (quest.chapter === 1) {
    const jun = npc('jun');
    return { title: 'Chapter 1 · The Parcel', task: 'Deliver Mara\'s parcel to Elder Jun at the Lantern Market',
             x: jun.x, y: jun.y, label: 'Elder Jun', kind: 'npc', id: 'jun' };
  }
  if (quest.chapter === 2) {
    const unlit = ['shrine', 'observatory', 'lighthouse'].filter((id) => !quest.beaconsLit[id]);
    const litCount = 3 - unlit.length;
    // point at the nearest unlit beacon so the route always makes sense
    const target = unlit.map(lm).sort((a, b) =>
      Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
    return { title: 'Chapter 2 · Three Beacons', task: `Light the vale beacons (${litCount}/3) — next: ${target.name}`,
             x: target.x, y: target.y, label: target.name, kind: 'beacon', id: target.id };
  }
  if (quest.chapter === 3) {
    const found = quest.shardsFound.filter(Boolean).length;
    const left = STAR_SHARDS.map((s, i) => ({ x: s[0], y: s[1], i })).filter((s) => !quest.shardsFound[s.i]);
    const target = left.sort((a, b) =>
      Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
    return { title: 'Chapter 3 · Fallen Stars', task: `Gather the star shards (${found}/5) for Mara's last page`,
             x: target.x, y: target.y, label: 'Star shard', kind: 'shard', id: target.i };
  }
  if (quest.chapter === 4) {
    const mara = npc('mara');
    return { title: 'Chapter 4 · The Finished Map', task: 'Return to Mara at Dawn Harbor with the star shards',
             x: mara.x, y: mara.y, label: 'Mara the Cartographer', kind: 'npc', id: 'mara' };
  }
  return { title: 'The Vale Is Mapped', task: 'Free-roam: every road, roof and shoreline is yours to wander',
           x: 2350, y: 1580, label: 'Lantern Market', kind: 'roam', id: 'roam' };
}

// Returns a human-readable event string when an interaction changes the quest.
export function tryQuestInteraction(quest, objective) {
  if (objective.kind === 'npc' && objective.id === 'jun' && quest.chapter === 1) {
    quest.chapter = 2; quest.parcel = false;
    return 'Parcel delivered! Elder Jun unrolls the star charts: “Light the three beacons.”';
  }
  if (objective.kind === 'beacon' && quest.chapter === 2) {
    quest.beaconsLit[objective.id] = true;
    const lit = Object.values(quest.beaconsLit).filter(Boolean).length;
    if (lit >= 3) { quest.chapter = 3; return 'The third beacon blooms — the whole vale glows. Five star shards still glitter out there.'; }
    return `Beacon lit (${lit}/3). The Lantern Road answers with a chain of small flames.`;
  }
  if (objective.kind === 'npc' && objective.id === 'mara' && quest.chapter === 4) {
    quest.chapter = 5; quest.complete = true;
    return 'Mara inks the final coastline. “Lantern Vale, mapped at last — by you.”';
  }
  return null;
}

export function collectShardIfNear(quest, player) {
  if (quest.chapter !== 3) return null;
  for (let i = 0; i < STAR_SHARDS.length; i++) {
    if (quest.shardsFound[i]) continue;
    const [x, y] = STAR_SHARDS[i];
    if (Math.hypot(player.x - x, player.y - y) < 95) {
      quest.shardsFound[i] = true;
      const found = quest.shardsFound.filter(Boolean).length;
      if (found >= 5) { quest.chapter = 4; return 'Last shard gathered! Take them home to Mara at Dawn Harbor.'; }
      return `Star shard gathered (${found}/5). It hums a note only cartographers hear.`;
    }
  }
  return null;
}
