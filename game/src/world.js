// World generation: seeded terrain painting, roads, river, props, houses, boats.
// Everything is deterministic from the seed so screenshots stage identically.
import { WORLD, DISTRICTS, LANDMARKS, ROAD_ROUTE, ROAD_BRANCH, RIVER_ROUTE, PALETTE } from './config.js';

export function makeSeededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function districtAt(x, y) {
  let best = DISTRICTS[0], bestD = Infinity;
  for (const d of DISTRICTS) { const dd = dist2(x, y, d.x, d.y); if (dd < bestD) { bestD = dd; best = d; } }
  return best;
}
export function nearestLandmark(x, y, maxDist = 520) {
  let best = null, bestD = maxDist * maxDist;
  for (const l of LANDMARKS) { const dd = dist2(x, y, l.x, l.y); if (dd < bestD) { bestD = dd; best = l; } }
  return best;
}

// Smooth a polyline with quadratic curves through midpoints.
export function traceSmoothPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

function paintDistrictBlobs(ctx, rand) {
  for (const d of DISTRICTS) {
    const g = ctx.createRadialGradient(d.x, d.y, 60, d.x, d.y, d.r);
    g.addColorStop(0, d.ground); g.addColorStop(0.75, d.ground); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.92; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = d.tint;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  // meadow speckle everywhere so no ground reads as flat colour
  for (let i = 0; i < 5200; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,230,0.10)' : 'rgba(20,60,30,0.10)';
    ctx.beginPath(); ctx.ellipse(x, y, 14 + rand() * 42, 7 + rand() * 18, rand() * 3, 0, Math.PI * 2); ctx.fill();
  }
}

function paintSeaAndRiver(ctx, rand) {
  // Dawn Harbor sea, bottom-left, with a scalloped shoreline
  const sea = ctx.createLinearGradient(0, 3000, 1500, WORLD.h);
  sea.addColorStop(0, PALETTE.water); sea.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = sea;
  ctx.beginPath(); ctx.moveTo(0, 3160);
  for (let x = 0; x <= 1500; x += 90) ctx.quadraticCurveTo(x + 45, 3160 + Math.sin(x * 0.01) * 56 - x * 0.1, x + 90, 3160 - (x + 90) * 0.1);
  ctx.lineTo(1500, WORLD.h); ctx.lineTo(0, WORLD.h); ctx.closePath(); ctx.fill();
  // foam + sparkle
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 3170);
  for (let x = 0; x <= 1450; x += 90) ctx.quadraticCurveTo(x + 45, 3170 + Math.sin(x * 0.01) * 56 - x * 0.1, x + 90, 3170 - (x + 90) * 0.1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 260; i++) { const x = rand() * 1400, y = 3220 - x * 0.1 + rand() * 560; if (y < WORLD.h) ctx.fillRect(x, y, 16 + rand() * 30, 3); }
  // sandy beach band
  ctx.strokeStyle = PALETTE.sand; ctx.lineWidth = 46; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 3120);
  for (let x = 0; x <= 1450; x += 90) ctx.quadraticCurveTo(x + 45, 3120 + Math.sin(x * 0.01) * 56 - x * 0.1, x + 90, 3120 - (x + 90) * 0.1);
  ctx.stroke();
  // river from the falls to the sea
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#8fd0f2'; ctx.lineWidth = 92; traceSmoothPath(ctx, RIVER_ROUTE); ctx.stroke();
  ctx.strokeStyle = PALETTE.water; ctx.lineWidth = 68; traceSmoothPath(ctx, RIVER_ROUTE); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 8; ctx.setLineDash([46, 60]);
  traceSmoothPath(ctx, RIVER_ROUTE); ctx.stroke(); ctx.setLineDash([]);
  // ember oasis pool
  const og = ctx.createRadialGradient(3980, 2620, 10, 3980, 2620, 190);
  og.addColorStop(0, '#7fd4e8'); og.addColorStop(1, 'rgba(58,154,217,0)');
  ctx.fillStyle = og; ctx.beginPath(); ctx.ellipse(3980, 2620, 200, 130, 0.4, 0, Math.PI * 2); ctx.fill();
}

function paintDunesAndPeak(ctx, rand) {
  ctx.strokeStyle = 'rgba(180,110,50,0.35)'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 3150 + rand() * 1600, y = 2350 + rand() * 1150, r = 120 + rand() * 260;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  }
  // Watchpeak: layered mountain with snow cap, painted into terrain
  const peak = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); };
  peak(4380, 820, 560, 520, '#6b7f8e'); peak(4380, 820, 430, 470, '#8299a8');
  peak(4380, 560, 190, 260, '#f4f9ff');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.moveTo(4260, 470); ctx.lineTo(4380, 300); ctx.lineTo(4510, 470); ctx.lineTo(4430, 430); ctx.lineTo(4380, 480); ctx.lineTo(4320, 425); ctx.closePath(); ctx.fill();
  peak(3820, 760, 300, 300, '#5d7d6a'); peak(3820, 640, 110, 180, '#eef6ff');
}

