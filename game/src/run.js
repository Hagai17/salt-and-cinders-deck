// Run structure: the climb through three acts of branching rooms — combat
// rewards and card drafts, lantern rests, the brass merchant, strange-tide
// events, treasure caches, and the boss that ends each act (and the run).

import { ACTS, PLAYER_MAX_HP, PLAYER_START_GOLD, POTION_SLOTS, REST_HEAL_FRACTION, SHOP_REMOVE_PRICE } from './config.js';
import { draftChoices, makeCard, POTION_LIBRARY, randomRelic, relicDef, starterDeck, upgradeCard } from './cards.js';
import { composeEncounter } from './enemies.js';
import { generateActMap, isReachable, nodeAt } from './map.js';
import { startCombat, logLine } from './combat.js';
import { makeRng } from './random.js';
import { sfx } from './audio.js';

export function createState(seed) {
  const state = {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    run: null,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    selected: null,
    floaters: [],
    log: [],
    banner: '',
    showHelp: false,
    deckOpen: false,
    returnScreen: 'map',
    message: '',
  };
  state.run = freshRun(state);
  return state;
}

function freshRun(state) {
  return {
    act: 1,
    gold: PLAYER_START_GOLD,
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    deck: starterDeck(),
    relics: [],
    potions: Array.from({ length: POTION_SLOTS }, () => null),
    map: generateActMap(state.rng, 1),
    pos: null,
    currentNode: null,
    kills: 0, cardsPlayed: 0, turns: 0, roomsCleared: 0,
    result: null,
  };
}

export function startNewRun(state, seed) {
  state.seed = seed;
  state.rng = makeRng(seed);
  state.run = freshRun(state);
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.floaters = [];
  state.log = [];
  state.screen = 'map';
  state.message = 'The tower floods from below. Climb, keeper.';
  logLine(state, `${ACTS[0].name}. Choose a room.`);
}

export function floorNumber(run) {
  return (run.act - 1) * 8 + (run.pos ? run.pos.col + 1 : 0);
}

// --- entering rooms ---------------------------------------------------------

export function chooseNode(state, col, row) {
  const run = state.run;
  const node = nodeAt(run.map, col, row);
  if (!node || node.done || !isReachable(run, node)) return false;
  run.currentNode = node;
  state.floaters = [];
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const enemies = composeEncounter(state.rng, run.act, node.type);
    startCombat(state, enemies);
    state.screen = 'combat';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'shop') {
    state.shop = generateShop(state);
    state.screen = 'shop';
  } else if (node.type === 'treasure') {
    const gold = state.rng.int(35, 60) + run.act * 10;
    const relic = randomRelic(state.rng, run.relics);
    run.gold += gold;
    if (relic) grantRelic(state, relic);
    state.message = `Sunken cache: +${gold} gold${relic ? ` and the ${relicDef(relic).name}` : ''}.`;
    sfx.coin();
    completeNode(state);
    state.screen = 'map';
  } else if (node.type === 'event') {
    state.event = rollEvent(state);
    state.screen = 'event';
  }
  return true;
}

function completeNode(state) {
  const run = state.run;
  const node = run.currentNode;
  if (node) {
    node.done = true;
    run.pos = { col: node.col, row: node.row };
    run.roomsCleared += 1;
  }
  run.currentNode = null;
}

// --- combat rewards -----------------------------------------------------------

// Called by main when combat.over flips: build the reward screen, or end
// the run in defeat.
export function settleCombat(state) {
  const run = state.run;
  const node = run.currentNode;
  if (state.combat.over === 'lost') {
    run.result = 'defeat';
    state.screen = 'defeat';
    return;
  }
  if (run.relics.includes('salt-cake')) {
    run.hp = Math.min(run.maxHp, run.hp + 4);
  }
  const nodeType = node ? node.type : 'combat';
  let gold = nodeType === 'boss' ? state.rng.int(70, 95)
    : nodeType === 'elite' ? state.rng.int(32, 48)
    : state.rng.int(14, 26) + run.act * 3;
  if (run.relics.includes('gilded-net')) gold = Math.round(gold * 1.25);
  const relic = (nodeType === 'elite' || nodeType === 'boss')
    ? randomRelic(state.rng, run.relics) : null;
  const potion = state.rng.chance(0.35) && run.potions.includes(null)
    ? state.rng.pick(POTION_LIBRARY).id : null;
  state.reward = {
    gold,
    choices: draftChoices(state.rng, 3, { elite: nodeType === 'elite', boss: nodeType === 'boss' }),
    relic, potion, nodeType,
  };
  state.screen = 'reward';
  sfx.coin();
}

