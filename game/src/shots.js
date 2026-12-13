// Staged screenshot states. Each one sets real positions, HP and round, then
// lets the normal renderer draw — no fake overlays, nothing the player
// could not reach in an ordinary game.
import { announce } from './combat.js';

function place(state, name, x, y, hp) {
  const u = state.units.find((v) => v.name === name);
  if (u) { u.x = x; u.y = y; if (hp !== undefined) u.hp = hp; }
  return u;
}

export function stageShot(state, shot) {
  if (!shot) return false;
  state.round = 3;
  // A mid-battle board both forces have fought over.
  place(state, 'Sari', 3, 4, 24);
  place(state, 'Bima', 2, 2, 19);
  place(state, 'Lina', 1, 5, 15);
  place(state, 'Raka', 3, 6, 17);
  place(state, 'Gorga', 6, 4, 18);
  place(state, 'Vex', 5, 2, 12);
  place(state, 'Sibil', 8, 3, 15);
  place(state, 'Morga', 7, 1, 24);
  place(state, 'Ula', 8, 5, 16);
  place(state, 'Nix', 6, 6, 9);
  state.log = ['Round 3 — the Hollow host presses the shrine crossing.'];

  if (shot === 'overview') {
    state.round = 1;
    place(state, 'Sari', 1, 3, 30); place(state, 'Bima', 0, 1, 19);
    place(state, 'Lina', 0, 5, 18); place(state, 'Raka', 1, 6, 17);
    place(state, 'Gorga', 8, 2, 26); place(state, 'Vex', 9, 4, 16);
    place(state, 'Sibil', 7, 5, 15); place(state, 'Morga', 9, 1, 24);
    place(state, 'Ula', 6, 3, 16); place(state, 'Nix', 8, 6, 15);
    const sari = state.units.find((u) => u.name === 'Sari');
    state.selected = sari;
    state.cursor = { x: 3, y: 3 };
    state.log = ['Defeat all 6 Hollow foes. Forest hides, hills hit harder.'];
    return true;
  }
  if (shot === 'move') {
    const bima = state.units.find((u) => u.name === 'Bima');
    const vex = state.units.find((u) => u.name === 'Vex');
    bima.acted = false;
    state.units.find((u) => u.name === 'Sari').guard = 1;
    state.selected = bima;
    state.hoverUnit = vex;
    state.cursor = { x: 5, y: 2 };
    state.pathPreview = [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }];
    state.log = ['Bima lines up a shot on Vex — blue move, red range.', 'Sari holds Guard Wall over the shrine.'];
    return true;
  }
  if (shot === 'attack') {
    const raka = state.units.find((u) => u.name === 'Raka');
    const nix = state.units.find((u) => u.name === 'Nix');
    place(state, 'Raka', 4, 6, 14);
    place(state, 'Nix', 6, 6, 5);
    nix.marked = 2;
    state.selected = raka;
    state.hoverUnit = nix;
    state.cursor = { x: 6, y: 6 };
    announce(state, nix, '-9 HIT!', '#ffd94a', true);
    const vex = state.units.find((u) => u.name === 'Vex');
    announce(state, vex, 'MISS — pine forest cover', '#bcd8ff', true);
    state.floaters.forEach((f) => { f.t = 0.25; });
    state.log = ['Raka hits Nix for 9. Bima missed Vex in the pines.', 'Nix is marked: allies deal +3 damage to it.'];
    return true;
  }
  if (shot === 'victory') {
    state.round = 6;
    for (const u of state.units) {
      if (u.team === 'enemy') {
        state.fallen.push({ x: u.x, y: u.y, team: 'enemy', name: u.name });
        u.hp = 0;
      }
    }
    place(state, 'Sari', 5, 4, 19);
    place(state, 'Bima', 4, 2, 12);
    place(state, 'Lina', 4, 5, 15);
    place(state, 'Raka', 5, 6, 9);
    state.units.find((u) => u.name === 'Sari').kills = 2;
    state.units.find((u) => u.name === 'Bima').kills = 2;
    state.units.find((u) => u.name === 'Raka').kills = 2;
    state.phase = 'over';
    state.won = true;
    state.selected = null;
    state.log = ['The Hollow host is scattered. The lanterns still burn.'];
    return true;
  }
  return false;
}
