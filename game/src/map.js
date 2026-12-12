// The branching room map: seven columns of rooms per act, paths braiding
// forward to the boss. The player always sees the whole road ahead and
// chooses which reachable room to enter next — that choice IS the run.

import { MAP_COLUMNS, MAP_ROWS } from './config.js';

// Room-type odds shift as the act deepens: elites and rests come later.
function nodeTypeFor(rng, col) {
  if (col === 0) return 'combat';
  if (col === MAP_COLUMNS - 1) return rng.weighted([['rest', 55], ['shop', 25], ['combat', 20]]);
  const table = [
    ['combat', 46],
    ['elite', col >= 2 ? 16 : 6],
    ['rest', 12],
    ['shop', 10],
    ['event', 12],
    ['treasure', col === 3 ? 10 : 3],
  ];
  return rng.weighted(table);
}

export function generateActMap(rng, act) {
  const cols = [];
  for (let col = 0; col < MAP_COLUMNS; col++) {
    const column = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      column.push({
        col, row,
        type: nodeTypeFor(rng, col),
        next: [],          // rows in the next column this room leads to
        done: false,
        jitterX: (rng() - 0.5) * 0.34,
        jitterY: (rng() - 0.5) * 0.3,
      });
    }
    cols.push(column);
  }
  // Braid paths forward: each room reaches 1-2 rooms in the next column,
  // never jumping more than one row, and every room keeps an incoming path.
  for (let col = 0; col < MAP_COLUMNS - 1; col++) {
    for (const node of cols[col]) {
      const targets = new Set();
      targets.add(Math.max(0, Math.min(MAP_ROWS - 1, node.row + rng.int(-1, 1))));
      if (rng.chance(0.55)) {
        targets.add(Math.max(0, Math.min(MAP_ROWS - 1, node.row + rng.int(-1, 1))));
      }
      node.next = [...targets].sort((a, b) => a - b);
    }
    for (let row = 0; row < MAP_ROWS; row++) {
      const hasIncoming = cols[col].some((n) => n.next.includes(row));
      if (!hasIncoming) {
        const donor = cols[col][Math.max(0, Math.min(MAP_ROWS - 1, row + rng.int(-1, 1)))];
        if (!donor.next.includes(row)) donor.next.push(row);
        donor.next.sort((a, b) => a - b);
      }
    }
  }
  const boss = { col: MAP_COLUMNS, row: 1, type: 'boss', next: [], done: false, jitterX: 0, jitterY: 0 };
  for (const node of cols[MAP_COLUMNS - 1]) node.next = [boss.row];
  return { act, cols, boss };
}

export function nodeAt(map, col, row) {
  if (col === MAP_COLUMNS) return map.boss;
  return map.cols[col] && map.cols[col][row];
}

// Rooms the keeper may enter right now, given where the run stands.
export function reachableNodes(run) {
  const map = run.map;
  if (!run.pos) return map.cols[0].slice();
  const here = nodeAt(map, run.pos.col, run.pos.row);
  if (!here) return [];
  if (here.col === MAP_COLUMNS - 1) return [map.boss];
  return here.next.map((row) => map.cols[here.col + 1][row]);
}

export function isReachable(run, node) {
  return reachableNodes(run).some((n) => n.col === node.col && n.row === node.row);
}

// Pixel position of a node inside the map panel (percent coordinates).
export function nodePosition(node) {
  const x = 6 + (node.col / MAP_COLUMNS) * 86 + (node.jitterX || 0) * 4;
  const y = node.type === 'boss'
    ? 50
    : 14 + (node.row / (MAP_ROWS - 1)) * 72 + (node.jitterY || 0) * 7;
  return { x, y };
}
