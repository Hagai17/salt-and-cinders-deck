// The card library: every card the keeper can draft, its upgraded form, and
// the relics and potions that bend a run. Card effects are plain data —
// combat.js interprets the fx vocabulary:
//   dmg/hits/aoe, block, draw, energy, burn, soaked, weak, frail,
//   strength (Ember), thorns (Brass Spikes), regen, heal, selfDmg,
//   exhaust (leave the fight), retain (stay in hand at end of turn).

export const CARD_LIBRARY = [
  // --- starter deck -------------------------------------------------------
  { id: 'lantern-swing', name: 'Lantern Swing', cost: 1, type: 'Attack', rarity: 'starter', glyph: '✦', art: 'ember',
    text: 'Deal 6 damage.', fx: { dmg: 6 },
    up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  { id: 'brass-guard', name: 'Brass Guard', cost: 1, type: 'Skill', rarity: 'starter', glyph: '⛨', art: 'brass',
    text: 'Gain 5 Block.', fx: { block: 5 },
    up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  { id: 'salt-splash', name: 'Salt Splash', cost: 1, type: 'Attack', rarity: 'starter', glyph: '≋', art: 'tide',
    text: 'Deal 4 damage. Apply 2 Soaked.', fx: { dmg: 4, soaked: 2 },
    up: { text: 'Deal 6 damage. Apply 3 Soaked.', fx: { dmg: 6, soaked: 3 } } },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'Skill', rarity: 'starter', glyph: '♨', art: 'ember',
    text: 'Apply 3 Burn. Exhaust.', fx: { burn: 3, exhaust: true },
    up: { text: 'Apply 5 Burn. Exhaust.', fx: { burn: 5, exhaust: true } } },

  // --- common -------------------------------------------------------------
  { id: 'tide-lash', name: 'Tide Lash', cost: 1, type: 'Attack', rarity: 'common', glyph: '〰', art: 'tide',
    text: 'Deal 8 damage.', fx: { dmg: 8 },
    up: { text: 'Deal 11 damage.', fx: { dmg: 11 } } },
  { id: 'double-stoke', name: 'Double Stoke', cost: 1, type: 'Attack', rarity: 'common', glyph: '♨♨', art: 'ember',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } } },
  { id: 'harbor-wall', name: 'Harbor Wall', cost: 1, type: 'Skill', rarity: 'common', glyph: '▦', art: 'brass',
    text: 'Gain 8 Block.', fx: { block: 8 },
    up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  { id: 'quick-tide', name: 'Quick Tide', cost: 0, type: 'Skill', rarity: 'common', glyph: '➤', art: 'tide',
    text: 'Draw 1 card. Exhaust.', fx: { draw: 1, exhaust: true },
    up: { text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: true } } },
  { id: 'cinder-jab', name: 'Cinder Jab', cost: 0, type: 'Attack', rarity: 'common', glyph: '✧', art: 'ember',
    text: 'Deal 4 damage.', fx: { dmg: 4 },
    up: { text: 'Deal 7 damage.', fx: { dmg: 7 } } },
  { id: 'wet-blanket', name: 'Wet Blanket', cost: 1, type: 'Skill', rarity: 'common', glyph: '≋', art: 'tide',
    text: 'Apply 2 Weak and 2 Frail.', fx: { weak: 2, frail: 2 },
    up: { text: 'Apply 3 Weak and 3 Frail.', fx: { weak: 3, frail: 3 } } },
  { id: 'oil-slick', name: 'Oil Slick', cost: 1, type: 'Skill', rarity: 'common', glyph: '●', art: 'brass',
    text: 'Apply 3 Soaked to ALL enemies.', fx: { soaked: 3, aoe: true },
    up: { text: 'Apply 4 Soaked to ALL enemies.', fx: { soaked: 4, aoe: true } } },
  { id: 'spike-plating', name: 'Spike Plating', cost: 1, type: 'Skill', rarity: 'common', glyph: '♆', art: 'brass',
    text: 'Gain 6 Block and 3 Brass Spikes.', fx: { block: 6, thorns: 3 },
    up: { text: 'Gain 9 Block and 4 Brass Spikes.', fx: { block: 9, thorns: 4 } } },

  // --- uncommon -----------------------------------------------------------
  { id: 'undertow', name: 'Undertow', cost: 2, type: 'Attack', rarity: 'uncommon', glyph: '◉', art: 'tide',
    text: 'Deal 7 damage to ALL enemies. Apply 1 Soaked to ALL.', fx: { dmg: 7, soaked: 1, aoe: true },
    up: { text: 'Deal 10 damage to ALL enemies. Apply 2 Soaked to ALL.', fx: { dmg: 10, soaked: 2, aoe: true } } },
  { id: 'bellows-breath', name: 'Bellows Breath', cost: 1, type: 'Skill', rarity: 'uncommon', glyph: '♨', art: 'ember',
    text: 'Gain 1 Energy. Draw 1 card.', fx: { energy: 1, draw: 1 },
    up: { text: 'Gain 2 Energy. Draw 1 card.', fx: { energy: 2, draw: 1 } } },
  { id: 'stoke-the-flame', name: 'Stoke the Flame', cost: 1, type: 'Power', rarity: 'uncommon', glyph: '✦', art: 'ember',
    text: 'Gain 2 Ember (attack damage).', fx: { strength: 2 },
    up: { text: 'Gain 3 Ember (attack damage).', fx: { strength: 3 } } },
  { id: 'backdraft', name: 'Backdraft', cost: 2, type: 'Attack', rarity: 'uncommon', glyph: '♨', art: 'ember',
    text: 'Deal 10 damage. Apply 4 Burn.', fx: { dmg: 10, burn: 4 },
    up: { text: 'Deal 13 damage. Apply 6 Burn.', fx: { dmg: 13, burn: 6 } } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'Skill', rarity: 'uncommon', glyph: '✚', art: 'tide',
    text: 'Heal 6 HP. Draw 1 card. Exhaust.', fx: { heal: 6, draw: 1, exhaust: true },
    up: { text: 'Heal 10 HP. Draw 1 card. Exhaust.', fx: { heal: 10, draw: 1, exhaust: true } } },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'Attack', rarity: 'uncommon', glyph: '⚓', art: 'brass',
    text: 'Deal 16 damage. Apply 2 Weak.', fx: { dmg: 16, weak: 2 },
    up: { text: 'Deal 21 damage. Apply 3 Weak.', fx: { dmg: 21, weak: 3 } } },
  { id: 'glass-harbor', name: 'Glass Harbor', cost: 2, type: 'Skill', rarity: 'uncommon', glyph: '◇', art: 'tide',
    text: 'Gain 14 Block. Retain.', fx: { block: 14, retain: true },
    up: { text: 'Gain 19 Block. Retain.', fx: { block: 19, retain: true } } },
  { id: 'ember-rain', name: 'Ember Rain', cost: 2, type: 'Attack', rarity: 'uncommon', glyph: '✧✧', art: 'ember',
    text: 'Deal 3 damage to ALL enemies, twice.', fx: { dmg: 3, hits: 2, aoe: true },
    up: { text: 'Deal 4 damage to ALL enemies, twice.', fx: { dmg: 4, hits: 2, aoe: true } } },
  { id: 'pressure-valve', name: 'Pressure Valve', cost: 0, type: 'Skill', rarity: 'uncommon', glyph: '⚙', art: 'brass',
    text: 'Lose 3 HP. Gain 2 Energy. Exhaust.', fx: { selfDmg: 3, energy: 2, exhaust: true },
    up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } } },

  // --- rare ---------------------------------------------------------------
  { id: 'lighthouse-beam', name: 'Lighthouse Beam', cost: 3, type: 'Attack', rarity: 'rare', glyph: '☀', art: 'ember',
    text: 'Deal 24 damage. Apply 3 Soaked.', fx: { dmg: 24, soaked: 3 },
    up: { text: 'Deal 32 damage. Apply 4 Soaked.', fx: { dmg: 32, soaked: 4 } } },
  { id: 'the-long-night', name: 'The Long Night', cost: 2, type: 'Power', rarity: 'rare', glyph: '☾', art: 'tide',
    text: 'Gain 2 Regen and 4 Brass Spikes.', fx: { regen: 2, thorns: 4 },
    up: { text: 'Gain 3 Regen and 6 Brass Spikes.', fx: { regen: 3, thorns: 6 } } },
  { id: 'tidal-memory', name: 'Tidal Memory', cost: 1, type: 'Skill', rarity: 'rare', glyph: '◐', art: 'tide',
    text: 'Draw 3 cards.', fx: { draw: 3 },
    up: { text: 'Draw 4 cards.', fx: { draw: 4 } } },
  { id: 'furnace-heart', name: 'Furnace Heart', cost: 2, type: 'Power', rarity: 'rare', glyph: '♥', art: 'ember',
    text: 'Gain 3 Ember. At the start of your turn, take 1 Burn.', fx: { strength: 3, burnSelf: 1 },
    up: { text: 'Gain 4 Ember. At the start of your turn, take 1 Burn.', fx: { strength: 4, burnSelf: 1 } } },
  { id: 'drown-the-bell', name: 'Drown the Bell', cost: 2, type: 'Attack', rarity: 'rare', glyph: '♛', art: 'brass',
    text: 'Deal 5 damage 3 times. Apply 2 Burn.', fx: { dmg: 5, hits: 3, burn: 2 },
    up: { text: 'Deal 7 damage 3 times. Apply 3 Burn.', fx: { dmg: 7, hits: 3, burn: 3 } } },
  { id: 'still-water', name: 'Still Water', cost: 1, type: 'Skill', rarity: 'rare', glyph: '○', art: 'tide',
    text: 'Gain 10 Block. Next turn, gain 1 Energy. Retain.', fx: { block: 10, energyNext: 1, retain: true },
    up: { text: 'Gain 14 Block. Next turn, gain 1 Energy. Retain.', fx: { block: 14, energyNext: 1, retain: true } } },
];

