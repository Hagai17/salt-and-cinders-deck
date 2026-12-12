// The turn engine: playing cards, statuses, enemy intents executing, and
// the draw/discard/exhaust cycle. Pure state mutation plus a floaters queue
// the renderer turns into damage numbers — no DOM in here.

import { BASE_ENERGY, HAND_SIZE, MAX_HAND } from './config.js';
import { cardDef, cardNeedsTarget, potionDef } from './cards.js';
import { sfx } from './audio.js';

const TIMED = ['soaked', 'weak', 'frail'];

export function addFloater(state, target, text, cls = 'dmg') {
  state.floaters.push({ id: state.floaters.length + Math.floor(state.rng() * 1e6), target, text, cls });
  if (state.floaters.length > 14) state.floaters.shift();
}

export function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 30) state.log.shift();
}

export function applyStatus(statuses, key, amount) {
  if (!amount) return;
  statuses[key] = (statuses[key] || 0) + amount;
  if (statuses[key] <= 0) delete statuses[key];
}

function decayTimed(statuses) {
  for (const key of TIMED) {
    if (statuses[key]) {
      statuses[key] -= 1;
      if (statuses[key] <= 0) delete statuses[key];
    }
  }
}

export function startCombat(state, enemies) {
  const run = state.run;
  const combat = {
    enemies,
    drawPile: state.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY,
    energyNext: 0, burnSelfPerTurn: 0,
    playerBlock: 0,
    pstatus: {},
    turn: 1,
    over: null, // 'won' | 'lost'
    lastPlayedUid: null,
  };
  state.combat = combat;
  state.selected = null;
  // Relic opening hooks.
  if (run.relics.includes('brass-lens')) combat.playerBlock += 6;
  if (run.relics.includes('ember-vial')) applyStatus(combat.pstatus, 'strength', 1);
  if (run.relics.includes('spiked-keel')) applyStatus(combat.pstatus, 'thorns', 3);
  if (run.relics.includes('drowned-bell')) {
    for (const e of enemies) applyStatus(e.statuses, 'soaked', 2);
  }
  if (run.relics.includes('storm-lantern')) combat.energy += 1;
  drawCards(state, HAND_SIZE + (run.relics.includes('tide-compass') ? 1 : 0));
  state.banner = enemies.some((e) => e.boss) ? 'The Keeper Below' : 'Your Turn';
  logLine(state, `Turn 1 — ${enemies.map((e) => e.name).join(', ')} block the stair.`);
  return combat;
}

export function drawCards(state, count) {
  const combat = state.combat;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= MAX_HAND) return;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = state.rng.shuffle(combat.discard);
      combat.discard = [];
      logLine(state, 'Discard pile shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    sfx.draw();
  }
}

// Attack damage after Ember, Weak and Soaked, before Block.
export function attackDamage(base, attackerStatuses, defenderStatuses) {
  let dmg = base + (attackerStatuses.strength || 0);
  if (attackerStatuses.weak) dmg = Math.floor(dmg * 0.75);
  if (defenderStatuses.soaked) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function hurtEnemy(state, enemy, rawDamage, { ignoreBlock = false } = {}) {
  let dmg = rawDamage;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) addFloater(state, enemy.uid, `⛨${absorbed}`, 'block');
  }
  enemy.hp -= dmg;
  addFloater(state, enemy.uid, dmg > 0 ? `-${dmg}` : '0', dmg >= 15 ? 'dmg big' : 'dmg');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    state.run.kills += 1;
    addFloater(state, enemy.uid, 'SUNK', 'sunk');
    logLine(state, `${enemy.name} sinks beneath the tide.`);
  }
  return dmg;
}

function hurtPlayer(state, rawDamage, { ignoreBlock = false } = {}) {
  const combat = state.combat;
  let dmg = rawDamage;
  if (!ignoreBlock && combat.playerBlock > 0) {
    const absorbed = Math.min(combat.playerBlock, dmg);
    combat.playerBlock -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) addFloater(state, 'player', `⛨${absorbed}`, 'block');
  }
  state.run.hp -= dmg;
  addFloater(state, 'player', dmg > 0 ? `-${dmg}` : '0', 'hurt');
  if (dmg > 0) sfx.hurt();
  return dmg;
}

