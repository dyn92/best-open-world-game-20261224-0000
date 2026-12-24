// Lantern Vale — The Cartographer's Errand.
// An original open-world errand across five districts: walk or drive the
// lantern-cart along the Lantern Road, deliver a parcel, light three
// beacons, gather fallen stars, and bring the finished map home.
// This file owns the loop, camera, HUD, dialogue and screenshot staging;
// world/render/character/quests/minimap/audio/input each do one job.
import { WORLD, VIEW_ZOOM, DAY_LENGTH_SECONDS, LANDMARKS, NPC_CAST, STAR_SHARDS } from './config.js';
import { buildTerrainCanvas, scatterProps, buildHouses, buildBoats, districtAt, nearestLandmark, distance } from './world.js';
import { drawTerrain, drawProp, drawHouse, drawBoat, drawLandmark, drawCharacter, drawLanternCart, drawStarShard, drawSkyMood, roundRect } from './render.js';
import { createPlayer, createCart, updatePlayerOnFoot, updateCartDriving, updateNpc } from './character.js';
import { createQuestState, currentObjective, tryQuestInteraction, collectShardIfNear } from './quests.js';
import { drawMinimap, drawFullMap } from './minimap.js';
import { createInput } from './input.js';
import { ensureAudio, toggleAudio, audioEnabled, updateMusic, playChime } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const view = { w: 1280, h: 720 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  view.w = window.innerWidth; view.h = window.innerHeight;
  canvas.width = view.w * dpr; canvas.height = view.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize); resize();

const state = {
  terrain: buildTerrainCanvas(seed),
  props: scatterProps(seed),
  houses: buildHouses(),
  boats: buildBoats(),
  npcs: NPC_CAST.map((n) => ({ ...n, facing: 1, moving: false, walkPhase: 0 })),
  player: createPlayer(1080, 2840),
  cart: createCart(1300, 2920),
  quest: createQuestState(),
  objective: null,
  waypoint: null,
  cam: { x: 0, y: 0 },
  dayPhase: 0.1,
  time: 0,
  started: false,
  mapOpen: false,
  dialogue: null,       // { npc, line }
  toast: null,          // { text, until }
  banner: null,         // { title, sub, until }
  districtId: null,
  particles: [],
  motes: [],
  lanternOn: true,
  riding: false,
  won: false,
};
state.objective = currentObjective(state.quest, state.player);
for (let i = 0; i < 46; i++) {
  state.motes.push({ kind: 'mote', sx: Math.random() * 1400, sy: Math.random() * 800,
    vx: (Math.random() - 0.5) * 22, vy: (Math.random() - 0.5) * 14, r: 1.6 + Math.random() * 2.6, life: 0.4 + Math.random() * 0.6 });
}

function toast(text, seconds = 5.5) { state.toast = { text, until: state.time + seconds }; statusEl.textContent = text; }
function banner(title, sub) { state.banner = { title, sub, until: state.time + 4.2 }; }

