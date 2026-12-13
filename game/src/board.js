// Board geometry, terrain rules, movement ranges and pathfinding for Barisan Lentera.
export const COLS = 10;
export const ROWS = 8;
export const TILE = 72;
export const BOARD_X = 28;
export const BOARD_Y = 112;

export const TERRAIN = {
  '.': { name: 'Moonlit grass', move: 1, defense: 0, evade: 0, attack: 0, note: 'Open ground.' },
  F: { name: 'Pine forest', move: 2, defense: 2, evade: 20, attack: 0, note: '+2 DEF, +20 evade. Slow to cross.' },
  H: { name: 'Lantern hill', move: 2, defense: 1, evade: 10, attack: 2, note: '+2 ATK, +1 DEF, +10 evade.' },
  M: { name: 'Firefly marsh', move: 3, defense: -1, evade: 0, attack: 0, note: 'Very slow, -1 DEF. Avoid ending here.' },
  '~': { name: 'Cold river', move: 99, defense: 0, evade: 0, attack: 0, note: 'Impassable water.' },
  R: { name: 'Standing rock', move: 99, defense: 0, evade: 0, attack: 0, note: 'Blocks movement.' },
  S: { name: 'Lantern shrine', move: 1, defense: 1, evade: 0, attack: 0, note: 'Heals 4 HP at the start of your turn.' },
};

export const MAPS = [
  {
    name: 'Map 1 · The Shrine Crossing',
    rows: [
      '..F....F..',
      '.F..RR..F.',
      '...~~..H..',
      '.H.~~.F...',
      '..F.SS....',
      '...MM.F.R.',
      '.F..MM..F.',
      '....F..H..',
    ],
  },
  {
    name: 'Map 2 · Ember Hollow',
    rows: [
      '.F..H...F.',
      '...RR.F...',
      '..F...~~..',
      '.M..S.~~.H',
      '.M..F.....',
      '...F.RR.F.',
      '.H...MM...',
      '..F..MM.F.',
    ],
  },
];

export const key = (x, y) => x + ',' + y;
export const inBoard = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export function tileCenter(x, y) {
  return { px: BOARD_X + x * TILE + TILE / 2, py: BOARD_Y + y * TILE + TILE / 2 };
}
export function terrainAt(state, x, y) {
  return TERRAIN[state.map.rows[y][x]] || TERRAIN['.'];
}
export function unitAt(state, x, y) {
  return state.units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

// Dijkstra over terrain costs. Occupied tiles block passage, except the mover's own tile.
export function reachableTiles(state, unit) {
  const dist = new Map();
  const prev = new Map();
  const start = key(unit.x, unit.y);
  dist.set(start, 0);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > dist.get(key(cur.x, cur.y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBoard(nx, ny)) continue;
      const step = terrainAt(state, nx, ny).move;
      if (step >= 99) continue;
      const blocker = unitAt(state, nx, ny);
      if (blocker && blocker !== unit) continue;
      const cost = cur.cost + step;
      if (cost > unit.move) continue;
      const k = key(nx, ny);
      if (dist.has(k) && dist.get(k) <= cost) continue;
      dist.set(k, cost);
      prev.set(k, key(cur.x, cur.y));
      queue.push({ x: nx, y: ny, cost });
    }
  }
  return { dist, prev };
}

export function pathTo(reach, unit, x, y) {
  const path = [];
  let k = key(x, y);
  if (!reach.dist.has(k)) return path;
  while (k) {
    const [px, py] = k.split(',').map(Number);
    path.unshift({ x: px, y: py });
    if (px === unit.x && py === unit.y) break;
    k = reach.prev.get(k);
  }
  return path;
}

// Every tile a weapon with [min,max] range can strike from one standing tile.
export function rangeTilesFrom(x, y, min, max) {
  const out = [];
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const d = Math.abs(tx - x) + Math.abs(ty - y);
      if (d >= min && d <= max) out.push({ x: tx, y: ty });
    }
  }
  return out;
}

// Threat area: tiles strikeable from the unit's current tile (shown red).
export function attackTiles(state, unit) {
  return rangeTilesFrom(unit.x, unit.y, unit.rangeMin, unit.rangeMax);
}
