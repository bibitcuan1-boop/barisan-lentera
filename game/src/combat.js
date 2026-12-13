// Combat maths and resolution: forecasts the player can trust, terrain that
// explains every miss, counters, marks, guard, splash and healing.
import { manhattan, terrainAt } from './board.js';

export function effectiveDef(state, unit) {
  return unit.def + terrainAt(state, unit.x, unit.y).defense + (unit.guard > 0 ? 3 : 0);
}

export function hitChance(state, attacker, defender) {
  const cover = terrainAt(state, defender.x, defender.y);
  const perch = terrainAt(state, attacker.x, attacker.y);
  let chance = 88 - cover.evade + (perch.attack > 0 ? 8 : 0);
  if (defender.slowed > 0) chance += 10;
  return Math.max(45, Math.min(98, chance));
}

export function strikeDamage(state, attacker, defender) {
  const perch = terrainAt(state, attacker.x, attacker.y).attack;
  const mark = defender.marked > 0 && attacker.team === 'player' ? 3 : 0;
  return Math.max(1, attacker.atk + perch + mark - effectiveDef(state, defender));
}

export function inWeaponRange(attacker, defender) {
  const d = manhattan(attacker, defender);
  return d >= attacker.rangeMin && d <= attacker.rangeMax;
}

// What the side panel shows before you commit: hit, damage, and the counter.
export function forecast(state, attacker, defender) {
  const dmg = strikeDamage(state, attacker, defender);
  const counter = inWeaponRange(defender, attacker) && defender.hp > dmg;
  return {
    hit: hitChance(state, attacker, defender),
    dmg,
    kills: dmg >= defender.hp,
    counterDmg: counter ? strikeDamage(state, defender, attacker) : 0,
    counterHit: counter ? hitChance(state, defender, attacker) : 0,
    coverName: terrainAt(state, defender.x, defender.y).name,
    coverEvade: terrainAt(state, defender.x, defender.y).evade,
  };
}

function floatText(state, unit, text, color, big) {
  state.floaters.push({ x: unit.x, y: unit.y, text, color, big: !!big, t: 0 });
}
export function announce(state, unit, text, color, big) {
  floatText(state, unit, text, color, big);
}

function applyDamage(state, source, target, amount, label) {
  target.hp = Math.max(0, target.hp - amount);
  target.flash = 1;
  floatText(state, target, '-' + amount + (label ? ' ' + label : ''), '#ffd94a', amount >= 8);
  state.log.unshift(source.name + ' hits ' + target.name + ' for ' + amount + '.');
  if (target.hp === 0) {
    source.kills++;
    state.fallen.push({ x: target.x, y: target.y, team: target.team, name: target.name });
    floatText(state, target, 'FALLEN', '#ff7a5c', true);
    state.log.unshift(target.name + ' has fallen.');
  }
}

// One attack with a possible counter. rng is injectable so staged screenshots
// and tests can force a hit or a miss.
export function resolveAttack(state, attacker, defender, rng) {
  const roll = (rng || Math.random)() * 100;
  const chance = hitChance(state, attacker, defender);
  if (roll < chance) {
    applyDamage(state, attacker, defender, strikeDamage(state, attacker, defender), 'HIT!');
  } else {
    const cover = terrainAt(state, defender.x, defender.y);
    const why = cover.evade > 0 ? 'MISS — ' + cover.name.toLowerCase() + ' cover' : 'MISS';
    floatText(state, defender, why, '#bcd8ff', true);
    state.log.unshift(attacker.name + ' misses ' + defender.name + ' (' + why.toLowerCase() + ').');
  }
  if (defender.hp > 0 && inWeaponRange(defender, attacker)) {
    const counterRoll = (rng || Math.random)() * 100;
    if (counterRoll < hitChance(state, defender, attacker)) {
      applyDamage(state, defender, attacker, strikeDamage(state, defender, attacker), 'COUNTER');
    } else {
      floatText(state, attacker, 'counter missed', '#bcd8ff', false);
    }
  }
}

export function resolveHeal(state, healer, ally, amount) {
  const healed = Math.min(amount, ally.maxHp - ally.hp);
  ally.hp += healed;
  floatText(state, ally, '+' + healed + ' HP', '#8dff9a', true);
  state.log.unshift(healer.name + ' mends ' + ally.name + ' for ' + healed + ' HP.');
  return healed;
}

// Raka's Ember Burst: the target and every enemy beside it burn and slow down.
export function resolveSplash(state, mage, target) {
  const victims = state.units.filter((u) =>
    u.hp > 0 && u.team === 'enemy' && manhattan(u, target) <= 1);
  for (const v of victims) {
    const dmg = Math.max(2, mage.atk - 2 - effectiveDef(state, v));
    applyDamage(state, mage, v, dmg, 'EMBER');
    if (v.hp > 0) v.slowed = 2;
  }
  state.log.unshift(mage.name + "'s Ember Burst catches " + victims.length + ' enemies.');
}