// ---- deterministic screenshot staging (?shot=cover|vehicle|map|night) ----
function stageShot(name) {
  state.started = true;
  const q = state.quest;
  if (name === 'cover') {
    state.dayPhase = 0.09;
    state.player.x = 1060; state.player.y = 2830; state.player.facing = 1;
    state.cart.x = 1330; state.cart.y = 2910; state.cart.angle = -0.35;
    banner('Dawn Harbor', 'Salt air, gulls, and boats that remember every tide.');
  } else if (name === 'vehicle') {
    state.dayPhase = 0.2;
    q.chapter = 2; q.parcel = false; q.beaconsLit.shrine = true;
    state.cart.x = 2660; state.cart.y = 1980; state.cart.angle = 0.72; state.cart.speed = 760;
    state.riding = true; state.cart.rider = true;
    state.player.x = state.cart.x; state.player.y = state.cart.y - 52;
    for (let i = 0; i < 26; i++) {
      state.particles.push({ kind: 'dust', x: state.cart.x - Math.cos(0.72) * (60 + i * 13) + (Math.random() - 0.5) * 46,
        y: state.cart.y + 10 - Math.sin(0.72) * i * 9 + (Math.random() - 0.5) * 20,
        vx: -60, vy: -26, life: 0.5 + Math.random() * 0.5, r: 7 + Math.random() * 12 });
    }
    banner('The Lantern Road', 'On foot it is a pilgrimage. By cart, a song.');
  } else if (name === 'map') {
    state.dayPhase = 0.16;
    q.chapter = 2; q.parcel = false; q.beaconsLit.shrine = true;
    state.player.x = 2280; state.player.y = 1660;
    state.cart.x = 2470; state.cart.y = 1720; state.cart.angle = 0.2;
    state.waypoint = { x: 3980, y: 2620 };
    state.mapOpen = true;
  } else if (name === 'night') {
    state.dayPhase = 0.78;
    q.chapter = 2; q.parcel = false; q.beaconsLit.shrine = true; q.beaconsLit.observatory = true;
    state.player.x = 2266; state.player.y = 1646; state.player.facing = 1;
    state.cart.x = 2070; state.cart.y = 1760; state.cart.angle = -0.25;
    const jun = state.npcs.find((n) => n.id === 'jun');
    jun.x = 2380; jun.y = 1560; jun.facing = -1;
    state.dialogue = { npc: jun, line: 1 };
    banner('Lantern Market', 'Neon signs, noodle steam, and a thousand paper moons.');
  }
  state.objective = currentObjective(state.quest, state.player);
  snapCamera();
}

function snapCamera() {
  const vw = view.w / VIEW_ZOOM, vh = view.h / VIEW_ZOOM;
  state.cam.x = Math.max(0, Math.min(WORLD.w - vw, state.player.x - vw / 2));
  state.cam.y = Math.max(0, Math.min(WORLD.h - vh, state.player.y - vh / 2));
}

const input = createInput(canvas, (sx, sy) => {
  ensureAudio();
  if (!state.started) { state.started = true; banner('Dawn Harbor', 'Find Mara the Cartographer — she has an errand for you.'); return; }
  if (state.dialogue) { advanceDialogue(); return; }
  if (state.mapOpen) { state.mapOpen = false; return; }
  const wx = state.cam.x + sx / VIEW_ZOOM, wy = state.cam.y + sy / VIEW_ZOOM;
  state.waypoint = { x: Math.max(60, Math.min(WORLD.w - 60, wx)), y: Math.max(60, Math.min(WORLD.h - 60, wy)) };
  toast('Waypoint set — follow the teal diamond on your map.', 2.6);
  playChime('talk');
});

function advanceDialogue() {
  const d = state.dialogue;
  if (!d) return;
  d.line++;
  if (d.line >= d.npc.lines.length) state.dialogue = null;
  else playChime('talk');
}

function nearestNpc(maxDist = 210) {
  let best = null, bestD = maxDist;
  for (const npc of state.npcs) { const d = distance(state.player, npc); if (d < bestD) { bestD = d; best = npc; } }
  return best;
}

function interact() {
  ensureAudio();
  if (!state.started) { state.started = true; return; }
  if (state.dialogue) { advanceDialogue(); return; }
  const obj = state.objective;
  const nearCart = distance(state.player, state.cart) < 230;
  // quest target first when standing at it, otherwise the cart, otherwise talk
  if (obj.kind !== 'roam' && Math.hypot(state.player.x - obj.x, state.player.y - obj.y) < 300 && obj.kind !== 'shard') {
    const event = tryQuestInteraction(state.quest, obj);
    if (event) {
      toast(event, 7);
      playChime(obj.kind === 'beacon' ? 'beacon' : state.quest.complete ? 'win' : 'pickup');
      if (state.quest.complete) state.won = true;
      burst(state.player.x, state.player.y - 90, '#ffd166', 42);
      return;
    }
    const npc = state.npcs.find((n) => n.id === obj.id);
    if (npc) { state.dialogue = { npc, line: 0 }; playChime('talk'); return; }
  }
  if (state.riding) {
    state.riding = false; state.cart.rider = false;
    state.player.x = state.cart.x + 120; state.player.y = state.cart.y + 40;
    toast('You hop off the lantern-cart. It waits, patient as furniture.', 3.4);
    playChime('mount');
    return;
  }
  if (nearCart) {
    state.riding = true; state.cart.rider = true;
    toast('Riding the lantern-cart — WASD to drive, Shift to hurry, E to hop off.', 4.2);
    playChime('mount');
    return;
  }
  const npc = nearestNpc();
  if (npc) { state.dialogue = { npc, line: 0 }; playChime('talk'); }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 240;
    state.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
      life: 1, r: 3.5 + Math.random() * 5, color });
  }
}