const BY_ID = new Map(CARD_LIBRARY.map((c) => [c.id, c]));
let uidCounter = 1;

// A card instance in a deck/hand: which card, upgraded or not, unique id.
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, up: !!upgraded };
}

export function cardDef(instance) {
  const base = BY_ID.get(instance.id);
  if (!instance.up || !base.up) return { ...base, upgraded: false };
  return {
    ...base,
    upgraded: true,
    name: base.name + '+',
    cost: base.up.cost ?? base.cost,
    text: base.up.text ?? base.text,
    fx: { ...base.fx, ...(base.up.fx || {}) },
  };
}

export function upgradeCard(instance) {
  return { ...instance, up: true };
}

// Does this card need a chosen enemy? AoE and self cards play on click.
export function cardNeedsTarget(def) {
  if (def.fx.aoe) return false;
  return !!(def.fx.dmg || def.fx.burn || def.fx.soaked || def.fx.weak || def.fx.frail);
}

export function starterDeck() {
  return [
    ...Array.from({ length: 4 }, () => makeCard('lantern-swing')),
    ...Array.from({ length: 4 }, () => makeCard('brass-guard')),
    makeCard('salt-splash'),
    makeCard('kindle'),
  ];
}

// Draft pool by rarity weights; elites and bosses roll richer tables.
export function draftChoices(rng, count, { elite = false, boss = false } = {}) {
  const weights = boss
    ? [['common', 20], ['uncommon', 45], ['rare', 35]]
    : elite
      ? [['common', 40], ['uncommon', 42], ['rare', 18]]
      : [['common', 62], ['uncommon', 30], ['rare', 8]];
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const rarity = rng.weighted(weights);
    const pool = CARD_LIBRARY.filter((c) => c.rarity === rarity);
    const card = rng.pick(pool);
    if (!picked.some((p) => p.id === card.id)) picked.push(makeCard(card.id));
  }
  return picked;
}

