// Rendering: builds the whole stage as HTML from state — HUD, battlefield
// with telegraphed intents, the fanned hand, branching map, drafts, shop,
// rest, events and end screens. Creature art is inline SVG silhouettes;
// cards are DOM so their text stays crisp at any size.

import { ACTS, NODE_INFO, STATUS_INFO } from './config.js';
import { cardDef, potionDef, relicDef } from './cards.js';
import { intentDisplay } from './enemies.js';
import { isReachable, nodePosition } from './map.js';
import { floorNumber } from './run.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// --- creature silhouettes -----------------------------------------------------
// Two-tone painted shapes: deep-sea body, brass rim, ember glow accents.

export function enemyArt(kind) {
  const eyes = (x1, x2, y, r = 3.4) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" class="glow-eye"/><circle cx="${x2}" cy="${y}" r="${r}" class="glow-eye"/>`;
  switch (kind) {
    case 'wraith': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="sil" d="M60 8 C38 8 28 30 30 52 L24 108 L38 96 L48 112 L60 98 L72 112 L82 96 L96 108 L90 52 C92 30 82 8 60 8Z"/>
      <path class="sil-dark" d="M60 22 C46 22 40 36 41 50 C42 66 50 74 60 74 C70 74 78 66 79 50 C80 36 74 22 60 22Z"/>
      ${eyes(52, 68, 48)}<path class="maw" d="M50 62 Q60 56 70 62 Q60 70 50 62Z"/>
      <path class="rim" d="M30 52 C28 30 38 8 60 8"/></svg>`;
    case 'crab': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="leg" d="M28 78 L8 96 M34 86 L16 106 M92 78 L112 96 M86 86 L104 106"/>
      <ellipse class="sil" cx="60" cy="68" rx="38" ry="27"/>
      <path class="sil-dark" d="M28 62 Q60 40 92 62 Q60 52 28 62Z"/>
      <circle class="sil" cx="18" cy="44" r="15"/><circle class="sil" cx="102" cy="44" r="15"/>
      <path class="sil-dark" d="M18 44 L6 30 L26 34Z M102 44 L114 30 L94 34Z"/>
      <path class="leg" d="M50 44 L46 30 M70 44 L74 30"/>${eyes(46, 74, 27, 4)}
      <path class="maw" d="M48 78 Q60 84 72 78"/></svg>`;
    case 'golem': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="sil" d="M40 30 L14 52 L10 88 L26 96 L36 72Z M82 30 L108 50 L112 86 L96 96 L86 72Z"/>
      <circle class="sil" cx="17" cy="92" r="11"/><circle class="sil" cx="105" cy="92" r="11"/>
      <path class="sil" d="M36 36 L50 14 L74 15 L88 36 L92 82 L79 110 L43 110 L30 82Z"/>
      <path class="sil-dark" d="M45 38 L61 27 L78 39 L74 57 L48 57Z"/>${eyes(54, 69, 45, 3.2)}
      <path class="maw" d="M52 52 Q61 57 71 52 L68 58 Q61 61 55 58Z"/>
      <circle cx="61" cy="82" r="12" class="ember-core"/><circle cx="61" cy="82" r="5.5" class="ember-hot"/>
      <path class="crack" d="M61 70 L53 59 M61 94 L69 105 M49 82 L38 77 M73 82 L84 87"/>
      <path class="rim" d="M36 36 L50 14 L74 15"/></svg>`;
    case 'ghost': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="leg" d="M60 6 L60 20"/><circle class="brass-fill" cx="60" cy="8" r="5"/>
      <path class="sil" d="M38 26 Q60 14 82 26 L86 78 Q60 90 34 78Z"/>
      <path class="sil-dark" d="M46 32 L74 32 L76 72 Q60 80 44 72Z"/>
      <path class="flame" d="M60 40 C50 52 52 64 60 70 C68 64 70 52 60 40Z"/>
      ${eyes(53, 67, 56, 2.6)}
      <path class="wisp" d="M44 84 Q40 100 48 110 M60 88 Q58 104 66 112 M76 84 Q80 100 72 110"/></svg>`;
    case 'eel': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="eel-body" d="M14 96 C40 96 34 62 58 58 C82 54 78 26 100 22"/>
      <path class="eel-fin" d="M40 74 Q28 62 22 66 Q30 80 40 82Z M66 52 Q58 38 50 40 Q56 54 66 58Z"/>
      <circle class="sil" cx="102" cy="22" r="11"/>${eyes(99, 108, 20, 2.6)}
      <path class="maw" d="M96 30 Q104 34 112 28 L106 36Z"/>
      <path class="glass-line" d="M20 92 C42 90 38 66 58 62"/></svg>`;
    case 'knight': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="plume" d="M60 6 C76 10 84 22 82 34 C72 26 64 24 56 26 C58 16 58 10 60 6Z"/>
      <path class="sil" d="M38 44 C38 24 48 14 60 14 C72 14 82 24 82 44 L80 62 L40 62Z"/>
      <path class="sil-dark" d="M44 40 L76 40 L75 54 L45 54Z"/>${eyes(53, 67, 47, 2.8)}
      <path class="sil" d="M34 66 L86 66 L92 110 L28 110Z"/>
      <path class="brass-fill" d="M56 72 L64 72 L62 104 L58 104Z"/>
      <path class="blade" d="M92 108 L108 44 L114 46 L102 110Z"/><circle class="brass-fill" cx="94" cy="108" r="5"/></svg>`;
    case 'jelly': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="sil jelly-dome" d="M24 58 C24 28 40 12 60 12 C80 12 96 28 96 58 Q84 50 72 58 Q60 50 48 58 Q36 50 24 58Z"/>
      <circle cx="60" cy="38" r="13" class="ember-core"/><circle cx="60" cy="38" r="6" class="ember-hot"/>
      ${eyes(48, 72, 44, 3)}
      <path class="tentacle" d="M34 58 Q28 78 36 96 Q42 108 34 114 M50 60 Q46 84 54 100 M70 60 Q74 84 66 100 M86 58 Q92 78 84 96 Q78 108 86 114"/></svg>`;
    case 'shark': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="sil" d="M8 66 C30 40 66 30 96 44 L112 26 L106 52 C112 66 108 80 96 88 C64 102 28 92 8 66Z"/>
      <path class="sil-dark" d="M14 70 C40 88 74 90 96 80 C70 96 34 90 14 70Z"/>
      <path class="fin" d="M56 40 L66 18 L76 42Z"/>
      ${eyes(88, 88, 56, 3.6)}
      <path class="teeth" d="M78 74 L84 84 L90 74 L96 84 L102 72 L104 82 L76 82Z"/>
      <path class="crack" d="M40 58 L48 70 M52 54 L58 66"/></svg>`;
    case 'choir': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="sil" d="M22 40 C12 40 8 54 10 70 L6 108 L34 108 L32 68 C34 52 30 40 22 40Z"/>
      <path class="sil" d="M98 40 C88 40 84 54 86 70 L82 108 L110 108 L106 68 C108 52 106 40 98 40Z"/>
      <path class="sil choir-mid" d="M60 18 C44 18 38 36 40 54 L36 112 L84 112 L80 54 C82 36 76 18 60 18Z"/>
      ${eyes(52, 68, 46)}${eyes(18, 27, 58, 2.4)}${eyes(93, 102, 58, 2.4)}
      <ellipse class="maw" cx="60" cy="62" rx="6" ry="9"/></svg>`;
    case 'leviathan': return `<svg viewBox="0 0 120 120" class="art-svg">
      <path class="horn" d="M34 30 C20 22 14 8 18 2 C28 12 36 16 42 20Z M86 30 C100 22 106 8 102 2 C92 12 84 16 78 20Z"/>
      <path class="sil" d="M60 14 C36 14 26 36 28 58 L34 104 L48 92 L60 108 L72 92 L86 104 L92 58 C94 36 84 14 60 14Z"/>
      <path class="sil-dark" d="M60 30 C46 30 40 44 41 58 C42 74 50 84 60 84 C70 84 78 74 79 58 C80 44 74 30 60 30Z"/>
      ${eyes(50, 70, 52, 4.2)}
      <path class="flame" d="M60 62 C52 72 54 82 60 86 C66 82 68 72 60 62Z"/>
      <path class="teeth" d="M44 66 L49 76 L54 67 M66 67 L71 76 L76 66"/></svg>`;
    default: return enemyArt('wraith');
  }
}

export function keeperArt() {
  return `<svg viewBox="0 0 120 120" class="art-svg keeper-svg">
    <path class="keeper-cloak" d="M52 30 C36 32 30 52 32 70 L24 114 L80 114 L74 68 C76 48 68 28 52 30Z"/>
    <path class="keeper-arm" d="M70 52 Q86 46 92 36 L98 42 Q90 56 74 62Z"/>
    <path class="keeper-hat" d="M28 36 Q52 20 76 36 L68 42 Q52 32 36 42Z"/>
    <path class="keeper-hat" d="M40 32 C42 18 62 18 64 32 Q52 26 40 32Z"/>
    <path class="keeper-face" d="M41 42 Q52 36 63 42 L61 58 Q52 64 43 58Z"/>
    <circle cx="47" cy="50" r="2.6" class="glow-eye"/><circle cx="57" cy="50" r="2.6" class="glow-eye"/>
    <path class="keeper-scarf" d="M39 60 Q52 68 65 60 L67 71 Q52 79 37 71Z"/>
    <path class="staff" d="M96 34 L92 114"/>
    <circle cx="97" cy="26" r="17" class="lantern-halo"/>
    <path class="lantern-cage" d="M87 13 L107 13 L110 38 L84 38Z"/>
    <path class="flame" d="M97 18 C90 25 91 32 97 35 C103 32 104 25 97 18Z"/>
    <path class="keeper-belt" d="M31 90 L73 90 L74 98 L30 98Z"/>
    <circle cx="52" cy="94" r="4" class="brass-fill"/></svg>`;
}

// --- small pieces ---------------------------------------------------------------

export function statusChips(statuses) {
  const keys = Object.keys(statuses || {}).filter((k) => statuses[k] > 0);
  if (!keys.length) return '<div class="chips empty"></div>';
  return `<div class="chips">${keys.map((k) => {
    const info = STATUS_INFO[k] || { icon: '?', label: k, blurb: '' };
    return `<span class="chip chip-${k}" title="${esc(info.label)}: ${esc(info.blurb)}">${info.icon} ${statuses[k]}</span>`;
  }).join('')}</div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">♥ ${hp} / ${maxHp}</span></div>`;
}

function floatersFor(state, target) {
  const list = state.floaters.filter((f) => f.target === target);
  if (!list.length) return '';
  return `<div class="floaters">${list.map((f, i) =>
    `<span class="floater ${f.cls}" style="--fx:${(i % 3 - 1) * 26}px;--fy:${-i * 8}px">${esc(f.text)}</span>`).join('')}</div>`;
}

export function cardHtml(instance, { attrs = '', cls = '', style = '', keyHint = '' } = {}) {
  const def = cardDef(instance);
  return `<button class="card type-${def.type} rarity-${def.rarity}${def.upgraded ? ' upgraded' : ''} ${cls}"
      ${attrs} style="${style}" title="${esc(def.name)} — ${esc(def.text)}">
    <span class="cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art art-${def.art}"><span class="glyph">${def.glyph}</span></span>
    <span class="type-ribbon">${def.type}</span>
    <span class="card-text">${esc(def.text)}</span>
    <span class="card-rarity">${{ starter: '✦ starter', common: '★ common', uncommon: '★★ uncommon', rare: '★★★ rare' }[def.rarity]}</span>
    ${keyHint ? `<span class="key-hint">${keyHint}</span>` : ''}
  </button>`;
}

function relicRow(run) {
  if (!run.relics.length) return '<span class="relics-none">no relics yet</span>';
  return run.relics.map((id) => {
    const r = relicDef(id);
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.blurb)}">${r.icon}</span>`;
  }).join('');
}

