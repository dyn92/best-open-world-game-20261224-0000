// Cast movement: the cartographer on foot, the lantern-cart vehicle, NPC wander.
import { WORLD } from './config.js';
import { inWater, onRoad } from './world.js';

export function createPlayer(x, y) {
  return { x, y, vx: 0, vy: 0, facing: 1, moving: false, walkPhase: 0, hue: '#2e86ab', hat: 'cap',
           stamina: 1, jumpY: 0, jumpV: 0, speedNow: 0 };
}
export function createCart(x, y) {
  return { x, y, angle: 0, speed: 0, wheelSpin: 0, rider: false };
}

const clampToWorld = (c, pad = 70) => {
  c.x = Math.max(pad, Math.min(WORLD.w - pad, c.x));
  c.y = Math.max(pad, Math.min(WORLD.h - pad, c.y));
};

// Foot travel: walk 330 u/s, sprint 560 with stamina, wading slows you down.
export function updatePlayerOnFoot(player, input, dt, particles) {
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  const sprinting = input.sprint && player.stamina > 0.02 && (dx || dy);
  let speed = sprinting ? 565 : 335;
  if (inWater(player.x, player.y)) speed *= 0.52;           // wading the river / shallows
  else if (onRoad(player.x, player.y)) speed *= 1.12;       // the Lantern Road is kind to feet
  player.moving = !!(dx || dy);
  if (player.moving) {
    player.x += (dx / len) * speed * dt;
    player.y += (dy / len) * speed * dt;
    if (dx) player.facing = dx > 0 ? 1 : -1;
    player.walkPhase += dt * (sprinting ? 13.5 : 9.5);
    player.speedNow = speed;
    if (sprinting) player.stamina = Math.max(0, player.stamina - dt * 0.24);
    if (Math.random() < dt * (sprinting ? 16 : 7)) {
      particles.push({ kind: 'dust', x: player.x - dx * 18, y: player.y - 2, vx: -dx * 26 + (Math.random() - 0.5) * 30,
        vy: -14 - Math.random() * 22, life: 0.85, r: 5 + Math.random() * 7 });
    }
  } else {
    player.speedNow = 0;
    player.stamina = Math.min(1, player.stamina + dt * 0.3);
  }
  if (!sprinting && player.moving) player.stamina = Math.min(1, player.stamina + dt * 0.1);
  // hop (Space)
  if (input.jump && player.jumpY === 0) player.jumpV = 430;
  if (player.jumpV !== 0 || player.jumpY > 0) {
    player.jumpY += player.jumpV * dt; player.jumpV -= 1500 * dt;
    if (player.jumpY <= 0) { player.jumpY = 0; player.jumpV = 0; }
  }
  clampToWorld(player);
}

// Vehicle travel: the lantern-cart crosses the whole vale roughly twice as
// fast as sprinting, faster still on the road, and throws up dust/wake.
export function updateCartDriving(cart, player, input, dt, particles) {
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const boost = input.sprint ? 1.45 : 1;
  let top = 880 * boost;
  if (onRoad(cart.x, cart.y)) top *= 1.22;
  if (inWater(cart.x, cart.y)) top *= 0.45;
  if (dx || dy) {
    const target = Math.atan2(dy, dx);
    let diff = target - cart.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    cart.angle += diff * Math.min(1, dt * 5.2);            // steering eases toward input
    cart.speed = Math.min(top, cart.speed + dt * 900);
  } else {
    cart.speed = Math.max(0, cart.speed - dt * 620);       // roll to a stop
  }
  cart.x += Math.cos(cart.angle) * cart.speed * dt;
  cart.y += Math.sin(cart.angle) * cart.speed * dt;
  cart.wheelSpin += (cart.speed * dt) / 30;
  clampToWorld(cart, 110);
  player.x = cart.x; player.y = cart.y - 52;
  player.moving = cart.speed > 30; player.speedNow = cart.speed;
  if (cart.speed > 120 && Math.random() < dt * 30) {
    const wet = inWater(cart.x, cart.y);
    particles.push({ kind: wet ? 'splash' : 'dust',
      x: cart.x - Math.cos(cart.angle) * 84 + (Math.random() - 0.5) * 40,
      y: cart.y + 8 + (Math.random() - 0.5) * 16,
      vx: -Math.cos(cart.angle) * 90 + (Math.random() - 0.5) * 60,
      vy: -30 - Math.random() * 55, life: 0.9, r: 6 + Math.random() * 10 });
  }
}

// NPCs amble around their home spot and turn to face the player up close.
export function updateNpc(npc, player, dt, t) {
  if (!npc.home) { npc.home = { x: npc.x, y: npc.y }; npc.phase = Math.random() * 6.28; npc.walkPhase = 0; }
  const nearPlayer = Math.hypot(player.x - npc.x, player.y - npc.y) < 260;
  if (nearPlayer) {
    npc.moving = false;
    npc.facing = player.x >= npc.x ? 1 : -1;
    return;
  }
  const tx = npc.home.x + Math.cos(t * 0.14 + npc.phase) * 130;
  const ty = npc.home.y + Math.sin(t * 0.11 + npc.phase * 1.7) * 74;
  const dx = tx - npc.x, dy = ty - npc.y, d = Math.hypot(dx, dy);
  npc.moving = d > 14;
  if (npc.moving) {
    npc.x += (dx / d) * 62 * dt; npc.y += (dy / d) * 62 * dt;
    npc.facing = dx >= 0 ? 1 : -1; npc.walkPhase += dt * 7.5;
  }
}
