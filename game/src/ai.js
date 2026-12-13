// Enemy behaviour: shamans mend, skirmishers hunt the wounded, everyone else
// advances through cover and strikes the softest target in reach.
import { manhattan, reachableTiles, terrainAt } from './board.js';
import { inWeaponRange, resolveAttack, resolveHeal } from './combat.js';

function living(state, team) {
  return state.units.filter((u) => u.hp > 0 && u.team === team);
}

function bestTargetFrom(state, enemy, x, y) {
  const ghost = { ...enemy, x, y };
  const targets = living(state, 'player').filter((p) => inWeaponRange(ghost, p));
  if (!targets.length) return null;
  // Prefer a kill, then the lowest HP, then whoever cannot counter well.
  targets.sort((a, b) => (a.hp - b.hp) || (a.atk - b.atk));
  return targets[0];
}

export function planEnemyStep(state, enemy) {
  if (enemy.kind === 'shaman') {
    const wounded = living(state, 'enemy')
      .filter((u) => u !== enemy && u.hp < u.maxHp - 4 && manhattan(enemy, u) <= 2)
      .sort((a, b) => a.hp - b.hp)[0];
    if (wounded) return { type: 'heal', target: wounded };
  }
  const here = bestTargetFrom(state, enemy, enemy.x, enemy.y);
  if (here && enemy.rangeMax > 1) return { type: 'attack', target: here };

  const reach = reachableTiles(state, enemy);
  let best = null;
  for (const k of reach.dist.keys()) {
    const [x, y] = k.split(',').map(Number);
    const target = bestTargetFrom(state, enemy, x, y);
    const nearest = Math.min(...living(state, 'player').map((p) => Math.abs(p.x - x) + Math.abs(p.y - y)));
    const cover = terrainAt(state, x, y).evade + terrainAt(state, x, y).defense * 4;
    // Attacking beats advancing; then closeness; then good cover.
    const score = (target ? 1000 - target.hp : 0) - nearest * 22 + cover;
    if (!best || score > best.score) best = { x, y, target, score };
  }
  if (best && (best.x !== enemy.x || best.y !== enemy.y)) {
    return { type: 'move', x: best.x, y: best.y, target: best.target };
  }
  if (here) return { type: 'attack', target: here };
  return { type: 'wait' };
}

export function executeEnemyStep(state, enemy) {
  const step = planEnemyStep(state, enemy);
  if (step.type === 'heal') {
    resolveHeal(state, enemy, step.target, 8);
  } else if (step.type === 'move') {
    enemy.x = step.x;
    enemy.y = step.y;
    state.log.unshift(enemy.name + ' advances through the dark.');
    if (step.target && step.target.hp > 0) resolveAttack(state, enemy, step.target);
  } else if (step.type === 'attack') {
    resolveAttack(state, enemy, step.target);
  }
  enemy.acted = true;
}