export function hudHtml(state) {
  const run = state.run;
  return `<header id="hud">
    <div class="hud-left"><span class="hud-logo">☀</span>
      <span class="hud-title">SALT &amp; CINDERS</span>
      <span class="hud-act">${esc(ACTS[run.act - 1].name.split('—')[0])} · Floor ${floorNumber(run)}</span></div>
    <div class="hud-relics" title="Relics">${relicRow(run)}</div>
    <div class="hud-right">
      <span class="hud-hp">${hpBar(run.hp, run.maxHp, 'hud-bar')}</span>
      <span class="hud-gold" title="Gold">¤ ${run.gold}</span>
      <button class="hud-btn" data-act="deck" title="View deck (D)">🂠 ${run.deck.length}</button>
      <button class="hud-btn" data-act="help" title="Help (H)">?</button>
      <button class="hud-btn" data-act="mute" title="Mute (M)">${state.muted ? '✕♪' : '♪'}</button>
    </div>
  </header>`;
}

// --- combat ---------------------------------------------------------------------

function intentPill(enemy) {
  const d = intentDisplay(enemy.intent, enemy);
  const kind = enemy.intent ? enemy.intent.kind : '';
  return `<div class="intent intent-${kind}" title="${esc(d.label)}">
    <span class="intent-icon">${d.icon}</span><span class="intent-num">${esc(d.text)}</span>
    <span class="intent-label">${esc(d.label)}</span></div>`;
}