function paintRoads(ctx) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const route of [ROAD_ROUTE, ROAD_BRANCH]) {
    ctx.strokeStyle = PALETTE.roadEdge; ctx.lineWidth = 104; traceSmoothPath(ctx, route); ctx.stroke();
    ctx.strokeStyle = PALETTE.road; ctx.lineWidth = 86; traceSmoothPath(ctx, route); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,247,230,0.65)'; ctx.lineWidth = 7; ctx.setLineDash([52, 44]);
    traceSmoothPath(ctx, route); ctx.stroke(); ctx.setLineDash([]);
  }
  // bridges where the road crosses the river
  for (const [x, y, a] of [[1120, 2620, -0.7], [1960, 1030, 0.9]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-150, -58, 300, 116);
    ctx.fillStyle = '#a9713f';
    for (let i = -140; i < 150; i += 34) ctx.fillRect(i, -58, 26, 116);
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-150, -66, 300, 12); ctx.fillRect(-150, 54, 300, 12);
    ctx.restore();
  }
  // market plaza + harbor dock planks
  ctx.fillStyle = '#d9c49a'; ctx.beginPath(); ctx.ellipse(2350, 1580, 330, 250, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,110,70,0.4)'; ctx.lineWidth = 4;
  for (let r = 60; r < 330; r += 54) { ctx.beginPath(); ctx.ellipse(2350, 1580, r, r * 0.76, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = '#8a5a33';
  ctx.save(); ctx.translate(640, 3120); ctx.rotate(0.5); ctx.fillRect(-40, -260, 80, 520);
  ctx.fillStyle = '#a9713f'; for (let i = -250; i < 260; i += 42) ctx.fillRect(-40, i, 80, 30); ctx.restore();
}

// Terrain is painted once onto a half-scale canvas, then blitted each frame.
export function buildTerrainCanvas(seed) {
  const rand = makeSeededRandom(seed * 7919 + 13);
  const c = document.createElement('canvas');
  c.width = WORLD.w / 2; c.height = WORLD.h / 2;
  const ctx = c.getContext('2d');
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#79a85e'; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  paintDistrictBlobs(ctx, rand);
  paintDunesAndPeak(ctx, rand);
  paintSeaAndRiver(ctx, rand);
  paintRoads(ctx);
  return c;
}

function nearRoute(x, y, route, pad) {
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i], [bx, by] = route[i + 1];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (dist2(x, y, ax + t * dx, ay + t * dy) < pad * pad) return true;
  }
  return false;
}
export const onRoad = (x, y) => nearRoute(x, y, ROAD_ROUTE, 95) || nearRoute(x, y, ROAD_BRANCH, 95);
export const inWater = (x, y) => (y > 3180 - x * 0.1 && x < 1500) || nearRoute(x, y, RIVER_ROUTE, 62);

// Scatter props by district flavour; sorted by y at draw time with the cast.
export function scatterProps(seed) {
  const rand = makeSeededRandom(seed * 104729 + 7);
  const props = [];
  const kindsByDistrict = {
    harbor: ['palm', 'palm', 'crate', 'barrel', 'grass', 'flower'],
    bamboo: ['bamboo', 'bamboo', 'bamboo', 'grass', 'flower', 'rock'],
    market: ['lanternPole', 'grass', 'flower', 'crate', 'tree'],
    dunes: ['cactus', 'rock', 'cactus', 'grass', 'bones'],
    highland: ['pine', 'pine', 'pine', 'rock', 'grass'],
    shrine: ['tree', 'tree', 'pine', 'flower', 'rock', 'grass'],
  };
  for (let i = 0; i < 1500; i++) {
    const x = 90 + rand() * (WORLD.w - 180), y = 90 + rand() * (WORLD.h - 180);
    if (onRoad(x, y) || inWater(x, y)) continue;
    if (LANDMARKS.some((l) => dist2(x, y, l.x, l.y) < 190 ** 2)) continue;
    if (dist2(x, y, 2350, 1580) < 360 ** 2) continue; // keep plaza clear
    const kinds = kindsByDistrict[districtAt(x, y).id];
    props.push({ kind: kinds[(rand() * kinds.length) | 0], x, y, s: 0.75 + rand() * 0.7, v: rand(), sway: rand() * 6.28 });
  }
  // lantern poles lining the whole Lantern Road
  for (const route of [ROAD_ROUTE, ROAD_BRANCH]) {
    for (let i = 0; i < route.length - 1; i++) {
      const [ax, ay] = route[i], [bx, by] = route[i + 1];
      const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 330);
      for (let k = 1; k <= steps; k++) {
        const t = k / (steps + 1), side = (k % 2 ? 1 : -1) * 96;
        const nx = -(by - ay) / len, ny = (bx - ax) / len;
        props.push({ kind: 'lanternPole', x: ax + (bx - ax) * t + nx * side, y: ay + (by - ay) * t + ny * side, s: 1, v: rand(), sway: rand() * 6.28 });
      }
    }
  }
  return props.sort((a, b) => a.y - b.y);
}

export function buildHouses() {
  const houses = [];
  const ring = (cx, cy, n, r, palette) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.35;
      houses.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.78, w: 150 + (i % 3) * 26, roof: palette[i % palette.length], neon: ['#ff5da2', '#37e0c8', '#ffd166', '#8b7bff'][i % 4], seed: i * 1.7 });
    }
  };
  ring(2350, 1580, 9, 430, ['#b23a48', '#7b2d8b', '#2e6f8e', '#c96f2e']);       // Lantern Market village
  ring(980, 2720, 5, 300, ['#2e6f8e', '#b23a48', '#3f7d5a']);                  // Dawn Harbor cottages
  houses.push({ x: 1560, y: 2380, w: 160, roof: '#3f7d5a', neon: '#37e0c8', seed: 3 });
  houses.push({ x: 3620, y: 2620, w: 170, roof: '#c96f2e', neon: '#ffd166', seed: 5 });
  houses.push({ x: 3820, y: 1080, w: 165, roof: '#5a4a7a', neon: '#8b7bff', seed: 8 });
  return houses.sort((a, b) => a.y - b.y);
}

export function buildBoats() {
  return [
    { x: 380, y: 3380, a: 0.4, c: '#b23a48' }, { x: 760, y: 3300, a: -0.3, c: '#2e6f8e' },
    { x: 1080, y: 3160, a: 0.9, c: '#3f7d5a' }, { x: 240, y: 3620, a: 1.4, c: '#c96f2e' },
  ];
}
