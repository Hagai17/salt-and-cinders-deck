// Deterministic screenshot scenes (?shot=cover|map|draft|boss). Each stages
// a real mid-run state through the same run/combat code the game uses —
// real hand, real intents, real map — then render.js draws it. Nothing is
// composited; these are the game's own screens at their richest.

import { makeCard } from './cards.js';
import { spawnEnemy, ENEMY_LIBRARY, BOSS_LIBRARY } from './enemies.js';
import { generateActMap } from './map.js';
import { startCombat } from './combat.js';
import { startNewRun } from './run.js';

function setDeck(state, specs) {
  state.run.deck = specs.map((s) => s.endsWith('+') ? makeCard(s.slice(0, -1), true) : makeCard(s));
}

function setHand(state, specs) {
  state.combat.hand = specs.map((s) => s.endsWith('+') ? makeCard(s.slice(0, -1), true) : makeCard(s));
}

function setPiles(state, draw, discard, exhaust = 0) {
  const filler = () => makeCard('lantern-swing');
  state.combat.drawPile = Array.from({ length: draw }, filler);
  state.combat.discard = Array.from({ length: discard }, filler);
  state.combat.exhaust = Array.from({ length: exhaust }, filler);
}

function enemy(state, id, { hp, intentIdx, statuses = {}, block = 0 } = {}) {
  const def = [...ENEMY_LIBRARY, ...BOSS_LIBRARY].find((e) => e.id === id);
  const e = spawnEnemy(def, state.rng, state.run.act, { boss: BOSS_LIBRARY.includes(def) });
  if (hp) { e.hp = hp; }
  if (intentIdx !== undefined) { e.moveIdx = intentIdx; e.intent = e.moves[intentIdx]; }
  e.statuses = { ...statuses };
  e.block = block;
  return e;
}

const RICH_DECK = [
  'lantern-swing+', 'lantern-swing', 'lantern-swing', 'brass-guard+', 'brass-guard', 'brass-guard',
  'salt-splash', 'kindle', 'tide-lash', 'double-stoke', 'undertow', 'bellows-breath',
  'stoke-the-flame', 'backdraft', 'spike-plating', 'oil-slick',
];

function coverScene(state) {
  startNewRun(state, state.seed);
  const run = state.run;
  run.act = 2;
  run.map = generateActMap(state.rng, 2);
  run.pos = { col: 3, row: 1 };
  run.gold = 187;
  run.hp = 54; run.maxHp = 78;
  run.relics = ['brass-lens', 'ember-vial', 'tide-compass', 'spiked-keel'];
  run.potions = ['ember-draught', 'lamp-oil'];
  setDeck(state, RICH_DECK);
  const enemies = [
    enemy(state, 'ember-golem', { hp: 31, intentIdx: 2, statuses: { burn: 4, soaked: 2 } }),
    enemy(state, 'tide-wraith', { hp: 19, intentIdx: 1, statuses: { soaked: 3 } }),
    enemy(state, 'lantern-ghost', { hp: 24, intentIdx: 0, statuses: { weak: 1 }, block: 6 }),
  ];
  enemies[0].maxHp = 44; enemies[1].maxHp = 28; enemies[2].maxHp = 27;
  startCombat(state, enemies);
  setHand(state, ['undertow', 'backdraft', 'glass-harbor', 'stoke-the-flame', 'cinder-jab']);
  setPiles(state, 9, 6, 1);
  state.combat.energy = 2;
  state.combat.turn = 4;
  state.combat.playerBlock = 14;
  state.combat.pstatus = { strength: 2, thorns: 3 };
  state.selected = 1; // Backdraft raised, aimed at the golem
  state.aimIdx = 0;
  state.banner = 'Your Turn';
  state.floaters = [
    { id: 1, target: enemies[0].uid, text: '-18', cls: 'dmg big' },
    { id: 2, target: 'player', text: '⛨+14', cls: 'block' },
  ];
  state.log = ['Turn 4 — Ember Golem telegraphs Furnace Slam (13).', 'Salt Splash soaked the wraith. Backdraft is ready.'];
  state.screen = 'combat';
}

function mapScene(state) {
  startNewRun(state, state.seed);
  const run = state.run;
  run.act = 2;
  run.map = generateActMap(state.rng, 2);
  // A walked path through the first four columns.
  const path = [1, 1, 2, 1];
  path.forEach((row, col) => { run.map.cols[col][row].done = true; });
  run.pos = { col: 3, row: 1 };
  run.gold = 214;
  run.hp = 61; run.maxHp = 78;
  run.relics = ['brass-lens', 'ember-vial', 'gilded-net'];
  setDeck(state, RICH_DECK.slice(0, 15));
  state.message = 'Gold rings mark the rooms you can reach. The Keeper Below waits at the top of the stair.';
  state.screen = 'map';
}

function draftScene(state) {
  startNewRun(state, state.seed);
  const run = state.run;
  run.act = 2;
  run.gold = 231;
  run.hp = 47; run.maxHp = 78;
  run.relics = ['brass-lens', 'ember-vial', 'tide-compass'];
  setDeck(state, [...RICH_DECK, 'anchor-drop']);
  state.reward = {
    gold: 46,
    choices: [makeCard('lighthouse-beam'), makeCard('tidal-memory'), makeCard('drown-the-bell')],
    relic: 'spiked-keel',
    potion: 'lamp-oil',
    nodeType: 'elite',
  };
  state.screen = 'reward';
}

function bossScene(state) {
  startNewRun(state, state.seed);
  const run = state.run;
  run.act = 3;
  run.map = generateActMap(state.rng, 3);
  run.pos = { col: 6, row: 1 };
  run.gold = 96;
  run.hp = 23; run.maxHp = 90;
  run.relics = ['brass-lens', 'ember-vial', 'storm-lantern', 'iron-rations', 'drowned-bell'];
  run.potions = ['brine-tonic', null];
  setDeck(state, [...RICH_DECK, 'lighthouse-beam+', 'the-long-night', 'drown-the-bell+', 'tidal-memory']);
  const boss = enemy(state, 'keeper-below', { hp: 118, intentIdx: 4, statuses: { burn: 6, soaked: 2, strength: 3 }, block: 12 });
  boss.maxHp = 184;
  const ghost = enemy(state, 'lantern-ghost', { hp: 14, intentIdx: 1, statuses: { weak: 2 } });
  ghost.maxHp = 30;
  startCombat(state, [boss, ghost]);
  setHand(state, ['glass-harbor+', 'lighthouse-beam+', 'bellows-breath+', 'drown-the-bell+', 'still-water']);
  setPiles(state, 7, 11, 2);
  state.combat.energy = 3;
  state.combat.turn = 7;
  state.combat.playerBlock = 9;
  state.combat.pstatus = { strength: 3, thorns: 4, regen: 2 };
  state.selected = 1; // Lighthouse Beam+ aimed at the boss
  state.aimIdx = 0;
  state.banner = 'Your Turn';
  state.floaters = [
    { id: 1, target: boss.uid, text: '♨6', cls: 'burn' },
    { id: 2, target: 'player', text: '-11', cls: 'hurt' },
  ];
  state.log = ['Turn 7 — The Keeper Below winds up Final Extinguishing (26).', 'Burn 6 and Soaked: one beam could end this.'];
  state.screen = 'combat';
}

export const SHOT_SCENES = {
  cover: coverScene,
  map: mapScene,
  draft: draftScene,
  boss: bossScene,
};

export function stageShot(state, name) {
  const scene = SHOT_SCENES[name];
  if (!scene) return false;
  scene(state);
  return true;
}