// Draft pick (index) or skip (null): take gold/relic/potion, then move on —
// next act after a boss, victory after the third.
export function claimReward(state, choiceIdx) {
  const run = state.run;
  const reward = state.reward;
  if (!reward) return;
  run.gold += reward.gold;
  if (choiceIdx !== null && reward.choices[choiceIdx]) {
    run.deck.push(reward.choices[choiceIdx]);
    logLine(state, 'Drafted a new card into the deck.');
  }
  if (reward.relic) grantRelic(state, reward.relic);
  if (reward.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = reward.potion;
  }
  const wasBoss = reward.nodeType === 'boss';
  state.reward = null;
  state.combat = null;
  completeNode(state);
  if (wasBoss && run.act >= 3) {
    run.result = 'victory';
    state.screen = 'victory';
    sfx.victory();
  } else if (wasBoss) {
    run.act += 1;
    run.map = generateActMap(state.rng, run.act);
    run.pos = null;
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.25));
    state.message = `${ACTS[run.act - 1].name}. The water follows you up.`;
    state.screen = 'map';
  } else {
    state.screen = 'map';
  }
}

export function grantRelic(state, relicId) {
  const run = state.run;
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'iron-rations') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  logLine(state, `Relic gained: ${relicDef(relicId).name}.`);
}

// --- rest ---------------------------------------------------------------------

export function restHeal(state) {
  const run = state.run;
  const fraction = run.relics.includes('keeper-boots') ? 0.5 : REST_HEAL_FRACTION;
  const healed = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * fraction));
  run.hp += healed;
  state.message = `You trim the wick and breathe. +${healed} HP.`;
  sfx.heal();
  completeNode(state);
  state.screen = 'map';
}

export function restUpgrade(state) {
  state.returnScreen = 'rest-done';
  state.screen = 'upgrade';
}

// --- shop -----------------------------------------------------------------------

function generateShop(state) {
  const run = state.run;
  const cards = draftChoices(state.rng, 4, { elite: run.act >= 2 }).map((inst) => ({
    kind: 'card', inst, sold: false,
    price: { common: 48, uncommon: 78, rare: 135 }[cardRarity(inst)] + state.rng.int(-6, 10),
  }));
  const relicId = randomRelic(state.rng, run.relics);
  const items = [...cards];
  if (relicId) items.push({ kind: 'relic', id: relicId, price: 150 + state.rng.int(-15, 25), sold: false });
  items.push({ kind: 'potion', id: state.rng.pick(POTION_LIBRARY).id, price: 42, sold: false });
  return { items, removePrice: SHOP_REMOVE_PRICE, removed: false };
}

function cardRarity(inst) {
  // local require-free lookup through draft pool rarities
  return inst.rarity || rarityOf(inst.id);
}

import { CARD_LIBRARY } from './cards.js';
function rarityOf(id) {
  const def = CARD_LIBRARY.find((c) => c.id === id);
  return def ? def.rarity : 'common';
}

