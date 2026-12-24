// Rendering: terrain blit, props, houses, landmarks, cast, vehicle, sky mood.
// Everything is drawn with canvas paths — no images, no network.
import { WORLD, PALETTE } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const ellipse = (ctx, x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

// Called inside the camera transform: destination is in world coordinates.
export function drawTerrain(ctx, terrain, cam, vw, vh) {
  ctx.drawImage(terrain, cam.x / 2, cam.y / 2, vw / 2, vh / 2, cam.x, cam.y, vw, vh);
}

// ---- props (one painter per kind, all anchored at ground point x,y) ----
function drawTree(ctx, p, t) {
  const s = p.s, sway = Math.sin(t * 1.3 + p.sway) * 3;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, p.x + 8, p.y + 4, 44 * s, 13 * s);
  ctx.fillStyle = '#6e4525'; ctx.fillRect(p.x - 7 * s, p.y - 52 * s, 14 * s, 54 * s);
  const greens = ['#2f7d3c', '#3f9d4e', '#57b368'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath(); ctx.arc(p.x + sway + (i - 1) * 30 * s, p.y - (86 + (i === 1 ? 30 : 0)) * s, (44 - i * 5) * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,120,150,0.8)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(p.x + Math.sin(p.v * 40 + i * 2.4) * 42 * s, p.y - (70 + (i % 3) * 26) * s, 5 * s, 0, Math.PI * 2); ctx.fill(); }
}
function drawPine(ctx, p, t) {
  const s = p.s, sway = Math.sin(t * 1.1 + p.sway) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, p.x + 8, p.y + 4, 36 * s, 11 * s);
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(p.x - 6 * s, p.y - 34 * s, 12 * s, 36 * s);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#2d5a3d', '#356b47', '#3f7d52'][i];
    const w = (52 - i * 13) * s, y = p.y - (30 + i * 42) * s;
    ctx.beginPath(); ctx.moveTo(p.x - w + sway, y); ctx.lineTo(p.x + sway, y - 62 * s); ctx.lineTo(p.x + w + sway, y); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.moveTo(p.x - 14 * s + sway, p.y - 168 * s); ctx.lineTo(p.x + sway, p.y - 196 * s); ctx.lineTo(p.x + 14 * s + sway, p.y - 168 * s); ctx.closePath(); ctx.fill();
}
function drawBamboo(ctx, p, t) {
  const s = p.s;
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ellipse(ctx, p.x, p.y + 3, 30 * s, 9 * s);
  for (let i = -2; i <= 2; i++) {
    const lean = Math.sin(t * 1.6 + p.sway + i) * 6 * s, h = (150 + ((p.v * 90 + i * 37) % 70)) * s;
    ctx.strokeStyle = i % 2 ? '#3f9d4e' : '#58b368'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x + i * 15 * s, p.y); ctx.quadraticCurveTo(p.x + i * 15 * s + lean * 0.4, p.y - h * 0.6, p.x + i * 15 * s + lean, p.y - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,255,220,0.7)'; ctx.lineWidth = 3 * s;
    for (let k = 1; k < 4; k++) { const yy = p.y - h * k / 4; ctx.beginPath(); ctx.moveTo(p.x + i * 15 * s + lean * k / 4 - 5 * s, yy); ctx.lineTo(p.x + i * 15 * s + lean * k / 4 + 5 * s, yy); ctx.stroke(); }
    ctx.fillStyle = '#7ed491';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(p.x + i * 15 * s + lean + (k - 1) * 20 * s, p.y - h + k * 12 * s, 20 * s, 6 * s, (k - 1) * 0.7, 0, Math.PI * 2); ctx.fill(); }
  }
}
function drawPalm(ctx, p, t) {
  const s = p.s, sway = Math.sin(t * 1.4 + p.sway) * 5;
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ellipse(ctx, p.x + 14, p.y + 4, 40 * s, 12 * s);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 22 * s, p.y - 80 * s, p.x + 44 * s + sway, p.y - 140 * s); ctx.stroke();
  ctx.strokeStyle = '#3f9d4e'; ctx.lineWidth = 8 * s;
  for (let i = 0; i < 6; i++) {
    const a = -0.3 - i * 0.55;
    ctx.beginPath(); ctx.moveTo(p.x + 44 * s + sway, p.y - 140 * s);
    ctx.quadraticCurveTo(p.x + 44 * s + sway + Math.cos(a) * 62 * s, p.y - 140 * s + Math.sin(a) * 44 * s - 22 * s,
      p.x + 44 * s + sway + Math.cos(a) * 104 * s, p.y - 140 * s + Math.sin(a) * 62 * s + 26 * s); ctx.stroke();
  }
}
function drawLanternPole(ctx, p, t, night) {
  const s = p.s, sway = Math.sin(t * 2 + p.sway) * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ellipse(ctx, p.x, p.y + 3, 22 * s, 7 * s);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 118 * s); ctx.lineTo(p.x + 40 * s, p.y - 118 * s); ctx.stroke();
  const lx = p.x + 40 * s + sway, ly = p.y - 88 * s;
  if (night > 0.15) {
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120 * s);
    g.addColorStop(0, `rgba(255,180,80,${0.55 * night})`); g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 120 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = night > 0.15 ? '#ffd166' : '#f2c14e';
  ctx.beginPath(); ctx.ellipse(lx, ly, 17 * s, 21 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b23a48'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.ellipse(lx, ly, 17 * s, 21 * s, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx, ly + 21 * s); ctx.lineTo(lx, ly + 38 * s); ctx.stroke();
}
const PROP_PAINTERS = {
  tree: drawTree, pine: drawPine, bamboo: drawBamboo, palm: drawPalm, lanternPole: drawLanternPole,
  rock(ctx, p) { const s = p.s; ctx.fillStyle = 'rgba(0,0,0,0.16)'; ellipse(ctx, p.x + 6, p.y + 3, 34 * s, 10 * s);
    ctx.fillStyle = '#8d99a6'; ctx.beginPath(); ctx.moveTo(p.x - 34 * s, p.y); ctx.lineTo(p.x - 14 * s, p.y - 38 * s); ctx.lineTo(p.x + 16 * s, p.y - 46 * s); ctx.lineTo(p.x + 36 * s, p.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aebac4'; ctx.beginPath(); ctx.moveTo(p.x - 14 * s, p.y - 38 * s); ctx.lineTo(p.x + 16 * s, p.y - 46 * s); ctx.lineTo(p.x + 8 * s, p.y - 12 * s); ctx.closePath(); ctx.fill(); },
  cactus(ctx, p, t) { const s = p.s; ctx.fillStyle = 'rgba(0,0,0,0.15)'; ellipse(ctx, p.x + 6, p.y + 3, 26 * s, 8 * s);
    ctx.strokeStyle = '#3e8e5a'; ctx.lineWidth = 20 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 92 * s); ctx.stroke();
    ctx.lineWidth = 14 * s;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 56 * s); ctx.lineTo(p.x - 30 * s, p.y - 56 * s); ctx.lineTo(p.x - 30 * s, p.y - 84 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 70 * s); ctx.lineTo(p.x + 30 * s, p.y - 70 * s); ctx.lineTo(p.x + 30 * s, p.y - 100 * s); ctx.stroke();
    ctx.fillStyle = '#ff5da2'; ctx.beginPath(); ctx.arc(p.x, p.y - 100 * s, 8 * s, 0, Math.PI * 2); ctx.fill(); },
  grass(ctx, p, t) { const s = p.s, sway = Math.sin(t * 2.2 + p.sway) * 4;
    ctx.strokeStyle = 'rgba(46,110,52,0.85)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * 8 * s, p.y); ctx.quadraticCurveTo(p.x + i * 8 * s + sway * 0.5, p.y - 18 * s, p.x + i * 11 * s + sway, p.y - 32 * s); ctx.stroke(); } },
  flower(ctx, p, t) { const s = p.s, cols = ['#ff5da2', '#ffd166', '#ffffff', '#c39bff'];
    ctx.strokeStyle = '#3e7d44'; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 4; i++) { const fx = p.x + (i - 1.5) * 16 * s, fy = p.y - (16 + (i % 2) * 12) * s;
      ctx.beginPath(); ctx.moveTo(fx, p.y); ctx.lineTo(fx + Math.sin(t * 2 + p.sway + i) * 3, fy); ctx.stroke();
      ctx.fillStyle = cols[(i + ((p.v * 4) | 0)) % 4];
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(fx + Math.cos(k * 1.257) * 7 * s, fy + Math.sin(k * 1.257) * 7 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#f4b942'; ctx.beginPath(); ctx.arc(fx, fy, 4.5 * s, 0, Math.PI * 2); ctx.fill(); } },
  crate(ctx, p) { const s = p.s; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, p.x, p.y + 3, 30 * s, 9 * s);
    ctx.fillStyle = '#b07a45'; ctx.fillRect(p.x - 27 * s, p.y - 54 * s, 54 * s, 54 * s);
    ctx.strokeStyle = '#7d5327'; ctx.lineWidth = 5 * s; ctx.strokeRect(p.x - 27 * s, p.y - 54 * s, 54 * s, 54 * s);
    ctx.beginPath(); ctx.moveTo(p.x - 27 * s, p.y - 54 * s); ctx.lineTo(p.x + 27 * s, p.y); ctx.moveTo(p.x + 27 * s, p.y - 54 * s); ctx.lineTo(p.x - 27 * s, p.y); ctx.stroke(); },
  barrel(ctx, p) { const s = p.s; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, p.x, p.y + 3, 24 * s, 8 * s);
    ctx.fillStyle = '#96683a'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 30 * s, 24 * s, 32 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5f3d1e'; ctx.lineWidth = 5 * s;
    for (const yy of [-52, -30, -8]) { ctx.beginPath(); ctx.ellipse(p.x, p.y + yy * s, 24 * s, 8 * s, 0, 0, Math.PI); ctx.stroke(); } },
  bones(ctx, p) { const s = p.s; ctx.strokeStyle = '#f3ead8'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p.x + (i - 1) * 26 * s, p.y, 30 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } },
};
export function drawProp(ctx, p, t, night) { PROP_PAINTERS[p.kind]?.(ctx, p, t, night); }