// --- relics: passive run-benders, hooks read by combat.js / run.js --------
export const RELIC_LIBRARY = [
  { id: 'brass-lens',    icon: '◎', name: 'Brass Lens',    blurb: 'Start each fight with 6 Block.' },
  { id: 'ember-vial',    icon: '♨', name: 'Ember Vial',    blurb: 'Start each fight with 1 Ember.' },
  { id: 'tide-compass',  icon: '✜', name: 'Tide Compass',  blurb: 'Draw 1 extra card on turn 1.' },
  { id: 'salt-cake',     icon: '▣', name: 'Salt Cake',     blurb: 'Heal 4 HP after every fight.' },
  { id: 'spiked-keel',   icon: '♆', name: 'Spiked Keel',   blurb: 'Start each fight with 3 Brass Spikes.' },
  { id: 'gilded-net',    icon: '¤', name: 'Gilded Net',    blurb: 'Win 25% more gold from fights.' },
  { id: 'storm-lantern', icon: '☀', name: 'Storm Lantern', blurb: 'Gain 1 extra Energy on turn 1.' },
  { id: 'drowned-bell',  icon: '♛', name: 'Drowned Bell',  blurb: 'All enemies start Soaked 2.' },
  { id: 'iron-rations',  icon: '✚', name: 'Iron Rations',  blurb: 'Max HP +12. Heal 12 now.' },
  { id: 'keeper-boots',  icon: '➤', name: "Keeper's Boots", blurb: 'Resting heals 50% instead of 30%.' },
];

export function relicDef(id) {
  return RELIC_LIBRARY.find((r) => r.id === id);
}

export function randomRelic(rng, owned) {
  const pool = RELIC_LIBRARY.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}

// --- potions: one-shot buttons beside the hand -----------------------------
export const POTION_LIBRARY = [
  { id: 'ember-draught', icon: '♨', name: 'Ember Draught', blurb: 'Deal 14 damage to ALL enemies.' },
  { id: 'brine-tonic',   icon: '✚', name: 'Brine Tonic',   blurb: 'Heal 18 HP.' },
  { id: 'lamp-oil',      icon: '☀', name: 'Lamp Oil',      blurb: 'Gain 2 Energy and draw 2 cards.' },
];

export function potionDef(id) {
  return POTION_LIBRARY.find((p) => p.id === id);
}
