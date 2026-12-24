// Lantern Vale — world constants, districts, landmarks and palette.
// One job: describe the vale. Generation lives in world.js, drawing in render.js.

export const WORLD = { w: 5200, h: 3800 };
export const VIEW_ZOOM = 0.62;          // world units -> screen px at 1280 wide
export const DAY_LENGTH_SECONDS = 240;  // a full day-night cycle while exploring

export const DISTRICTS = [
  { id: 'harbor',   name: 'Dawn Harbor',       x: 780,  y: 2980, r: 980,  ground: '#7fb069', tint: 'rgba(255,183,120,0.20)', banner: 'Salt air, gulls, and boats that remember every tide.' },
  { id: 'bamboo',   name: 'Bamboo Grove',      x: 1520, y: 2180, r: 900,  ground: '#4e9a51', tint: 'rgba(120,255,170,0.14)', banner: 'Ten thousand green spears whispering in the wind.' },
  { id: 'market',   name: 'Lantern Market',    x: 2350, y: 1580, r: 880,  ground: '#8a9a5b', tint: 'rgba(255,120,180,0.13)', banner: 'Neon signs, noodle steam, and a thousand paper moons.' },
  { id: 'dunes',    name: 'Ember Dunes',       x: 3750, y: 2880, r: 1050, ground: '#e0aa6e', tint: 'rgba(255,110,60,0.16)',  banner: 'The sand glows faintly where the old road sleeps.' },
  { id: 'highland', name: 'Pine Highlands',    x: 3950, y: 880,  r: 1050, ground: '#5d7d6a', tint: 'rgba(170,210,255,0.16)', banner: 'Cold pines, thin air, and the peak that watches the vale.' },
  { id: 'shrine',   name: 'Shrine Hills',      x: 1500, y: 780,  r: 920,  ground: '#6fa287', tint: 'rgba(255,220,150,0.14)', banner: 'Stone steps, moss, and bells nobody rings.' },
];

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Dawn Lighthouse',   x: 430,  y: 3220, icon: '▲', beacon: true },
  { id: 'waterfall',  name: 'Singing Falls',     x: 920,  y: 1120, icon: '≈' },
  { id: 'shrine',     name: 'Hill Shrine',       x: 1720, y: 760,  icon: '⛩', beacon: true },
  { id: 'arch',       name: 'Market Arch',       x: 2350, y: 1420, icon: '⌒' },
  { id: 'windmill',   name: 'Old Windmill',      x: 2920, y: 2050, icon: '✳' },
  { id: 'observatory',name: 'Star Observatory',  x: 3420, y: 720,  icon: '◉', beacon: true },
  { id: 'peak',       name: 'Watchpeak',         x: 4380, y: 560,  icon: '△' },
  { id: 'oasis',      name: 'Ember Oasis',       x: 3980, y: 2620, icon: '○' },
];

// The Lantern Road: one winding route tying every district together.
// The cart can drive it end to end; on foot it is a long, pretty walk.
export const ROAD_ROUTE = [
  [860, 2960], [1180, 2680], [1520, 2320], [1850, 1980], [2180, 1720],
  [2350, 1520], [2150, 1200], [1900, 920], [1720, 800], [2150, 700],
  [2750, 680], [3420, 760], [3950, 900], [4380, 640],
];
export const ROAD_BRANCH = [
  [2350, 1520], [2700, 1900], [2920, 2080], [3300, 2450], [3750, 2820], [3980, 2640],
];

export const RIVER_ROUTE = [
  [920, 1120], [860, 1500], [980, 1900], [820, 2350], [700, 2780], [560, 3250],
];

export const NPC_CAST = [
  { id: 'mara',   name: 'Mara the Cartographer', x: 1010, y: 2880, hue: '#e4572e', hat: 'cap',
    lines: ['You came! The vale has been waiting for its map.', 'Take this parcel to Elder Jun at the Lantern Market.', 'The road is long — borrow my lantern-cart if you like.'] },
  { id: 'jun',    name: 'Elder Jun',             x: 2380, y: 1560, hue: '#7b2d8b', hat: 'bun',
    lines: ['Ah, Mara\'s parcel — the new star charts!', 'Light the three beacons and the vale will draw itself.', 'Shrine, observatory, lighthouse. Mind the dark between.'] },
  { id: 'pip',    name: 'Pip the Fisher',        x: 700,  y: 3010, hue: '#2e86ab', hat: 'straw',
    lines: ['Fish bite best when the lanterns come on.', 'Saw a star shard glitter near the Singing Falls once.'] },
  { id: 'sana',   name: 'Sana of the Grove',     x: 1560, y: 2140, hue: '#3f9d4e', hat: 'leaf',
    lines: ['The bamboo grows a hand-span a day. So do I, almost.', 'Sprint with Shift — but watch your breath, traveller.'] },
  { id: 'otto',   name: 'Otto the Dune-Walker',  x: 3680, y: 2800, hue: '#c98a2d', hat: 'wrap',
    lines: ['Crossed the Ember Dunes on foot. Twice. For fun.', 'The cart is faster. My pride is slower to admit it.'] },
  { id: 'vesper', name: 'Vesper, Star-Keeper',   x: 3460, y: 820,  hue: '#3b3b98', hat: 'hood',
    lines: ['Five star shards fell over the vale last winter.', 'Gather them, and Mara can finish the last page.'] },
];

export const STAR_SHARDS = [
  [920, 1240], [1580, 1980], [2920, 1920], [3980, 2480], [4380, 760],
];

export const PALETTE = {
  ink: '#1d2433', paper: '#fff7e6', gold: '#f4b942', lantern: '#ffb347',
  water: '#3a9ad9', waterDeep: '#2273b8', sand: '#ecd29f', road: '#cbb489',
  roadEdge: '#a98f5f', grassDark: '#3e7d44', pine: '#2d5a3d', bamboo: '#58b368',
};