export function buyShopItem(state, idx) {
  const run = state.run;
  const item = state.shop && state.shop.items[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  if (item.kind === 'potion' && !run.potions.includes(null)) {
    state.message = 'Your potion belt is full.';
    return false;
  }
  run.gold -= item.price;
  item.sold = true;
  if (item.kind === 'card') run.deck.push(item.inst);
  else if (item.kind === 'relic') grantRelic(state, item.id);
  else if (item.kind === 'potion') run.potions[run.potions.indexOf(null)] = item.id;
  sfx.coin();
  return true;
}

export function shopRemoveCard(state) {
  if (!state.shop || state.shop.removed || state.run.gold < state.shop.removePrice) return false;
  state.returnScreen = 'shop';
  state.screen = 'remove';
  return true;
}

export function leaveShop(state) {
  state.shop = null;
  completeNode(state);
  state.screen = 'map';
}

// --- deck surgery (upgrade / remove pickers) ------------------------------------

export function pickDeckCard(state, deckIdx) {
  const run = state.run;
  const inst = run.deck[deckIdx];
  if (!inst) return false;
  if (state.screen === 'upgrade') {
    if (inst.up) return false;
    run.deck[deckIdx] = upgradeCard(inst);
    state.message = 'The card comes back sharper, salt-cured and ember-lit.';
    sfx.heal();
    completeNode(state);
    state.screen = 'map';
    return true;
  }
  if (state.screen === 'remove') {
    run.gold -= state.shop.removePrice;
    state.shop.removed = true;
    run.deck.splice(deckIdx, 1);
    state.message = 'The merchant feeds it to the tide. Deck thinned.';
    sfx.coin();
    state.screen = 'shop';
    return true;
  }
  return false;
}

export function cancelDeckPick(state) {
  state.screen = state.returnScreen === 'shop' ? 'shop' : 'rest';
}

// --- events -----------------------------------------------------------------------

const EVENTS = [
  {
    id: 'drowned-shrine',
    title: 'The Drowned Shrine',
    body: 'A shrine to the first keeper, waist-deep in black water. Its offering bowl still glows.',
    choices: [
      { label: 'Offer 40 gold', detail: 'Heal 20 HP', can: (s) => s.run.gold >= 40,
        apply: (s) => { s.run.gold -= 40; s.run.hp = Math.min(s.run.maxHp, s.run.hp + 20); return 'Warmth climbs your arms. +20 HP.'; } },
      { label: 'Pry the bowl loose', detail: 'Gain 65 gold, lose 6 HP', can: () => true,
        apply: (s) => { s.run.gold += 65; s.run.hp = Math.max(1, s.run.hp - 6); return 'It comes free with a scream of brass. +65 gold, -6 HP.'; } },
      { label: 'Bow and leave', detail: 'Nothing happens', can: () => true,
        apply: () => 'The water settles. You climb on.' },
    ],
  },
  {
    id: 'ember-smuggler',
    title: 'The Ember Smuggler',
    body: 'A hooded figure rows a bathtub of coals. "Cards, keeper? Fresh off a sunken deck."',
    choices: [
      { label: 'Buy a mystery card — 55 gold', detail: 'Draft 1 of 3 uncommon cards', can: (s) => s.run.gold >= 55,
        apply: (s) => { s.run.gold -= 55; s.reward = { gold: 0, choices: draftChoices(s.rng, 3, { elite: true }), relic: null, potion: null, nodeType: 'event' }; s.screen = 'reward'; return 'She fans three salt-stiff cards.'; } },
      { label: 'Trade a story', detail: 'Upgrade a random card', can: () => true,
        apply: (s) => { const pool = s.run.deck.filter((c) => !c.up); if (pool.length) { const c = s.rng.pick(pool); const i = s.run.deck.indexOf(c); s.run.deck[i] = upgradeCard(c); } return 'She laughs, and your deck feels heavier with meaning.'; } },
      { label: 'Wave her off', detail: 'Nothing happens', can: () => true,
        apply: () => 'Her coals hiss away into the dark.' },
    ],
  },
  {
    id: 'tide-pool',
    title: 'The Singing Tide Pool',
    body: 'The pool hums your name in a voice like wet glass. Something glints at the bottom.',
    choices: [
      { label: 'Reach in', detail: '50%: a relic. 50%: lose 10 HP', can: () => true,
        apply: (s) => { if (s.rng.chance(0.5)) { const r = randomRelic(s.rng, s.run.relics); if (r) { grantRelic(s, r); return `Your hand closes on the ${relicDef(r).name}.`; } } s.run.hp = Math.max(1, s.run.hp - 10); return 'Teeth. Definitely teeth. -10 HP.'; } },
      { label: 'Drink deep', detail: 'Heal 12 HP, gain a random card', can: () => true,
        apply: (s) => { s.run.hp = Math.min(s.run.maxHp, s.run.hp + 12); s.run.deck.push(draftChoices(s.rng, 1)[0]); return 'It tastes of storms. +12 HP and a card joins your deck.'; } },
      { label: 'Keep climbing', detail: 'Nothing happens', can: () => true,
        apply: () => 'The humming fades behind you.' },
    ],
  },
];

function rollEvent(state) {
  return state.rng.pick(EVENTS);
}

export function chooseEvent(state, idx) {
  const event = state.event;
  if (!event) return false;
  const choice = event.choices[idx];
  if (!choice || !choice.can(state)) return false;
  const result = choice.apply(state);
  state.message = result;
  state.event = null;
  if (state.screen !== 'reward') {
    completeNode(state);
    state.screen = 'map';
  } else {
    // event draft: complete the node when the draft resolves
    const node = state.run.currentNode;
    if (node) { node.done = true; state.run.pos = { col: node.col, row: node.row }; state.run.roomsCleared += 1; state.run.currentNode = null; }
  }
  return true;
}

export { makeCard };