function fighterHtml(state, enemy, idx) {
  const combat = state.combat;
  const selected = state.selected !== null;
  const aim = selected && state.aimIdx === idx;
  return `<div class="fighter enemy${enemy.boss ? ' boss' : ''}${enemy.elite ? ' elite' : ''}${enemy.dead ? ' dead' : ''}${selected && !enemy.dead ? ' targetable' : ''}${aim ? ' aimed' : ''}"
      data-act="enemy" data-i="${idx}" title="${esc(enemy.name)}">
    ${enemy.dead ? '' : intentPill(enemy)}
    <div class="fighter-art">${enemyArt(enemy.kind)}${floatersFor(state, enemy.uid)}
      ${enemy.block > 0 ? `<span class="block-badge">⛨ ${enemy.block}</span>` : ''}</div>
    <div class="nameplate">${esc(enemy.name)}${enemy.elite ? ' <span class="elite-tag">ELITE</span>' : ''}${enemy.boss ? ' <span class="boss-tag">BOSS</span>' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${statusChips(enemy.statuses)}
  </div>`;
}

function playerHtml(state) {
  const combat = state.combat;
  const run = state.run;
  return `<div class="fighter player">
    <div class="intent intent-player"><span class="intent-icon">☀</span><span class="intent-label">The Keeper</span></div>
    <div class="fighter-art">${keeperArt()}${floatersFor(state, 'player')}
      ${combat.playerBlock > 0 ? `<span class="block-badge">⛨ ${combat.playerBlock}</span>` : ''}</div>
    <div class="nameplate">Keeper of the Light</div>
    ${hpBar(run.hp, run.maxHp)}
    ${statusChips(combat.pstatus)}
  </div>`;
}