// ---- buildings & landmarks ----
export function drawHouse(ctx, h, t, night) {
  const w = h.w, wallH = w * 0.62;
  ctx.fillStyle = 'rgba(0,0,0,0.20)'; ellipse(ctx, h.x + 10, h.y + 6, w * 0.62, 20);
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(h.x - w / 2, h.y - wallH, w, wallH);
  ctx.fillStyle = 'rgba(160,120,80,0.35)'; ctx.fillRect(h.x - w / 2, h.y - 14, w, 14);
  // roof with upturned eaves
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - w * 0.68, h.y - wallH + 6);
  ctx.quadraticCurveTo(h.x, h.y - wallH - w * 0.52, h.x + w * 0.68, h.y - wallH + 6);
  ctx.quadraticCurveTo(h.x, h.y - wallH - w * 0.16, h.x - w * 0.68, h.y - wallH + 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(h.x + i * w * 0.22, h.y - wallH - w * 0.34 + Math.abs(i) * 9); ctx.lineTo(h.x + i * w * 0.3, h.y - wallH + 2); ctx.stroke(); }
  // door + glowing windows
  ctx.fillStyle = '#6e4525'; roundRect(ctx, h.x - 17, h.y - 62, 34, 62, 8); ctx.fill();
  for (const dx of [-w * 0.32, w * 0.32]) {
    ctx.fillStyle = night > 0.2 ? '#ffd98a' : '#bfe3f2';
    roundRect(ctx, h.x + dx - 17, h.y - wallH + 26, 34, 38, 5); ctx.fill();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(h.x + dx, h.y - wallH + 26); ctx.lineTo(h.x + dx, h.y - wallH + 64); ctx.stroke();
  }
  // neon sign (market flavour) + hanging lanterns
  if (night > 0.1) { ctx.save(); ctx.shadowColor = h.neon; ctx.shadowBlur = 22 * night; ctx.fillStyle = h.neon;
    roundRect(ctx, h.x - 34, h.y - wallH - 8, 68, 17, 8); ctx.fill(); ctx.restore(); }
  else { ctx.fillStyle = h.neon; roundRect(ctx, h.x - 34, h.y - wallH - 8, 68, 17, 8); ctx.fill(); }
  for (const dx of [-w * 0.52, w * 0.52]) {
    const lx = h.x + dx + Math.sin(t * 2 + h.seed + dx) * 3, ly = h.y - wallH + 34;
    if (night > 0.15) { const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74);
      g.addColorStop(0, `rgba(255,180,80,${0.5 * night})`); g.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 74, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(lx, ly, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b23a48'; ctx.lineWidth = 2.5; ctx.stroke();
  }
}

