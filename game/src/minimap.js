// Cartography UI: the always-on minimap and the full vale map (M).
// Both draw the real terrain thumbnail, the Lantern Road route, landmark
// icons, the player, the cart, the waypoint and the quest objective.
import { WORLD, DISTRICTS, LANDMARKS, ROAD_ROUTE, ROAD_BRANCH } from './config.js';
import { roundRect } from './render.js';

function paintMapBase(ctx, terrain, x, y, w, h) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.save();
  roundRect(ctx, x, y, w, h, 14); ctx.clip();
  ctx.drawImage(terrain, x, y, w, h);
  ctx.fillStyle = 'rgba(255,247,230,0.14)'; ctx.fillRect(x, y, w, h);
  // the route, drawn over the terrain so the road reads at a glance
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const route of [ROAD_ROUTE, ROAD_BRANCH]) {
    ctx.strokeStyle = 'rgba(122,84,40,0.9)'; ctx.lineWidth = Math.max(3, w * 0.012);
    ctx.beginPath();
    route.forEach(([px, py], i) => { const mx = x + px * sx, my = y + py * sy; i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
    ctx.stroke();
    ctx.strokeStyle = '#ffe9b8'; ctx.lineWidth = Math.max(1.6, w * 0.006);
    ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  return { sx, sy };
}

function paintRouteToObjective(ctx, x, y, sx, sy, from, to, t) {
  ctx.save();
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 3.4; ctx.setLineDash([11, 8]);
  ctx.lineDashOffset = -t * 46; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + from.x * sx, y + from.y * sy);
  const mx = x + ((from.x + to.x) / 2) * sx, my = y + ((from.y + to.y) / 2 - 130) * sy;
  ctx.quadraticCurveTo(mx, my, x + to.x * sx, y + to.y * sy);
  ctx.stroke();
  ctx.restore();
}

function paintObjectivePin(ctx, px, py, t, label, scale = 1) {
  const pulse = 1 + Math.sin(t * 4.4) * 0.16;
  ctx.save(); ctx.translate(px, py); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,190,60,0.35)';
  ctx.beginPath(); ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4b942'; ctx.strokeStyle = '#7b4a12'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo(-13, -2, -11, -13);
  ctx.arc(0, -13, 11, Math.PI, 0); ctx.quadraticCurveTo(13, -2, 0, 15); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('!', 0, -8);
  if (label) {
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(29,36,51,0.85)'; roundRect(ctx, -w / 2, -58, w, 25, 8); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(label, 0, -41);
  }
  ctx.restore();
}