function energyOrbs(combat) {
  const total = Math.max(combat.maxEnergy, combat.energy);
  let orbs = '';
  for (let i = 0; i < total; i++) {
    orbs += `<span class="orb${i < combat.energy ? ' lit' : ''}"></span>`;
  }
  return `<div class="energy" title="Energy: spend it on cards, refills each turn">
    <div class="orbs">${orbs}</div>
    <div class="energy-num">${combat.energy}<span>/${combat.maxEnergy}</span></div>
    <div class="energy-label">ENERGY</div>${''}</div>`;
}

function handHtml(state) {
  const combat = state.combat;
  const n = combat.hand.length;
  const cards = combat.hand.map((instance, i) => {
    const def = cardDef(instance);
    const rot = (i - (n - 1) / 2) * 3.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    const cls = [
      state.selected === i ? 'selected' : '',
      def.cost > combat.energy ? 'unaffordable' : '',
    ].join(' ');
    return cardHtml(instance, {
      attrs: `data-act="card" data-i="${i}"`,
      cls,
      style: `--rot:${rot}deg;--lift:${lift}px;z-index:${i + 1}`,
      keyHint: i < 5 ? String(i + 1) : '',
    });
  }).join('');
  return `<div class="hand">${cards || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>`;
}

function aimArrow(state) {
  if (state.selected === null || !state.combat) return '';
  const combat = state.combat;
  const n = combat.hand.length;
  const cardX = 640 + (state.selected - (n - 1) / 2) * 156;
  const enemyXs = { 1: [905], 2: [800, 1025], 3: [730, 905, 1080] };
  const xs = enemyXs[combat.enemies.length] || [905];
  const ex = xs[state.aimIdx ?? 0] ?? 905;
  const midX = (cardX + ex) / 2;
  return `<svg class="aim-svg" viewBox="0 0 1280 480" preserveAspectRatio="none">
    <path id="aim-path" d="M ${cardX} 268 Q ${midX} 196 ${ex} 178" />
    <circle cx="${ex}" cy="174" r="9" class="aim-dot"/></svg>`;
}

