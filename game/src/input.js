// Mouse and keyboard translation: pixels and keys become board tiles and
// named commands. The rules themselves live in main.js.
import { BOARD_X, BOARD_Y, COLS, ROWS, TILE } from './board.js';
import { buttonRects } from './ui.js';

export function tileFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  const x = Math.floor((px - BOARD_X) / TILE);
  const y = Math.floor((py - BOARD_Y) / TILE);
  if (x >= 0 && y >= 0 && x < COLS && y < ROWS) return { x, y, px, py };
  return { x: -1, y: -1, px, py };
}

export function buttonFromEvent(canvas, event, state) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  for (const b of buttonRects(state)) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b.id;
  }
  return null;
}

export function commandFromKey(event) {
  const k = event.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
  if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
  if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
  if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
  if (k === 'Enter') return 'confirm';
  if (k === 'Escape') return 'cancel';
  if (k === 'Tab') return 'next-unit';
  if (k === ' ') return 'end-turn';
  if (k === 'r' || k === 'R') return 'restart';
  if (k === 'q' || k === 'Q') return 'ability';
  return null;
}