export function drawBoat(ctx, b, t) {
  const bob = Math.sin(t * 1.6 + b.x) * 5;
  ctx.save(); ctx.translate(b.x, b.y + bob); ctx.rotate(b.a + Math.sin(t + b.y) * 0.03);
  ctx.fillStyle = 'rgba(0,40,80,0.25)'; ellipse(ctx, 0, 16, 96, 20);
  ctx.fillStyle = b.c;
  ctx.beginPath(); ctx.moveTo(-95, -14); ctx.quadraticCurveTo(0, 34, 95, -14); ctx.lineTo(72, -30); ctx.lineTo(-72, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(-72, -38, 144, 10);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -150); ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath(); ctx.moveTo(4, -146); ctx.quadraticCurveTo(66, -96, 4, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4b942';
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(40, -138); ctx.lineTo(0, -126); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBeaconFlame(ctx, x, y, t, lit, night) {
  if (!lit) { ctx.fillStyle = 'rgba(90,90,110,0.8)'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill(); return; }
  const flick = Math.sin(t * 11 + x) * 4;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 190);
  g.addColorStop(0, `rgba(255,200,90,${0.5 + night * 0.4})`); g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 190, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9f43';
  ctx.beginPath(); ctx.moveTo(x - 17, y + 8); ctx.quadraticCurveTo(x - 6, y - 38 + flick, x, y - 58 + flick);
  ctx.quadraticCurveTo(x + 8, y - 34, x + 17, y + 8); ctx.quadraticCurveTo(x, y + 18, x - 17, y + 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.moveTo(x - 8, y + 6); ctx.quadraticCurveTo(x, y - 30 + flick, x + 8, y + 6); ctx.quadraticCurveTo(x, y + 12, x - 8, y + 6); ctx.fill();
}

export function drawLandmark(ctx, lm, t, night, beaconLit) {
  const { x, y } = lm;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  if (lm.id === 'lighthouse') {
    ellipse(ctx, x + 12, y + 6, 74, 18);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f6ead2' : '#d64550';
      const wBot = 56 - i * 6, wTop = 50 - i * 6, yBot = y - i * 62, yTop = y - (i + 1) * 62;
      ctx.beginPath(); ctx.moveTo(x - wBot, yBot); ctx.lineTo(x - wTop, yTop); ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yBot); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#2b3448'; ctx.fillRect(x - 34, y - 348, 68, 40);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 328, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b23a48'; ctx.beginPath(); ctx.moveTo(x - 44, y - 348); ctx.lineTo(x, y - 398); ctx.lineTo(x + 44, y - 348); ctx.closePath(); ctx.fill();
    if (beaconLit || night > 0.3) { // rotating light beam
      const a = t * 0.55;
      const g = ctx.createLinearGradient(x, y - 328, x + Math.cos(a) * 720, y - 328 + Math.sin(a) * 200);
      g.addColorStop(0, `rgba(255,230,150,${0.4 + night * 0.35})`); g.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 328);
      ctx.lineTo(x + Math.cos(a - 0.1) * 720, y - 328 + Math.sin(a - 0.1) * 720 * 0.42);
      ctx.lineTo(x + Math.cos(a + 0.1) * 720, y - 328 + Math.sin(a + 0.1) * 720 * 0.42); ctx.closePath(); ctx.fill();
    }
    drawBeaconFlame(ctx, x + 92, y - 30, t, beaconLit, night);
  } else if (lm.id === 'shrine') {
    ellipse(ctx, x, y + 8, 150, 26);
    ctx.fillStyle = '#9aa5b1';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 130 + i * 16, y - i * 20, 260 - i * 32, 20);
    for (const dx of [-104, 104]) { ctx.fillStyle = '#c0392b'; ctx.fillRect(x + dx - 13, y - 252, 26, 182); }
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.moveTo(x - 168, y - 252); ctx.quadraticCurveTo(x, y - 292, x + 168, y - 252); ctx.lineTo(x + 150, y - 226); ctx.quadraticCurveTo(x, y - 258, x - 150, y - 226); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 128, y - 196, 256, 20);
    ctx.fillStyle = '#7d5327'; ctx.fillRect(x - 52, y - 150, 104, 82);
    ctx.fillStyle = night > 0.2 ? '#ffd98a' : '#f6ead2'; ctx.fillRect(x - 36, y - 136, 72, 52);
    drawBeaconFlame(ctx, x, y - 330, t, beaconLit, night);
    ctx.fillStyle = '#5a4632'; ctx.fillRect(x - 6, y - 322, 12, 34);
  } else if (lm.id === 'observatory') {
    ellipse(ctx, x, y + 8, 140, 24);
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(x - 104, y - 150, 208, 150);
    ctx.fillStyle = '#cbbfa5'; ctx.fillRect(x - 104, y - 150, 208, 22);
    const dome = ctx.createLinearGradient(x - 120, y - 150, x + 120, y - 300);
    dome.addColorStop(0, '#5a6b8c'); dome.addColorStop(1, '#93a7c9');
    ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(x, y - 148, 122, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b3448'; ctx.fillRect(x - 16, y - 272, 32, 128);
    ctx.save(); ctx.translate(x + 6, y - 238); ctx.rotate(-0.62);
    ctx.fillStyle = '#d9a441'; roundRect(ctx, -16, -118, 32, 150, 12); ctx.fill();
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-20, -128, 40, 20); ctx.restore();
    for (const dx of [-64, 0, 64]) { ctx.fillStyle = night > 0.2 ? '#ffd98a' : '#bfe3f2'; roundRect(ctx, x + dx - 16, y - 104, 32, 44, 6); ctx.fill(); }
    drawBeaconFlame(ctx, x - 152, y - 26, t, beaconLit, night);
  } else if (lm.id === 'windmill') {
    ellipse(ctx, x + 10, y + 6, 84, 18);
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath(); ctx.moveTo(x - 62, y); ctx.lineTo(x - 38, y - 210); ctx.lineTo(x + 38, y - 210); ctx.lineTo(x + 62, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b23a48'; ctx.beginPath(); ctx.moveTo(x - 52, y - 210); ctx.lineTo(x, y - 272); ctx.lineTo(x + 52, y - 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4525'; roundRect(ctx, x - 18, y - 66, 36, 66, 8); ctx.fill();
    ctx.save(); ctx.translate(x, y - 196); ctx.rotate(t * 0.45);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f6ead2'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, -128); ctx.lineTo(52, -118); ctx.lineTo(14, -8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = '#6e4525'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  } else if (lm.id === 'waterfall') {
    ctx.fillStyle = '#7d8b99';
    ctx.beginPath(); ctx.moveTo(x - 210, y + 90); ctx.lineTo(x - 150, y - 230); ctx.lineTo(x + 60, y - 300); ctx.lineTo(x + 190, y - 140); ctx.lineTo(x + 210, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#95a5b5';
    ctx.beginPath(); ctx.moveTo(x - 150, y - 230); ctx.lineTo(x + 60, y - 300); ctx.lineTo(x + 120, y - 90); ctx.lineTo(x - 60, y - 60); ctx.closePath(); ctx.fill();
    const fall = ctx.createLinearGradient(0, y - 280, 0, y + 110);
    fall.addColorStop(0, 'rgba(200,240,255,0.95)'); fall.addColorStop(1, 'rgba(90,180,240,0.85)');
    ctx.fillStyle = fall;
    ctx.beginPath(); ctx.moveTo(x - 44, y - 282); ctx.quadraticCurveTo(x - 30, y - 80, x - 52, y + 104);
    ctx.lineTo(x + 52, y + 104); ctx.quadraticCurveTo(x + 30, y - 80, x + 44, y - 282); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.setLineDash([30, 26]); ctx.lineDashOffset = -t * 130;
    for (const dx of [-26, 0, 26]) { ctx.beginPath(); ctx.moveTo(x + dx, y - 272); ctx.lineTo(x + dx * 1.4, y + 96); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 7; i++) { const r = 26 + ((t * 40 + i * 31) % 56);
      ctx.beginPath(); ctx.ellipse(x + Math.sin(i * 2.2) * 60, y + 112, r * 1.5, r * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,150,190,0.35)';
    ctx.beginPath(); ctx.arc(x, y - 60, 230, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,150,190,0.30)'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,130,0.30)'; ctx.beginPath(); ctx.arc(x, y - 60, 196, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (lm.id === 'arch') {
    ellipse(ctx, x, y + 130, 190, 26);
    for (const dx of [-168, 168]) {
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x + dx - 20, y - 60, 40, 196);
      ctx.fillStyle = '#922b21'; ctx.fillRect(x + dx - 30, y + 118, 60, 24);
    }
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.moveTo(x - 250, y - 84); ctx.quadraticCurveTo(x, y - 150, x + 250, y - 84);
    ctx.lineTo(x + 226, y - 46); ctx.quadraticCurveTo(x, y - 102, x - 226, y - 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4b942'; roundRect(ctx, x - 118, y - 44, 236, 46, 10); ctx.fill();
    ctx.fillStyle = '#7b2d12'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LANTERN MARKET', x, y - 13);
    for (let i = -3; i <= 3; i++) {
      const lx = x + i * 62, ly = y + 26 + Math.abs(i) * 4 + Math.sin(t * 2.4 + i) * 3;
      ctx.strokeStyle = 'rgba(90,60,30,0.7)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lx, y + 2); ctx.lineTo(lx, ly - 14); ctx.stroke();
      if (night > 0.15) { const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
        g.addColorStop(0, `rgba(255,180,80,${0.55 * night})`); g.addColorStop(1, 'rgba(255,180,80,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 66, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = ['#ff5da2', '#ffd166', '#37e0c8'][Math.abs(i) % 3];
      ctx.beginPath(); ctx.ellipse(lx, ly, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'oasis') {
    for (let i = 0; i < 5; i++) drawPalm(ctx, { x: x + Math.cos(i * 1.5) * 210, y: y + Math.sin(i * 1.5) * 120, s: 1.05, sway: i * 1.3, v: i }, t);
  } else if (lm.id === 'peak') {
    ctx.fillStyle = '#d64550';
    ctx.beginPath(); ctx.moveTo(x, y - 268); ctx.lineTo(x + 54, y - 250); ctx.lineTo(x, y - 232); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y - 268); ctx.lineTo(x, y - 206); ctx.stroke();
  }
  // floating name plate
  ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'center';
  const labelY = y - (lm.id === 'lighthouse' ? 448 : lm.id === 'shrine' ? 392 : lm.id === 'observatory' ? 330 : lm.id === 'windmill' ? 318 : lm.id === 'arch' ? 178 : 356);
  const w = ctx.measureText(lm.name).width + 34;
  ctx.fillStyle = 'rgba(29,36,51,0.72)'; roundRect(ctx, x - w / 2, labelY - 30, w, 40, 12); ctx.fill();
  ctx.fillStyle = '#fff7e6'; ctx.fillText(lm.name, x, labelY - 2);
}

// ---- cast: player, NPCs, the lantern-cart ----
export function drawCharacter(ctx, c, t, opts = {}) {
  const s = opts.scale ?? 1, walk = c.moving ? Math.sin(c.walkPhase) : 0;
  const bob = c.moving ? Math.abs(Math.sin(c.walkPhase)) * 5 : Math.sin(t * 2 + c.x * 0.01) * 1.6;
  const jump = c.jumpY ?? 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, c.x, c.y + 4, 27 * s * (1 - jump / 260), 9 * s);
  ctx.save(); ctx.translate(c.x, c.y - bob - jump); ctx.scale((c.facing < 0 ? -1 : 1) * s, s);
  // legs + boots
  ctx.strokeStyle = '#3b4257'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + walk * 17, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(8 - walk * 17, -4); ctx.stroke();
  ctx.fillStyle = '#5a3a20';
  ellipse(ctx, -6 + walk * 19, -2, 11, 6); ellipse(ctx, 8 - walk * 19, -2, 11, 6);
  // coat
  ctx.fillStyle = c.hue;
  ctx.beginPath(); ctx.moveTo(-21, -88); ctx.quadraticCurveTo(0, -100, 21, -88);
  ctx.lineTo(26, -30); ctx.quadraticCurveTo(0, -20, -26, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-3, -92, 6, 58);
  ctx.fillStyle = '#f4b942'; ctx.fillRect(-24, -48, 48, 8); // belt
  // arms
  ctx.strokeStyle = c.hue; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-18, -82); ctx.lineTo(-27 - walk * 12, -46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -82); ctx.lineTo(27 + walk * 12, -46); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(-27 - walk * 12, -44, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(27 + walk * 12, -44, 7, 0, Math.PI * 2); ctx.fill();
  // scarf flowing behind (player signature)
  if (opts.scarf) {
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.moveTo(-8, -96);
    ctx.quadraticCurveTo(-46 - (c.moving ? 16 : 0), -88 + Math.sin(t * 6) * 6, -58 - (c.moving ? 22 : 0), -64 + Math.sin(t * 6 + 1) * 8);
    ctx.quadraticCurveTo(-34, -72, -10, -82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4b942'; ctx.fillRect(-14, -102, 28, 12);
  }
  // head + hair/hat
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -114, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(7, -116, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(9, -106, 6, 0.15, Math.PI * 0.75); ctx.stroke();
  ctx.fillStyle = 'rgba(255,130,130,0.55)'; ctx.beginPath(); ctx.arc(13, -108, 5, 0, Math.PI * 2); ctx.fill();
  const hat = c.hat ?? 'cap';
  if (hat === 'cap') { ctx.fillStyle = '#2e6f8e'; ctx.beginPath(); ctx.arc(0, -122, 22, Math.PI, 0); ctx.fill(); ctx.fillRect(8, -126, 26, 7); }
  else if (hat === 'straw') { ctx.fillStyle = '#ecd29f'; ellipse(ctx, 0, -126, 34, 9); ctx.beginPath(); ctx.arc(0, -126, 18, Math.PI, 0); ctx.fill(); }
  else if (hat === 'bun') { ctx.fillStyle = '#4a4a5a'; ctx.beginPath(); ctx.arc(0, -124, 22, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(-4, -148, 10, 0, Math.PI * 2); ctx.fill(); }
  else if (hat === 'leaf') { ctx.fillStyle = '#3f9d4e'; ctx.beginPath(); ctx.ellipse(6, -140, 24, 10, -0.5, 0, Math.PI * 2); ctx.fill(); }
  else if (hat === 'wrap') { ctx.fillStyle = '#f6ead2'; ctx.beginPath(); ctx.arc(0, -122, 23, Math.PI, 0); ctx.fill(); ctx.fillRect(-23, -128, 46, 12); }
  else if (hat === 'hood') { ctx.fillStyle = '#3b3b98'; ctx.beginPath(); ctx.arc(0, -112, 27, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(20, -92); ctx.lineTo(-20, -92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(2, -112, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(9, -114, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // name label
  if (opts.label) {
    ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(opts.label).width + 28, ly = c.y - 168 * s - jump;
    ctx.fillStyle = 'rgba(29,36,51,0.72)'; roundRect(ctx, c.x - w / 2, ly - 27, w, 36, 11); ctx.fill();
    ctx.fillStyle = opts.labelColor ?? '#fff7e6'; ctx.fillText(opts.label, c.x, ly - 2);
  }
}

export function drawLanternCart(ctx, cart, t, night, rider) {
  const { x, y } = cart, a = cart.angle;
  ctx.fillStyle = 'rgba(0,0,0,0.26)'; ellipse(ctx, x, y + 12, 104, 24);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(a) * 0.06);
  const flip = Math.cos(a) < 0 ? -1 : 1; ctx.scale(flip, 1);
  // wheels with spokes
  for (const dx of [-58, 58]) {
    ctx.save(); ctx.translate(dx, 0); ctx.rotate(cart.wheelSpin * flip);
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.stroke(); }
    ctx.fillStyle = '#f4b942'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // bed + rails + cargo (parcels, map scrolls, a potted sprout)
  ctx.fillStyle = '#8a5a33'; roundRect(ctx, -96, -52, 192, 40, 10); ctx.fill();
  ctx.fillStyle = '#a9713f'; roundRect(ctx, -96, -58, 192, 16, 8); ctx.fill();
  ctx.fillStyle = '#c98a4b'; ctx.fillRect(-78, -92, 52, 38); ctx.fillRect(-16, -84, 42, 30);
  ctx.strokeStyle = '#7d5327'; ctx.lineWidth = 4; ctx.strokeRect(-78, -92, 52, 38);
  ctx.fillStyle = '#f6ead2'; ctx.save(); ctx.translate(42, -76); ctx.rotate(0.5); ctx.fillRect(-8, -34, 16, 62); ctx.restore();
  ctx.fillStyle = '#b23a48'; ctx.beginPath(); ctx.moveTo(66, -58); ctx.lineTo(96, -58); ctx.lineTo(90, -88); ctx.lineTo(72, -88); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f9d4e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(81, -88); ctx.quadraticCurveTo(70, -112, 58, -116); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(81, -88); ctx.quadraticCurveTo(92, -114, 104, -118); ctx.stroke();
  // canopy on poles + string of lanterns
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 8;
  for (const dx of [-88, 88]) { ctx.beginPath(); ctx.moveTo(dx, -52); ctx.lineTo(dx, -168); ctx.stroke(); }
  ctx.fillStyle = '#2e6f8e';
  ctx.beginPath(); ctx.moveTo(-118, -162); ctx.quadraticCurveTo(0, -216, 118, -162);
  ctx.quadraticCurveTo(0, -182, -118, -162); ctx.fill();
  ctx.fillStyle = '#f4b942';
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(i * 26, -166 + Math.abs(i) * 3, 5, 0, Math.PI * 2); ctx.fill(); }
  for (let i = -3; i <= 3; i++) {
    const lx = i * 30, ly = -146 + Math.cos(i * 0.8) * 7 + Math.sin(t * 3 + i) * 2.5;
    if (night > 0.12) { const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 62);
      g.addColorStop(0, `rgba(255,190,90,${0.55 * night})`); g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 62, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = ['#ff5da2', '#ffd166', '#37e0c8'][Math.abs(i) % 3];
    ctx.beginPath(); ctx.ellipse(lx, ly, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // headlamp beam when rolling at night
  if (night > 0.2 && rider) {
    const g = ctx.createLinearGradient(96, -66, 520, -40);
    g.addColorStop(0, `rgba(255,230,160,${0.4 * night})`); g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(96, -66); ctx.lineTo(540, -130); ctx.lineTo(540, 30); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(100, -66, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  if (rider) drawCharacter(ctx, { x, y: y - 52, hue: '#2e86ab', hat: 'cap', facing: Math.cos(a) < 0 ? -1 : 1, moving: false, walkPhase: 0, jumpY: 0 }, t, { scarf: true });
}

export function drawStarShard(ctx, x, y, t) {
  const bobY = Math.sin(t * 2.6 + x) * 9, spin = Math.sin(t * 3 + x) * 0.35;
  const g = ctx.createRadialGradient(x, y + bobY, 2, x, y + bobY, 86);
  g.addColorStop(0, 'rgba(160,220,255,0.75)'); g.addColorStop(1, 'rgba(160,220,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + bobY, 86, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y + bobY); ctx.rotate(spin);
  ctx.fillStyle = '#bfe9ff';
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(13, -10); ctx.lineTo(40, 0); ctx.lineTo(13, 10); ctx.lineTo(0, 40); ctx.lineTo(-13, 10); ctx.lineTo(-40, 0); ctx.lineTo(-13, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Sky mood: tint overlay, sun/moon glow, stars, drifting clouds, birds, fireflies.
export function drawSkyMood(ctx, view, t, dayPhase, particles) {
  const { w, h } = view;
  // dayPhase 0..1 (0 = dawn, 0.5 = dusk, 0.75 = midnight)
  const sunA = dayPhase * Math.PI * 2;
  const daylight = Math.max(0, Math.sin(sunA));
  const night = Math.max(0, -Math.sin(sunA));
  const dusk = Math.max(0, 1 - Math.abs(Math.sin(sunA)) * 2.6);
  if (dusk > 0.05) { ctx.fillStyle = `rgba(255,120,60,${dusk * 0.16})`; ctx.fillRect(0, 0, w, h); }
  if (night > 0.03) { ctx.fillStyle = `rgba(16,22,64,${night * 0.52})`; ctx.fillRect(0, 0, w, h); }
  if (daylight > 0.05) {
    const sx = w * (0.15 + dayPhase * 1.4 % 1 * 0.7), sy = h * 0.16 - daylight * h * 0.05;
    const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 340);
    g.addColorStop(0, `rgba(255,240,190,${0.5 * daylight})`); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  if (night > 0.25) {
    ctx.fillStyle = `rgba(255,255,255,${night * 0.9})`;
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173.3) % w, sy = (i * 97.7) % (h * 0.55);
      const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
      ctx.globalAlpha = night * tw; ctx.fillRect(sx, sy, 2.6, 2.6);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6f1d8'; ctx.beginPath(); ctx.arc(w - 130, 92, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(16,22,64,${night * 0.9})`; ctx.beginPath(); ctx.arc(w - 112, 82, 30, 0, Math.PI * 2); ctx.fill();
  }
  // clouds (soft ellipses drifting with parallax-free screen motion)
  ctx.fillStyle = `rgba(255,255,255,${0.16 + daylight * 0.2})`;
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 431 + t * (9 + i * 2.2)) % (w + 480)) - 240, cy = 46 + (i % 3) * 64;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(cx + k * 56 - 84, cy + Math.sin(k * 2 + i) * 9, 74 - k * 9, 25, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // birds by day
  if (daylight > 0.3) {
    ctx.strokeStyle = 'rgba(40,50,70,0.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 337 + t * 46) % (w + 160)) - 80, by = 90 + i * 34 + Math.sin(t * 2 + i * 2) * 12;
      const flap = Math.sin(t * 9 + i * 1.9) * 7;
      ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx, by);
      ctx.quadraticCurveTo(bx, by - 5, bx + 13, by + flap); ctx.stroke();
    }
  }
  // fireflies / drifting motes from the particle pool
  for (const p of particles) {
    if (p.kind !== 'mote') continue;
    const glow = night > 0.2 ? 0.95 : 0.4;
    ctx.fillStyle = `rgba(255,230,150,${glow * p.life})`;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2); ctx.fill();
  }
  return { daylight, night, dusk };
}

export { WORLD, PALETTE };