export function combatHtml(state) {
  const combat = state.combat;
  const run = state.run;
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion" data-act="potion" data-i="${i}" title="${esc(potionDef(id).name)} — ${esc(potionDef(id).blurb)}">${potionDef(id).icon}</button>`
    : '<span class="potion empty">·</span>').join('');
  const lastLog = state.log.slice(-2).map((l) => `<div>${esc(l)}</div>`).join('');
  return `<section class="stage combat-stage">
    ${aimArrow(state)}
    <div class="turn-pill">⚔ ${esc(state.banner || 'Your Turn')} · Turn ${combat.turn}</div>
    <div class="battle">
      ${playerHtml(state)}
      <div class="enemies">${combat.enemies.map((e, i) => fighterHtml(state, e, i)).join('')}</div>
    </div>
    <div class="combat-log">${lastLog}</div>
    <div class="hand-row">
      <div class="pile draw-pile" title="Draw pile"><span class="pile-count">${combat.drawPile.length}</span><span class="pile-label">DRAW</span></div>
      ${energyOrbs(combat)}
      ${handHtml(state)}
      <div class="side-actions">
        <div class="potions">${potions}</div>
        <button class="end-turn" data-act="endturn" title="End turn (E / Space)">END<br>TURN</button>
        <div class="piles-mini">
          <span title="Discard pile">♻ ${combat.discard.length}</span>
          <span title="Exhausted (gone this fight)">✕ ${combat.exhaust.length}</span>
        </div>
      </div>
    </div>
  </section>`;
}

// --- map --------------------------------------------------------------------------