function handleActions() {
  for (const action of input.drainActions()) {
    if (action === 'interact') interact();
    else if (action === 'map' && state.started) state.mapOpen = !state.mapOpen;
    else if (action === 'escape') { state.mapOpen = false; state.dialogue = null; }
    else if (action === 'lantern') { state.lanternOn = !state.lanternOn; toast(state.lanternOn ? 'Hand-lantern lit.' : 'Hand-lantern doused.', 2); }
    else if (action === 'sound') { ensureAudio(); toast(toggleAudio() ? 'Music on.' : 'Music off.', 2); }
    else if (action === 'time') { state.dayPhase = (state.dayPhase + 0.25) % 1; toast('Time hurries on…', 2); }
  }
}

function update(dt) {
  state.time += dt;
  handleActions();
  if (!state.started || state.mapOpen) { updateMotes(dt); return; }
  state.dayPhase = (state.dayPhase + dt / DAY_LENGTH_SECONDS) % 1;
  let keys = state.dialogue ? { left: false, right: false, up: false, down: false, sprint: false, jump: false } : input.state();
  if (shot === 'vehicle') keys = { left: false, right: true, up: false, down: true, sprint: true, jump: false }; // staged drive for the screenshot
  if (state.riding) updateCartDriving(state.cart, state.player, keys, dt, state.particles);
  else updatePlayerOnFoot(state.player, keys, dt, state.particles);
  for (const npc of state.npcs) updateNpc(npc, state.player, dt, state.time);
  state.objective = currentObjective(state.quest, state.player);
  const shardEvent = collectShardIfNear(state.quest, state.player);
  if (shardEvent) { toast(shardEvent, 6); playChime('pickup'); burst(state.player.x, state.player.y - 80, '#bfe9ff', 36); }
  // discovery banners: new district / new landmark
  const district = districtAt(state.player.x, state.player.y);
  if (shot) state.districtId = district.id; // staging sets its own banner
  if (!shot && district.id !== state.districtId) {
    const first = state.districtId !== null;
    state.districtId = district.id;
    if (first && !state.quest.discovered.has(district.id)) {
      state.quest.discovered.add(district.id);
      banner(district.name, district.banner); playChime('discover');
    }
  }
  const lm = nearestLandmark(state.player.x, state.player.y, 430);
  if (!shot && lm && !state.quest.discovered.has('lm:' + lm.id)) {
    state.quest.discovered.add('lm:' + lm.id);
    banner(lm.name, lm.beacon ? 'One of the three vale beacons.' : 'A landmark for Mara\'s map.');
    playChime('discover');
  }
  if (state.waypoint && distance(state.player, state.waypoint) < 90) {
    state.waypoint = null; toast('Waypoint reached.', 2.4); playChime('pickup');
  }
  // particles
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'spark' ? 260 : -18) * dt; p.life -= dt * 0.9; }
  state.particles = state.particles.filter((p) => p.life > 0);
  updateMotes(dt);
  // camera eases after the player, looking slightly ahead while driving
  const vw = view.w / VIEW_ZOOM, vh = view.h / VIEW_ZOOM;
  const lookX = state.riding ? Math.cos(state.cart.angle) * 150 : 0;
  const lookY = state.riding ? Math.sin(state.cart.angle) * 90 : 0;
  const tx = Math.max(0, Math.min(WORLD.w - vw, state.player.x + lookX - vw / 2));
  const ty = Math.max(0, Math.min(WORLD.h - vh, state.player.y + lookY - vh / 2));
  const ease = Math.min(1, dt * 4.2);
  state.cam.x += (tx - state.cam.x) * ease;
  state.cam.y += (ty - state.cam.y) * ease;
  updateMusic();
}
function updateMotes(dt) {
  for (const m of state.motes) {
    m.sx += m.vx * dt + Math.sin(state.time * 1.7 + m.sy) * 14 * dt;
    m.sy += m.vy * dt;
    if (m.sx < -20) m.sx = view.w + 20; if (m.sx > view.w + 20) m.sx = -20;
    if (m.sy < -20) m.sy = view.h + 20; if (m.sy > view.h + 20) m.sy = -20;
  }
}

