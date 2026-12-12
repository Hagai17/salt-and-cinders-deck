// Salt & Cinders — tuning constants and shared vocabulary for the whole game.
// One place for balance numbers so combat, run and render never disagree.

export const GAME_TITLE = 'Salt & Cinders';
export const GAME_SUBTITLE = 'The Drowned Deck';

export const PLAYER_MAX_HP = 78;
export const PLAYER_START_GOLD = 99;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const MAX_HAND = 10;
export const POTION_SLOTS = 2;

export const ACTS = [
  { name: 'Act I — The Flooded Steps', tint: '#0e4a5a' },
  { name: 'Act II — The Sunken Stair', tint: '#123a52' },
  { name: 'Act III — The Ember Deep', tint: '#3a2438' },
];
export const MAP_COLUMNS = 7; // room columns before the boss column
export const MAP_ROWS = 4;

// Status vocabulary. Every status the engine understands, with the words the
// player reads on chips and card text.
export const STATUS_INFO = {
  burn:     { icon: '♨', label: 'Burn',     blurb: 'Takes this much damage at the start of its turn, then Burn falls by 1.' },
  soaked:   { icon: '≋', label: 'Soaked',   blurb: 'Takes 50% more damage from attacks.' },
  weak:     { icon: '⌄', label: 'Weak',     blurb: 'Deals 25% less attack damage.' },
  frail:    { icon: '◇', label: 'Frail',    blurb: 'Gains 25% less Block from cards.' },
  strength: { icon: '✦', label: 'Ember',    blurb: 'Attacks deal this much extra damage per hit.' },
  thorns:   { icon: '♆', label: 'Brass Spikes', blurb: 'Attackers take this much damage back.' },
  regen:    { icon: '✚', label: 'Regen',    blurb: 'Heals this much at the start of its turn.' },
};

// Node types on the branching room map.
export const NODE_INFO = {
  combat:   { icon: '⚔', label: 'Tide-wraiths', blurb: 'A fight. Win gold and draft a card.' },
  elite:    { icon: '☠', label: 'Elite',        blurb: 'A harder fight. Win a relic.' },
  rest:     { icon: '☾', label: 'Lantern Rest', blurb: 'Heal, or upgrade a card.' },
  shop:     { icon: '⚖', label: 'Brass Merchant', blurb: 'Buy cards and relics, or thin your deck.' },
  event:    { icon: '?', label: 'Strange Tide', blurb: 'A choice the sea offers you.' },
  treasure: { icon: '◆', label: 'Sunken Cache', blurb: 'Gold and a relic, no fight.' },
  boss:     { icon: '♛', label: 'The Keeper Below', blurb: 'The act ends here, one way or another.' },
};

export const RARITY_ORDER = ['starter', 'common', 'uncommon', 'rare'];
export const SHOP_REMOVE_PRICE = 75;
export const REST_HEAL_FRACTION = 0.3;