export function mapHtml(state) {
  const run = state.run;
  const map = run.map;
  const allNodes = [...map.cols.flat(), map.boss];
  let edges = '';
  for (const node of allNodes) {
    const from = nodePosition(node);
    const targets = node.col === 6 ? [map.boss]
      : node.next.map((row) => map.cols[node.col + 1][row]);
    for (const t of targets) {
      if (!t) continue;
      const to = nodePosition(t);
      const walked = node.done && t.done;
      const open = isReachable(run, t) && (run.pos ? node.col === run.pos.col && node.row === run.pos.row : false);
      edges += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" class="edge${walked ? ' walked' : ''}${open ? ' open' : ''}"/>`;
    }
  }
  const nodes = allNodes.map((node) => {
    const pos = nodePosition(node);
    const info = NODE_INFO[node.type];
    const reachable = isReachable(run, node);
    const here = run.pos && run.pos.col === node.col && run.pos.row === node.row;
    const cls = ['map-node', `node-${node.type}`,
      node.done ? 'done' : '', reachable ? 'reachable' : '', here ? 'here' : ''].join(' ');
    return `<button class="${cls}" style="left:${pos.x}%;top:${pos.y}%"
        ${reachable ? `data-act="node" data-col="${node.col}" data-row="${node.row}"` : 'disabled'}
        title="${esc(info.label)} — ${esc(info.blurb)}">
      <span class="node-icon">${node.done ? '✓' : info.icon}</span>
      ${node.type === 'boss' || reachable ? `<span class="node-label">${esc(info.label)}</span>` : ''}
    </button>`;
  }).join('');
  const legend = Object.entries(NODE_INFO).map(([type, info]) =>
    `<div class="legend-row"><span class="legend-icon node-${type}">${info.icon}</span> ${esc(info.label)}</div>`).join('');
  return `<section class="stage map-stage">
    <div class="map-head">
      <h2>${esc(ACTS[run.act - 1].name)}</h2>
      <p class="map-message">${esc(state.message || 'Choose the next room. The boss waits at the top of the stair.')}</p>
    </div>
    <div class="map-panel">
      <div class="map-field">
        <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
        ${nodes}
      </div>
      <div class="map-legend"><h3>The Road Up</h3>${legend}
        <div class="legend-deck">Deck ${run.deck.length} cards · ${run.relics.length} relics</div></div>
    </div>
  </section>`;
}

// --- reward / draft -----------------------------------------------------------------

function deckSummaryHtml(run) {
  const counts = new Map();
  const types = { Attack: 0, Skill: 0, Power: 0 };
  for (const inst of run.deck) {
    const def = cardDef(inst);
    counts.set(def.name, (counts.get(def.name) || 0) + 1);
    types[def.type] += 1;
  }
  const list = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, n]) => `<div class="deck-line"><span>${esc(name)}</span><b>×${n}</b></div>`).join('');
  return `<aside class="deck-panel">
    <h3>Your Deck · ${run.deck.length}</h3>
    <div class="deck-types">⚔ ${types.Attack} Attacks · ⛨ ${types.Skill} Skills · ✦ ${types.Power} Powers</div>
    <div class="deck-list">${list}</div>
  </aside>`;
}

export function rewardHtml(state) {
  const reward = state.reward;
  const extras = [
    reward.gold ? `<span class="spoil">¤ +${reward.gold} gold</span>` : '',
    reward.relic ? `<span class="spoil">${relicDef(reward.relic).icon} ${esc(relicDef(reward.relic).name)} — ${esc(relicDef(reward.relic).blurb)}</span>` : '',
    reward.potion ? `<span class="spoil">${potionDef(reward.potion).icon} ${esc(potionDef(reward.potion).name)}</span>` : '',
  ].join('');
  const cards = reward.choices.map((inst, i) =>
    cardHtml(inst, { attrs: `data-act="draft" data-i="${i}"`, cls: 'big-card' })).join('');
  return `<section class="stage reward-stage">
    <div class="reward-main">
      <h2>${reward.nodeType === 'boss' ? 'The Act Is Yours' : reward.nodeType === 'elite' ? 'Elite Spoils' : 'Spoils of the Tide'}</h2>
      <div class="spoils">${extras}</div>
      <p class="draft-prompt">Draft one card into your deck — or skip and stay lean.</p>
      <div class="draft-row">${cards}</div>
      <button class="skip-btn" data-act="skip-draft">Skip — take only the spoils</button>
    </div>
    ${deckSummaryHtml(state.run)}
  </section>`;
}

// --- shop / rest / event / deck surgery ----------------------------------------------