// ---------------- drawing ----------------
const nightAmount = () => Math.max(0, -Math.sin(state.dayPhase * Math.PI * 2));
const toScreen = (x, y) => [(x - state.cam.x) * VIEW_ZOOM, (y - state.cam.y) * VIEW_ZOOM];

function drawWorld() {
  const vw = view.w / VIEW_ZOOM, vh = view.h / VIEW_ZOOM;
  const night = nightAmount();
  ctx.save();
  ctx.scale(VIEW_ZOOM, VIEW_ZOOM);
  ctx.translate(-state.cam.x, -state.cam.y);
  drawTerrain(ctx, state.terrain, state.cam, vw, vh);
  // objective light-beam + waypoint diamond on the ground
  const obj = state.objective;
  if (obj.kind !== 'roam') {
    const g = ctx.createLinearGradient(0, obj.y - 560, 0, obj.y);
    g.addColorStop(0, 'rgba(255,210,90,0)'); g.addColorStop(1, 'rgba(255,210,90,0.4)');
    ctx.fillStyle = g; ctx.fillRect(obj.x - 34, obj.y - 560, 68, 560);
    ctx.strokeStyle = 'rgba(255,207,63,0.9)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(obj.x, obj.y + 6, 78 + Math.sin(state.time * 4) * 12, 26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.waypoint) {
    ctx.save(); ctx.translate(state.waypoint.x, state.waypoint.y - 60 + Math.sin(state.time * 3.4) * 10); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#37e0c8'; ctx.fillRect(-24, -24, 48, 48);
    ctx.strokeStyle = '#0e5f54'; ctx.lineWidth = 6; ctx.strokeRect(-24, -24, 48, 48); ctx.restore();
  }
  // y-sorted scene: props, houses, boats, landmarks, cast, cart, shards
  const scene = [];
  const x0 = state.cam.x - 340, x1 = state.cam.x + vw + 340, y0 = state.cam.y - 460, y1 = state.cam.y + vh + 240;
  for (const p of state.props) if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) scene.push({ y: p.y, draw: () => drawProp(ctx, p, state.time, night) });
  for (const h of state.houses) if (h.x > x0 && h.x < x1 && h.y > y0 && h.y < y1) scene.push({ y: h.y, draw: () => drawHouse(ctx, h, state.time, night) });
  for (const b of state.boats) scene.push({ y: b.y, draw: () => drawBoat(ctx, b, state.time) });
  for (const lm of LANDMARKS) if (lm.x > x0 - 400 && lm.x < x1 + 400 && lm.y > y0 - 300 && lm.y < y1 + 300)
    scene.push({ y: lm.y + 4, draw: () => drawLandmark(ctx, lm, state.time, night, !!state.quest.beaconsLit[lm.id]) });
  STAR_SHARDS.forEach(([x, y], i) => { if (!state.quest.shardsFound[i]) scene.push({ y, draw: () => drawStarShard(ctx, x, y, state.time) }); });
  for (const npc of state.npcs) scene.push({ y: npc.y, draw: () => drawCharacter(ctx, npc, state.time, { label: npc.name }) });
  scene.push({ y: state.cart.y + 2, draw: () => drawLanternCart(ctx, state.cart, state.time, night, state.riding) });
  if (!state.riding) scene.push({ y: state.player.y + 3, draw: () => drawCharacter(ctx, state.player, state.time, { scarf: true, label: 'You · the Cartographer', labelColor: '#ffe9b8' }) });
  scene.sort((a, b) => a.y - b.y);
  for (const item of scene) item.draw();
  // particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.kind === 'spark' ? p.color : p.kind === 'splash' ? 'rgba(180,230,255,0.9)' : 'rgba(222,200,160,0.85)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.kind === 'dust' ? 2 - p.life : 1), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawObjectiveEdgeArrow() {
  const obj = state.objective;
  if (obj.kind === 'roam' || state.mapOpen) return;
  const [sx, sy] = toScreen(obj.x, obj.y);
  if (sx > 60 && sx < view.w - 60 && sy > 60 && sy < view.h - 60) {
    // bouncing pin above the target
    ctx.save(); ctx.translate(sx, sy - 128 + Math.sin(state.time * 4.4) * 7);
    ctx.fillStyle = '#f4b942'; ctx.strokeStyle = '#7b4a12'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 17); ctx.quadraticCurveTo(-15, -2, -13, -15);
    ctx.arc(0, -15, 13, Math.PI, 0); ctx.quadraticCurveTo(15, -2, 0, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', 0, -9); ctx.restore();
    return;
  }
  const cx = view.w / 2, cy = view.h / 2;
  const a = Math.atan2(sy - cy, sx - cx);
  const ex = Math.max(54, Math.min(view.w - 54, cx + Math.cos(a) * (view.w / 2 - 70)));
  const ey = Math.max(158, Math.min(view.h - 70, cy + Math.sin(a) * (view.h / 2 - 70)));
  const metres = Math.round(Math.hypot(obj.x - state.player.x, obj.y - state.player.y) / 10);
  ctx.save(); ctx.translate(ex, ey);
  ctx.fillStyle = 'rgba(29,36,51,0.85)'; roundRect(ctx, -52, -24, 104, 48, 14); ctx.fill();
  ctx.strokeStyle = '#f4b942'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.rotate(a); ctx.fillStyle = '#f4b942';
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`${metres} m`, 14, 5);
  ctx.restore();
}

