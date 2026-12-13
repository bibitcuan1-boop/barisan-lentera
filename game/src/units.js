// The two forces: four lantern-keepers against the Hollow host. Each class has a
// distinct silhouette, colour, weapon and an ability that combines with the others.
let nextId = 1;

function makeUnit(team, kind, name, title, x, y, stats) {
  return {
    id: nextId++, team, kind, name, title, x, y,
    hp: stats.hp, maxHp: stats.hp, atk: stats.atk, def: stats.def,
    move: stats.move, speed: stats.speed,
    rangeMin: stats.rangeMin, rangeMax: stats.rangeMax,
    color: stats.color, dark: stats.dark, weapon: stats.weapon,
    ability: stats.ability, abilityText: stats.abilityText,
    acted: false, moved: false, guard: 0, marked: 0, slowed: 0, kills: 0,
    px: 0, py: 0, flash: 0,
  };
}

export function playerForce(mapIndex) {
  nextId = 1;
  const lift = mapIndex === 1 ? 3 : 0;
  return [
    makeUnit('player', 'warden', 'Sari', 'Lantern Warden · tank', 1, 3, {
      hp: 30 + lift, atk: 9, def: 4, move: 4, speed: 5, rangeMin: 1, rangeMax: 1,
      color: '#e8a33d', dark: '#8a5410', weapon: 'shield',
      ability: 'Guard Wall', abilityText: 'Sari and adjacent allies gain +3 DEF until next turn.',
    }),
    makeUnit('player', 'archer', 'Bima', 'Roof Archer · range 2-3', 0, 1, {
      hp: 19 + lift, atk: 8, def: 1, move: 4, speed: 9, rangeMin: 2, rangeMax: 3,
      color: '#4fc38a', dark: '#1d6b45', weapon: 'bow',
      ability: 'Mark Prey', abilityText: 'Mark an enemy in range: allies deal +3 damage to it.',
    }),
    makeUnit('player', 'healer', 'Lina', 'Shrine Healer · support', 0, 5, {
      hp: 18 + lift, atk: 4, def: 1, move: 4, speed: 7, rangeMin: 1, rangeMax: 2,
      color: '#f2e3b3', dark: '#a8893a', weapon: 'staff',
      ability: 'Lantern Mend', abilityText: 'Heal an ally in range 1-2 for 10 HP.',
    }),
    makeUnit('player', 'mage', 'Raka', 'Ember Mage · splash', 1, 6, {
      hp: 17 + lift, atk: 10, def: 0, move: 3, speed: 6, rangeMin: 1, rangeMax: 2,
      color: '#e0643c', dark: '#8a2f14', weapon: 'orb',
      ability: 'Ember Burst', abilityText: 'Splash: target and neighbours take damage and are slowed.',
    }),
  ];
}

export function enemyForce(mapIndex) {
  const lift = mapIndex === 1 ? 4 : 0;
  const spots = mapIndex === 1
    ? [[8, 1], [9, 3], [7, 4], [9, 6], [6, 2], [8, 7], [9, 0]]
    : [[8, 2], [9, 4], [7, 5], [9, 1], [6, 3], [8, 6]];
  const kinds = [
    ['brute', 'Gorga', 'Hollow Brute', { hp: 26, atk: 10, def: 3, move: 3, speed: 3, rangeMin: 1, rangeMax: 1, color: '#8e5bd6', dark: '#4c2a7a', weapon: 'club', ability: 'Smash', abilityText: 'Heavy melee.' }],
    ['skirmisher', 'Vex', 'Thorn Skirmisher', { hp: 16, atk: 7, def: 1, move: 5, speed: 10, rangeMin: 1, rangeMax: 1, color: '#c04f8e', dark: '#6e2450', weapon: 'dagger', ability: 'Flank', abilityText: 'Fast, hunts wounded units.' }],
    ['spitter', 'Sibil', 'Venom Spitter', { hp: 15, atk: 7, def: 0, move: 3, speed: 6, rangeMin: 2, rangeMax: 3, color: '#6fbf4a', dark: '#386b1e', weapon: 'spit', ability: 'Venom', abilityText: 'Spits from range 2-3.' }],
    ['brute', 'Morga', 'Hollow Brute', { hp: 24, atk: 9, def: 3, move: 3, speed: 4, rangeMin: 1, rangeMax: 1, color: '#7a4fc0', dark: '#42256e', weapon: 'club', ability: 'Smash', abilityText: 'Heavy melee.' }],
    ['shaman', 'Ula', 'Gloom Shaman', { hp: 16, atk: 6, def: 1, move: 3, speed: 5, rangeMin: 1, rangeMax: 2, color: '#4a7fd6', dark: '#244a80', weapon: 'totem', ability: 'Gloom Mend', abilityText: 'Heals wounded allies.' }],
    ['skirmisher', 'Nix', 'Thorn Skirmisher', { hp: 15, atk: 7, def: 1, move: 5, speed: 11, rangeMin: 1, rangeMax: 1, color: '#b8457e', dark: '#631f45', weapon: 'dagger', ability: 'Flank', abilityText: 'Fast, hunts wounded units.' }],
    ['brute', 'Ragha', 'Ember Brute', { hp: 30, atk: 11, def: 4, move: 3, speed: 3, rangeMin: 1, rangeMax: 1, color: '#d66a3c', dark: '#7a3410', weapon: 'club', ability: 'Smash', abilityText: 'The hollow chief.' }],
  ];
  return spots.map(([x, y], i) => {
    const [kind, name, title, s] = kinds[i];
    return makeUnit('enemy', kind, name, title, x, y, { ...s, hp: s.hp + lift });
  });
}

export function initiativeOrder(units) {
  return units.filter((u) => u.hp > 0).slice().sort((a, b) => b.speed - a.speed || a.id - b.id);
}