function healPlayer(state, amount) {
  const before = state.run.hp;
  state.run.hp = Math.min(state.run.maxHp, state.run.hp + amount);
  const gained = state.run.hp - before;
  if (gained > 0) addFloater(state, 'player', `+${gained}`, 'heal');
  return gained;
}

function gainBlock(state, amount) {
  const combat = state.combat;
  const gained = combat.pstatus.frail ? Math.floor(amount * 0.75) : amount;
  combat.playerBlock += gained;
  addFloater(state, 'player', `⛨+${gained}`, 'block');
  sfx.block();
}

function checkOver(state) {
  const combat = state.combat;
  if (!combat || combat.over) return combat && combat.over;
  if (state.run.hp <= 0) {
    state.run.hp = 0;
    combat.over = 'lost';
    sfx.defeat();
  } else if (combat.enemies.every((e) => e.dead)) {
    combat.over = 'won';
    sfx.victory();
  }
  return combat.over;
}

// Play hand[handIdx] at enemies[targetIdx] (target ignored for self/AoE).
export function playCard(state, handIdx, targetIdx) {
  const combat = state.combat;
  if (!combat || combat.over) return false;
  const instance = combat.hand[handIdx];
  if (!instance) return false;
  const def = cardDef(instance);
  if (def.cost > combat.energy) {
    addFloater(state, 'energy', 'NO ENERGY', 'warn');
    return false;
  }
  const living = combat.enemies.filter((e) => !e.dead);
  let targets = [];
  if (def.fx.aoe) targets = living;
  else if (cardNeedsTarget(def)) {
    const chosen = combat.enemies[targetIdx];
    if (!chosen || chosen.dead) return false;
    targets = [chosen];
  }
  combat.energy -= def.cost;
  combat.hand.splice(handIdx, 1);
  combat.lastPlayedUid = instance.uid;
  state.selected = null;
  state.run.cardsPlayed += 1;
  sfx.cardPlay();
  logLine(state, `Played ${def.name}.`);
  const fx = def.fx;

  if (fx.selfDmg) hurtPlayer(state, fx.selfDmg, { ignoreBlock: true });
  if (fx.block) gainBlock(state, fx.block);
  if (fx.strength) { applyStatus(combat.pstatus, 'strength', fx.strength); addFloater(state, 'player', `✦+${fx.strength}`, 'buff'); }
  if (fx.thorns) { applyStatus(combat.pstatus, 'thorns', fx.thorns); addFloater(state, 'player', `♆+${fx.thorns}`, 'buff'); }
  if (fx.regen) { applyStatus(combat.pstatus, 'regen', fx.regen); addFloater(state, 'player', `✚+${fx.regen}`, 'heal'); }
  if (fx.burnSelf) combat.burnSelfPerTurn += fx.burnSelf;
  if (fx.energy) { combat.energy += fx.energy; addFloater(state, 'energy', `+${fx.energy}`, 'buff'); }
  if (fx.energyNext) combat.energyNext += fx.energyNext;
  if (fx.heal) { healPlayer(state, fx.heal); sfx.heal(); }

  for (const enemy of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        const dmg = attackDamage(fx.dmg, combat.pstatus, enemy.statuses);
        hurtEnemy(state, enemy, dmg);
        if (dmg >= 15) sfx.bigHit(); else sfx.hit();
      }
    }
    if (!enemy.dead) {
      if (fx.burn) { applyStatus(enemy.statuses, 'burn', fx.burn); addFloater(state, enemy.uid, `♨${fx.burn}`, 'burn'); sfx.burn(); }
      if (fx.soaked) { applyStatus(enemy.statuses, 'soaked', fx.soaked); addFloater(state, enemy.uid, `≋${fx.soaked}`, 'soaked'); }
      if (fx.weak) { applyStatus(enemy.statuses, 'weak', fx.weak); addFloater(state, enemy.uid, `⌄${fx.weak}`, 'debuff'); }
      if (fx.frail) { applyStatus(enemy.statuses, 'frail', fx.frail); addFloater(state, enemy.uid, `◇${fx.frail}`, 'debuff'); }
    }
  }
  if (fx.draw) drawCards(state, fx.draw);
  if (fx.exhaust || def.type === 'Power') combat.exhaust.push(instance);
  else combat.discard.push(instance);
  checkOver(state);
  return true;
}