function panel(x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(29,36,51,0.86)'; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(244,185,66,0.55)'; ctx.lineWidth = 1.6; roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

function drawHud() {
  const obj = state.objective;
  const metres = Math.round(Math.hypot(obj.x - state.player.x, obj.y - state.player.y) / 10);
  // quest card, top-left
  panel(18, 18, 392, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4b942'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('✦ ' + obj.title.toUpperCase(), 38, 46);
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 19px Georgia, serif';
  wrapText(obj.task, 38, 74, 356, 23, 2);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '15px Georgia, serif';
  ctx.fillText(obj.kind === 'roam' ? 'The vale is yours.' : `➤ ${obj.label} · ${metres} m ${state.riding ? '· by cart' : '· on foot'}`, 38, 122);
  // chapter pips
  for (let i = 1; i <= 4; i++) {
    ctx.fillStyle = i < state.quest.chapter ? '#f4b942' : i === state.quest.chapter ? '#ffe9b8' : 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(318 + (i - 1) * 22, 40, 7, 0, Math.PI * 2); ctx.fill();
  }
  // district + clock + compass, top-centre
  const district = districtAt(state.player.x, state.player.y);
  const hours = (6 + state.dayPhase * 24) % 24;
  const hh = String(Math.floor(hours)).padStart(2, '0'), mm = String(Math.floor((hours % 1) * 60)).padStart(2, '0');
  const clockIcon = nightAmount() > 0.4 ? '☾' : '☀';
  panel(view.w / 2 - 196, 18, 392, 74);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(district.name, view.w / 2, 48);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '15px Georgia, serif';
  const facing = state.riding ? state.cart.angle : (state.player.facing > 0 ? 0 : Math.PI);
  const dirs = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const dirName = dirs[Math.round(((facing % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8];
  ctx.fillText(`🧭 ${dirName}    ${clockIcon} ${hh}:${mm}    ${state.riding ? '🛒 lantern-cart' : '🥾 on foot'}`, view.w / 2, 76);
  // satchel + stamina, bottom-left
  const shards = state.quest.shardsFound.filter(Boolean).length;
  const beacons = Object.values(state.quest.beaconsLit).filter(Boolean).length;
  panel(18, view.h - 108, 330, 90);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`🎒 ${state.quest.parcel ? 'Mara\'s parcel' : 'Star charts'}   ✦ shards ${shards}/5   🔥 beacons ${beacons}/3`, 36, view.h - 76);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, 36, view.h - 62, 294, 13, 7); ctx.fill();
  ctx.fillStyle = state.player.stamina > 0.25 ? '#57b368' : '#e4572e';
  roundRect(ctx, 36, view.h - 62, 294 * state.player.stamina, 13, 7); ctx.fill();
  ctx.fillStyle = '#bfe3f2'; ctx.font = '13px Georgia, serif';
  ctx.fillText(state.riding ? `cart speed ${Math.round(state.cart.speed / 9)} km/h — Shift to hurry` : 'stamina — hold Shift to sprint', 36, view.h - 32);
  // controls hint, bottom-right
  panel(view.w - 372, view.h - 108, 354, 90);
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('WASD — move     E — talk · ride · light', view.w - 354, view.h - 76);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#d8e6f2';
  ctx.fillText('Shift — sprint / hurry     Space — hop', view.w - 354, view.h - 50);
  ctx.fillText('M — map   click — waypoint   F — lantern   O — music', view.w - 354, view.h - 26);
  drawInteractPrompt();
}

function wrapText(text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line.trim(), x, y + lines * lineH); lines++; line = '';
      if (lines >= maxLines) return;
    }
    line += word + ' ';
  }
  if (line && lines < maxLines) ctx.fillText(line.trim(), x, y + lines * lineH);
}