export function drawMinimap(ctx, view, world, t) {
  const w = 252, h = Math.round(w * WORLD.h / WORLD.w);
  const x = view.w - w - 18, y = 18;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#2b3448'; roundRect(ctx, x - 7, y - 7, w + 14, h + 14, 18); ctx.fill();
  ctx.restore();
  const { sx, sy } = paintMapBase(ctx, world.terrain, x, y, w, h);
  ctx.save(); roundRect(ctx, x, y, w, h, 14); ctx.clip();
  paintRouteToObjective(ctx, x, y, sx, sy, world.player, world.objective, t);
  for (const lm of LANDMARKS) {
    ctx.fillStyle = 'rgba(29,36,51,0.85)';
    ctx.beginPath(); ctx.arc(x + lm.x * sx, y + lm.y * sy, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(lm.icon, x + lm.x * sx, y + lm.y * sy + 3.5);
  }
  if (world.waypoint) {
    ctx.fillStyle = '#37e0c8';
    ctx.save(); ctx.translate(x + world.waypoint.x * sx, y + world.waypoint.y * sy); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  // cart + player markers
  ctx.fillStyle = '#ff8c42'; ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + world.cart.x * sx, y + world.cart.y * sy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const px = x + world.player.x * sx, py = y + world.player.y * sy;
  ctx.fillStyle = '#2e86ab'; ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  paintObjectivePin(ctx, x + world.objective.x * sx, y + world.objective.y * sy, t, null, 0.62);
  ctx.fillStyle = 'rgba(255,247,230,0.92)'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('LANTERN VALE · M = map', x + 4, y + h + 26);
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('N ↑', x + w - 2, y + h + 26);
}

export function drawFullMap(ctx, view, world, t) {
  ctx.fillStyle = 'rgba(14,18,32,0.78)'; ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(view.w - 150, (view.h - 232) * WORLD.w / WORLD.h);
  const h = w * WORLD.h / WORLD.w;
  const x = (view.w - w) / 2, y = (view.h - h) / 2 - 6;
  // parchment frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#f3e3bc'; roundRect(ctx, x - 22, y - 22, w + 44, h + 44, 22); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#a98f5f'; ctx.lineWidth = 3; roundRect(ctx, x - 13, y - 13, w + 26, h + 26, 17); ctx.stroke();
  const { sx, sy } = paintMapBase(ctx, world.terrain, x, y, w, h);
  ctx.save(); roundRect(ctx, x, y, w, h, 14); ctx.clip();
  paintRouteToObjective(ctx, x, y, sx, sy, world.player, world.objective, t);
  // district names in cartographer's hand
  ctx.textAlign = 'center';
  for (const d of DISTRICTS) {
    ctx.font = 'italic bold 21px Georgia, serif';
    ctx.fillStyle = 'rgba(255,247,230,0.85)';
    ctx.fillText(d.name, x + d.x * sx + 1.5, y + d.y * sy + 42);
    ctx.fillStyle = '#3d2c14';
    ctx.fillText(d.name, x + d.x * sx, y + d.y * sy + 40);
  }
  for (const lm of LANDMARKS) {
    const lx = x + lm.x * sx, ly = y + lm.y * sy;
    ctx.fillStyle = '#2b3448'; ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f4b942'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '14px Georgia, serif'; ctx.fillText(lm.icon, lx, ly + 5);
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(lm.name).width + 18;
    ctx.fillStyle = 'rgba(29,36,51,0.82)'; roundRect(ctx, lx - tw / 2, ly - 44, tw, 24, 8); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.fillText(lm.name, lx, ly - 27);
  }
  if (world.waypoint) {
    ctx.fillStyle = '#0e8f7d'; ctx.save();
    ctx.translate(x + world.waypoint.x * sx, y + world.waypoint.y * sy); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    ctx.fillStyle = '#0e5f54'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('your waypoint', x + world.waypoint.x * sx, y + world.waypoint.y * sy + 34);
  }
  ctx.fillStyle = '#ff8c42'; ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + world.cart.x * sx, y + world.cart.y * sy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7b4a12'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('lantern-cart', x + world.cart.x * sx, y + world.cart.y * sy + 28);
  const px = x + world.player.x * sx, py = y + world.player.y * sy;
  ctx.fillStyle = '#2e86ab'; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#173a52';
  ctx.fillText('YOU', px, py + 34);
  ctx.restore();
  paintObjectivePin(ctx, x + world.objective.x * sx, y + world.objective.y * sy, t, world.objective.label);
  // title + legend + task ribbon
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('🗺  Map of Lantern Vale', view.w / 2, y - 48);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = 'rgba(255,247,230,0.85)';
  ctx.fillText('gold dashes = your route to the task · click the world to drop a waypoint · M or Esc to close', view.w / 2, y + h + 58);
  const task = `TASK — ${world.objective.title}: ${world.objective.task}`;
  ctx.font = 'bold 18px Georgia, serif';
  const tw = Math.min(view.w - 90, ctx.measureText(task).width + 44);
  ctx.fillStyle = 'rgba(29,36,51,0.9)'; roundRect(ctx, view.w / 2 - tw / 2, y + h + 72, tw, 38, 13); ctx.fill();
  ctx.strokeStyle = '#f4b942'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.fillText(task, view.w / 2, y + h + 97);
}