export function shopHtml(state) {
  const run = state.run;
  const items = state.shop.items.map((item, i) => {
    if (item.kind === 'card') {
      return `<div class="shop-item">${cardHtml(item.inst, { cls: 'shop-card' })}
        <button class="price-btn" data-act="buy" data-i="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'SOLD' : `¤ ${item.price}`}</button></div>`;
    }
    const def = item.kind === 'relic' ? relicDef(item.id) : potionDef(item.id);
    return `<div class="shop-item"><div class="shop-tile">
        <span class="tile-icon">${def.icon}</span><b>${esc(def.name)}</b><p>${esc(def.blurb)}</p></div>
      <button class="price-btn" data-act="buy" data-i="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      ${item.sold ? 'SOLD' : `¤ ${item.price}`}</button></div>`;
  }).join('');
  return `<section class="stage shop-stage">
    <h2>⚖ The Brass Merchant</h2>
    <p class="shop-line">"Everything salvaged, everything priced. You have <b>¤ ${run.gold}</b>, keeper."</p>
    <div class="shop-row">${items}
      <div class="shop-item"><div class="shop-tile remove-tile">
          <span class="tile-icon">✕</span><b>Feed the Tide</b><p>Remove a card from your deck forever.</p></div>
        <button class="price-btn" data-act="shop-remove" ${state.shop.removed || run.gold < state.shop.removePrice ? 'disabled' : ''}>
        ${state.shop.removed ? 'DONE' : `¤ ${state.shop.removePrice}`}</button></div>
    </div>
    <button class="skip-btn" data-act="leave-shop">Leave the stall →</button>
  </section>`;
}

export function restHtml(state) {
  const run = state.run;
  const fraction = run.relics.includes('keeper-boots') ? 50 : 30;
  return `<section class="stage rest-stage">
    <h2>☾ Lantern Rest</h2>
    <p class="rest-line">A dry landing, a trimmed wick, tea that tastes of salt. The water waits below.</p>
    <div class="rest-choices">
      <button class="rest-choice" data-act="rest-heal">
        <span class="rest-icon">✚</span><b>Rest</b>
        <p>Heal ${fraction}% of max HP (${Math.round(run.maxHp * fraction / 100)} HP). Now at ${run.hp}/${run.maxHp}.</p></button>
      <button class="rest-choice" data-act="rest-upgrade">
        <span class="rest-icon">✦</span><b>Sharpen</b>
        <p>Upgrade a card in your deck — stronger numbers, same cost, forever.</p></button>
    </div>
  </section>`;
}

export function eventHtml(state) {
  const event = state.event;
  const choices = event.choices.map((choice, i) => {
    const can = choice.can(state);
    return `<button class="event-choice" data-act="event" data-i="${i}" ${can ? '' : 'disabled'}>
      <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`;
  }).join('');
  return `<section class="stage event-stage">
    <div class="event-panel">
      <h2>? ${esc(event.title)}</h2>
      <p>${esc(event.body)}</p>
      <div class="event-choices">${choices}</div>
    </div>
  </section>`;
}

export function deckPickHtml(state) {
  const upgrading = state.screen === 'upgrade';
  const cards = state.run.deck.map((inst, i) => {
    const def = cardDef(inst);
    const disabled = upgrading && def.upgraded;
    return cardHtml(inst, {
      attrs: disabled ? 'disabled' : `data-act="deck-pick" data-i="${i}"`,
      cls: `grid-card${disabled ? ' dim' : ''}`,
    });
  }).join('');
  return `<section class="stage deckpick-stage">
    <h2>${upgrading ? '✦ Sharpen which card?' : '✕ Feed which card to the tide?'}</h2>
    <div class="deck-grid">${cards}</div>
    <button class="skip-btn" data-act="deck-cancel">← Back</button>
  </section>`;
}

// --- end screens / overlays -------------------------------------------------------------

export function endHtml(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  return `<section class="stage end-stage">
    <div class="end-panel">
      <h2>${won ? '☀ The Light Holds' : '≋ The Tide Takes the Light'}</h2>
      <p>${won
        ? 'Three acts climbed, the Keeper Below sunk, and the lantern still burns above the flood. The deck you built did that.'
        : 'The water closes over the stair. But the deck remembers — shuffle up and climb again.'}</p>
      <div class="end-stats">
        <div><b>${run.roomsCleared}</b><span>rooms cleared</span></div>
        <div><b>${run.kills}</b><span>wraiths sunk</span></div>
        <div><b>${run.cardsPlayed}</b><span>cards played</span></div>
        <div><b>${run.deck.length}</b><span>cards in deck</span></div>
        <div><b>${run.relics.length}</b><span>relics</span></div>
        <div><b>¤ ${run.gold}</b><span>gold</span></div>
      </div>
      <button class="start-btn" data-act="newrun">↻ New Run (seed: ${esc(state.seed)})</button>
    </div>
    ${deckSummaryHtml(run)}
  </section>`;
}