function drawInteractPrompt() {
  if (state.dialogue || state.mapOpen || !state.started) return;
  const obj = state.objective;
  let prompt = null;
  if (obj.kind !== 'roam' && obj.kind !== 'shard' && Math.hypot(state.player.x - obj.x, state.player.y - obj.y) < 300)
    prompt = obj.kind === 'beacon' ? `E — light the ${obj.label} beacon` : `E — talk to ${obj.label}`;
  else if (state.riding) prompt = 'E — hop off the lantern-cart';
  else if (distance(state.player, state.cart) < 230) prompt = 'E — ride the lantern-cart (cross the vale fast!)';
  else { const npc = nearestNpc(); if (npc) prompt = `E — talk to ${npc.name}`; }
  if (!prompt) return;
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(prompt).width + 52;
  const bounce = Math.sin(state.time * 5) * 3;
  panel(view.w / 2 - w / 2, view.h - 168 + bounce, w, 46, 14);
  ctx.fillStyle = '#ffe9b8'; ctx.fillText(prompt, view.w / 2, view.h - 138 + bounce);
}

function drawDialogue() {
  const d = state.dialogue;
  if (!d) return;
  const w = Math.min(860, view.w - 90), x = (view.w - w) / 2, y = view.h - 238;
  panel(x, y, w, 128, 18);
  ctx.fillStyle = d.npc.hue; roundRect(ctx, x + 22, y + 20, 54, 54, 14); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x + 49, y + 44, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(x + 55, y + 42, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4b942'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(d.npc.name, x + 94, y + 40);
  ctx.fillStyle = '#fff7e6'; ctx.font = '21px Georgia, serif';
  wrapText('“' + d.npc.lines[d.line] + '”', x + 94, y + 72, w - 130, 27, 2);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(d.line < d.npc.lines.length - 1 ? 'E / click ▸' : 'E / click to close', x + w - 24, y + 110);
}

function drawBannerAndToast() {
  if (state.banner && state.time < state.banner.until) {
    const left = state.banner.until - state.time;
    const alpha = Math.min(1, left / 0.8, (4.2 - left) / 0.5 + 0.2);
    ctx.save(); ctx.globalAlpha = Math.max(0, alpha); ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(29,36,51,0.55)';
    const w = Math.max(ctx.measureText(state.banner.title).width, 420) + 90;
    roundRect(ctx, view.w / 2 - w / 2, 116, w, 92, 18); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('✦ ' + state.banner.title + ' ✦', view.w / 2, 162);
    ctx.fillStyle = '#fff7e6'; ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(state.banner.sub, view.w / 2, 192);
    ctx.restore();
  }
  if (state.toast && state.time < state.toast.until) {
    ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center';
    const w = Math.min(view.w - 80, ctx.measureText(state.toast.text).width + 56);
    panel(view.w / 2 - w / 2, view.h - 252, w, 48, 14);
    ctx.fillStyle = '#fff7e6';
    ctx.fillText(state.toast.text, view.w / 2, view.h - 221);
  }
}

function drawTitle() {
  const g = ctx.createLinearGradient(0, 0, 0, view.h);
  g.addColorStop(0, 'rgba(20,28,54,0.62)'); g.addColorStop(0.55, 'rgba(20,28,54,0.30)'); g.addColorStop(1, 'rgba(20,28,54,0.66)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('🏮  A N   O P E N - W O R L D   E R R A N D  🏮', view.w / 2, view.h * 0.2);
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 92px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
  ctx.fillText('Lantern Vale', view.w / 2, view.h * 0.2 + 96);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('— The Cartographer\'s Errand —', view.w / 2, view.h * 0.2 + 142);
  ctx.fillStyle = 'rgba(255,247,230,0.94)'; ctx.font = '20px Georgia, serif';
  ctx.fillText('Five districts, one winding Lantern Road, three beacons to light.', view.w / 2, view.h * 0.2 + 188);
  ctx.fillText('Cross the vale on foot — or borrow Mara\'s lantern-cart and fly.', view.w / 2, view.h * 0.2 + 218);
  const pulse = 1 + Math.sin(state.time * 3.4) * 0.03;
  ctx.save(); ctx.translate(view.w / 2, view.h * 0.72); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#f4b942'; roundRect(ctx, -190, -34, 380, 68, 20); ctx.fill();
  ctx.strokeStyle = '#7b4a12'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3d2c14'; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('▶  Begin the errand', 0, 9);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,247,230,0.9)'; ctx.font = '17px Georgia, serif';
  ctx.fillText('WASD move · Shift sprint · E talk / ride / light · M map · click waypoint · F lantern · O music', view.w / 2, view.h * 0.72 + 76);
}

function drawWinCard() {
  if (!state.won) return;
  panel(view.w / 2 - 330, 210, 660, 150, 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('🗺  Lantern Vale, mapped at last!', view.w / 2, 266);
  ctx.fillStyle = '#fff7e6'; ctx.font = '19px Georgia, serif';
  ctx.fillText('Parcel delivered · beacons lit · stars gathered · map finished.', view.w / 2, 302);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '16px Georgia, serif';
  ctx.fillText('Keep wandering — dawn, dusk and every lantern are still yours.', view.w / 2, 332);
}

function draw() {
  ctx.fillStyle = '#79a85e'; ctx.fillRect(0, 0, view.w, view.h);
  drawWorld();
  // hand-lantern glow around the player after dark
  const night = nightAmount();
  if (night > 0.15 && state.lanternOn) {
    const [px, py] = toScreen(state.player.x, state.player.y - 60);
    const g = ctx.createRadialGradient(px, py, 8, px, py, 230);
    g.addColorStop(0, `rgba(255,196,100,${0.34 * night})`); g.addColorStop(1, 'rgba(255,196,100,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  }
  drawSkyMood(ctx, view, state.time, state.dayPhase, state.motes);
  // soft vignette
  const vg = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,14,28,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, view.w, view.h);
  if (state.started) {
    drawObjectiveEdgeArrow();
    drawHud();
    drawBannerAndToast();
    drawDialogue();
    drawWinCard();
    if (state.mapOpen) drawFullMap(ctx, view, state, state.time);
  } else {
    drawMinimap(ctx, view, state, state.time);
    drawTitle();
  }
  if (state.started && !state.mapOpen) drawMinimap(ctx, view, state, state.time);
}

if (shot) stageShot(shot); else snapCamera();
window.__lanternVale = state;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