export function usePotion(state, slot) {
  const combat = state.combat;
  const id = state.run.potions[slot];
  if (!combat || combat.over || !id) return false;
  state.run.potions[slot] = null;
  const def = potionDef(id);
  logLine(state, `Drank ${def.name}.`);
  if (id === 'ember-draught') {
    for (const e of combat.enemies.filter((x) => !x.dead)) hurtEnemy(state, e, 14);
    sfx.bigHit();
  } else if (id === 'brine-tonic') { healPlayer(state, 18); sfx.heal(); }
  else if (id === 'lamp-oil') { combat.energy += 2; drawCards(state, 2); }
  checkOver(state);
  return true;
}

function tickBurn(state, statuses, hurt) {
  const burn = statuses.burn || 0;
  if (burn > 0) {
    hurt(burn);
    sfx.burn();
    statuses.burn -= 1;
    if (statuses.burn <= 0) delete statuses.burn;
  }
}

// One enemy executes the intent it telegraphed, then queues its next move.
function executeIntent(state, enemy) {
  const combat = state.combat;
  const intent = enemy.intent;
  if (!intent || enemy.dead) return;
  logLine(state, `${enemy.name}: ${intent.label}.`);
  if (intent.kind === 'attack') {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dmg = attackDamage(intent.n, enemy.statuses, combat.pstatus);
      hurtPlayer(state, dmg);
      const thorns = combat.pstatus.thorns || 0;
      if (thorns > 0 && !enemy.dead) hurtEnemy(state, enemy, thorns);
      if (state.run.hp <= 0) break;
    }
  } else if (intent.kind === 'block') {
    const gained = enemy.statuses.frail ? Math.floor(intent.n * 0.75) : intent.n;
    enemy.block += gained;
    addFloater(state, enemy.uid, `⛨+${gained}`, 'block');
  } else if (intent.kind === 'buff') {
    applyStatus(enemy.statuses, 'strength', intent.n);
    addFloater(state, enemy.uid, `✦+${intent.n}`, 'buff');
  } else if (intent.kind === 'heal') {
    const allies = combat.enemies.filter((e) => !e.dead);
    const target = allies.reduce((a, b) => (a.hp / a.maxHp < b.hp / b.maxHp ? a : b), enemy);
    target.hp = Math.min(target.maxHp, target.hp + intent.n);
    addFloater(state, target.uid, `+${intent.n}`, 'heal');
  } else if (intent.kind === 'debuff') {
    applyStatus(combat.pstatus, intent.status, intent.n);
    addFloater(state, 'player', `${intent.status === 'weak' ? '⌄' : '◇'}${intent.n}`, 'debuff');
  }
  enemy.moveIdx = (enemy.moveIdx + 1) % enemy.moves.length;
  enemy.intent = enemy.moves[enemy.moveIdx];
}

export function endTurn(state) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  state.selected = null;
  // Hand: retained cards stay, the rest are discarded.
  const kept = [];
  for (const instance of combat.hand) {
    if (cardDef(instance).fx.retain) kept.push(instance);
    else combat.discard.push(instance);
  }
  combat.hand = kept;
  decayTimed(combat.pstatus);

  // Enemy phase: burn ticks first, then each telegraphed intent lands.
  state.banner = 'Enemy Turn';
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    enemy.block = 0;
    tickBurn(state, enemy.statuses, (n) => hurtEnemy(state, enemy, n, { ignoreBlock: true }));
    if (checkOver(state)) return;
    executeIntent(state, enemy);
    decayTimed(enemy.statuses);
    if (checkOver(state)) return;
  }

  // New player turn: block falls, energy refills, draw a fresh hand.
  combat.turn += 1;
  state.run.turns += 1;
  combat.playerBlock = 0;
  combat.energy = combat.maxEnergy + combat.energyNext;
  combat.energyNext = 0;
  if (combat.pstatus.regen) healPlayer(state, combat.pstatus.regen);
  if (combat.burnSelfPerTurn) hurtPlayer(state, combat.burnSelfPerTurn, { ignoreBlock: true });
  tickBurn(state, combat.pstatus, (n) => hurtPlayer(state, n, { ignoreBlock: true }));
  if (checkOver(state)) return;
  drawCards(state, HAND_SIZE);
  state.banner = 'Your Turn';
  sfx.turn();
  logLine(state, `Turn ${combat.turn}.`);
}
