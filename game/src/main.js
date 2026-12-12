// Boot and dispatch: owns the state, routes every input action to the run /
// combat engines, re-renders, and settles finished fights into rewards.
// ?seed= fixes the tower; ?shot= stages a screenshot scene (see shots.js).

import { cardDef, cardNeedsTarget } from './cards.js';
import { endTurn, playCard, usePotion } from './combat.js';
import { attachInput, swingAimArrow } from './input.js';
import { seedFromQuery } from './random.js';
import { renderApp } from './render.js';
import {
  buyShopItem, cancelDeckPick, chooseEvent, chooseNode, claimReward,
  createState, leaveShop, pickDeckCard, restHeal, restUpgrade,
  settleCombat, shopRemoveCard, startNewRun,
} from './run.js';
import { stageShot } from './shots.js';
import { setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const state = createState(seedFromQuery(window.location.search));
state.muted = false;
state.aimIdx = 0;
let runCounter = 1;
let settleTimer = null;

if (params.get('shot')) stageShot(state, params.get('shot'));

function render() {
  app.innerHTML = renderApp(state);
  const run = state.run;
  status.textContent = state.screen === 'combat' && state.combat
    ? `Combat, turn ${state.combat.turn}. Energy ${state.combat.energy}. ` +
      state.combat.enemies.filter((e) => !e.dead)
        .map((e) => `${e.name} ${e.hp} HP, intends ${e.intent.label}`).join('. ')
    : `${state.screen}. HP ${run.hp} of ${run.maxHp}, gold ${run.gold}, deck ${run.deck.length} cards.`;
}

// When a fight ends, let the final floaters land before the reward screen.
function afterCombatAction() {
  if (state.screen === 'combat' && state.combat && state.combat.over && !settleTimer) {
    settleTimer = setTimeout(() => {
      settleTimer = null;
      settleCombat(state);
      render();
    }, 950);
  }
}

function clickCard(idx) {
  const combat = state.combat;
  if (state.screen !== 'combat' || !combat || combat.over) return;
  const instance = combat.hand[idx];
  if (!instance) return;
  const def = cardDef(instance);
  if (cardNeedsTarget(def)) {
    if (state.selected === idx) { state.selected = null; render(); return; }
    state.selected = idx;
    const firstLiving = combat.enemies.findIndex((e) => !e.dead);
    state.aimIdx = firstLiving < 0 ? 0 : firstLiving;
    sfx.select();
    render();
  } else {
    playCard(state, idx, null);
    render();
    afterCombatAction();
  }
}

function dispatch(action, data) {
  switch (action) {
    case 'start':
      startNewRun(state, state.seed);
      break;
    case 'newrun':
      runCounter += 1;
      startNewRun(state, `${seedFromQuery(window.location.search)}-${runCounter}`);
      break;
    case 'node':
      chooseNode(state, Number(data.col), Number(data.row));
      break;
    case 'card': case 'card-key':
      clickCard(Number(data.i));
      return;
    case 'enemy': {
      const idx = Number(data.i);
      if (state.selected !== null && state.screen === 'combat') {
        playCard(state, state.selected, idx);
        render();
        afterCombatAction();
        return;
      }
      return;
    }
    case 'aim': {
      const idx = Number(data.i);
      if (state.selected !== null && state.combat && !state.combat.enemies[idx]?.dead) {
        state.aimIdx = idx;
        swingAimArrow(app, state.selected, state.combat.hand.length, idx, state.combat.enemies.length);
        app.querySelectorAll('.fighter.enemy').forEach((el, i) => el.classList.toggle('aimed', i === idx));
      }
      return;
    }
    case 'endturn':
      if (state.screen === 'combat') {
        state.floaters = [];
        endTurn(state);
        render();
        afterCombatAction();
        return;
      }
      return;
    case 'potion':
      if (state.screen === 'combat') {
        usePotion(state, Number(data.i));
        render();
        afterCombatAction();
        return;
      }
      return;
    case 'draft':
      claimReward(state, Number(data.i));
      break;
    case 'skip-draft':
      claimReward(state, null);
      break;
    case 'buy':
      buyShopItem(state, Number(data.i));
      break;
    case 'shop-remove':
      shopRemoveCard(state);
      break;
    case 'leave-shop':
      leaveShop(state);
      break;
    case 'rest-heal':
      restHeal(state);
      break;
    case 'rest-upgrade':
      restUpgrade(state);
      break;
    case 'deck-pick':
      pickDeckCard(state, Number(data.i));
      break;
    case 'deck-cancel':
      cancelDeckPick(state);
      break;
    case 'event':
      chooseEvent(state, Number(data.i));
      break;
    case 'help':
      state.showHelp = !state.showHelp;
      break;
    case 'deck':
      state.deckOpen = !state.deckOpen;
      break;
    case 'mute':
      state.muted = !state.muted;
      setMuted(state.muted);
      break;
    case 'escape':
      state.selected = null;
      state.showHelp = false;
      state.deckOpen = false;
      break;
    case 'confirm':
      if (state.screen === 'title') startNewRun(state, state.seed);
      break;
    default:
      return;
  }
  render();
  afterCombatAction();
}

attachInput(app, dispatch);
render();

// Exposed for the maker's play-test harness (read-only convenience).
window.__saltAndCinders = { state, dispatch };