export function titleHtml(state) {
  return `<div class="overlay title-overlay">
    <div class="title-panel">
      <div class="title-lantern">☀</div>
      <h1>SALT <span>&amp;</span> CINDERS</h1>
      <p class="title-sub">The Drowned Deck — a roguelike deckbuilder</p>
      <p class="title-story">You keep the last lighthouse in a drowning tower. Climb three acts of
        branching rooms, draft tide-and-ember cards, read every wraith's intent,
        and sink the Keeper Below before the water takes the light.</p>
      <div class="title-how">
        <span>🂠 Play cards with <b>Energy</b> — click a card, then its target (keys 1–5)</span>
        <span>⚔ Enemy <b>intents</b> show next move — Block the big ones, Soak before you strike</span>
        <span>♨ Burn ticks, ≋ Soaked +50% damage, ✦ Ember stacks — combos win runs</span>
        <span>☾ Rest, ⚖ shop, ☠ elites drop relics, ♛ bosses end acts</span>
      </div>
      <button class="start-btn" data-act="start">Begin the Climb →</button>
      <p class="title-seed">seed: ${esc(state.seed)} · add ?seed=anything for a different tower</p>
    </div>
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay">
    <div class="help-panel">
      <h2>How to Keep the Light</h2>
      <ul>
        <li><b>Energy</b> (orbs, bottom left) pays for cards and refills each turn. You draw 5 cards a turn; unplayed cards are discarded unless they say Retain.</li>
        <li><b>Intents</b> above each enemy show exactly what it does next: ⚔ attack, ⛨ block, ✦ buff, ⌄/◇ debuff. Plan around them.</li>
        <li><b>Statuses:</b> ♨ Burn ticks at turn start · ≋ Soaked takes +50% attack damage · ⌄ Weak deals −25% · ◇ Frail blocks −25% · ✦ Ember adds damage per hit · ♆ Brass Spikes reflect.</li>
        <li><b>The map</b> is the run: fight for drafts, ☠ elites for relics, ☾ rests to heal or upgrade, ⚖ shops to buy or thin the deck, ♛ bosses end each act.</li>
        <li><b>Keys:</b> 1–5 select/play cards · E or Space end turn · D deck · H help · M mute · Esc deselect.</li>
      </ul>
      <button class="start-btn" data-act="help">Back to the Climb</button>
    </div>
  </div>`;
}

export function deckOverlayHtml(state) {
  const cards = state.run.deck.map((inst) => cardHtml(inst, { cls: 'grid-card' })).join('');
  return `<div class="overlay">
    <div class="deck-overlay-panel">
      <h2>🂠 Your Deck · ${state.run.deck.length} cards</h2>
      <div class="deck-grid">${cards}</div>
      <button class="start-btn" data-act="deck">Close (D)</button>
    </div>
  </div>`;
}

// --- root -----------------------------------------------------------------------------

export function renderApp(state) {
  let stage = '';
  switch (state.screen) {
    case 'combat': stage = combatHtml(state); break;
    case 'map': stage = mapHtml(state); break;
    case 'reward': stage = rewardHtml(state); break;
    case 'shop': stage = shopHtml(state); break;
    case 'rest': stage = restHtml(state); break;
    case 'event': stage = eventHtml(state); break;
    case 'upgrade': case 'remove': stage = deckPickHtml(state); break;
    case 'victory': case 'defeat': stage = endHtml(state); break;
    default: stage = mapHtml(state);
  }
  const overlays = [
    state.screen === 'title' ? titleHtml(state) : '',
    state.showHelp ? helpHtml() : '',
    state.deckOpen ? deckOverlayHtml(state) : '',
  ].join('');
  return `${hudHtml(state)}${stage}${overlays}`;
}
