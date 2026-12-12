// The tide-wraith roster. Each enemy is a silhouette kind (drawn as inline
// SVG by render.js), an HP band, and an intent pattern: the moves it cycles
// through, telegraphed above its head one turn ahead so the player plans
// around them. Move kinds: attack (n damage x hits), block, buff (gain
// Ember), debuff (status onto the keeper), soak (apply Soaked to itself is
// never good — instead it splashes Weak/Frail), heal.

export const ENEMY_LIBRARY = [
  { id: 'tide-wraith', name: 'Tide Wraith', kind: 'wraith', hp: [24, 30], acts: [1, 2, 3],
    moves: [
      { kind: 'attack', n: 7, label: 'Chill Grasp' },
      { kind: 'attack', n: 5, hits: 2, label: 'Double Drown' },
      { kind: 'debuff', status: 'weak', n: 2, label: 'Sapping Mist' },
    ] },
  { id: 'barnacle-crab', name: 'Barnacle Crab', kind: 'crab', hp: [30, 38], acts: [1, 2],
    moves: [
      { kind: 'block', n: 9, label: 'Shell Up' },
      { kind: 'attack', n: 10, label: 'Claw Snap' },
      { kind: 'attack', n: 7, label: 'Scuttle Bite' },
    ] },
  { id: 'ember-golem', name: 'Ember Golem', kind: 'golem', hp: [36, 44], acts: [1, 2, 3],
    moves: [
      { kind: 'attack', n: 9, label: 'Cinder Fist' },
      { kind: 'buff', n: 2, label: 'Stoke Core' },
      { kind: 'attack', n: 13, label: 'Furnace Slam' },
    ] },
  { id: 'lantern-ghost', name: 'Lantern Ghost', kind: 'ghost', hp: [22, 28], acts: [1, 2, 3],
    moves: [
      { kind: 'debuff', status: 'frail', n: 2, label: 'Dimming' },
      { kind: 'attack', n: 8, label: 'Pale Flame' },
      { kind: 'attack', n: 4, hits: 3, label: 'Flicker Barrage' },
    ] },
  { id: 'glass-eel', name: 'Glass Eel', kind: 'eel', hp: [26, 33], acts: [2, 3],
    moves: [
      { kind: 'attack', n: 6, hits: 2, label: 'Coil Strike' },
      { kind: 'debuff', status: 'weak', n: 1, label: 'Numbing Slime' },
      { kind: 'attack', n: 12, label: 'Shard Lunge' },
    ] },
  { id: 'brass-knight', name: 'Brass Knight', kind: 'knight', hp: [40, 48], acts: [2, 3],
    moves: [
      { kind: 'attack', n: 11, label: 'Verdigris Blade' },
      { kind: 'block', n: 12, label: 'Tower Guard' },
      { kind: 'buff', n: 2, label: 'Wind the Key' },
      { kind: 'attack', n: 8, hits: 2, label: 'Twin Pistons' },
    ] },
  { id: 'jelly-priest', name: 'Jelly Priest', kind: 'jelly', hp: [28, 35], acts: [2, 3],
    moves: [
      { kind: 'heal', n: 8, label: 'Tide Blessing' },
      { kind: 'attack', n: 9, label: 'Sting Psalm' },
      { kind: 'debuff', status: 'frail', n: 2, label: 'Softening Hymn' },
    ] },
  { id: 'cinder-shark', name: 'Cinder Shark', kind: 'shark', hp: [34, 42], acts: [3],
    moves: [
      { kind: 'attack', n: 14, label: 'Magma Bite' },
      { kind: 'attack', n: 6, hits: 2, label: 'Thrashing' },
      { kind: 'buff', n: 3, label: 'Blood in the Water' },
    ] },
  { id: 'drowned-choir', name: 'Drowned Choir', kind: 'choir', hp: [44, 52], acts: [3],
    moves: [
      { kind: 'debuff', status: 'weak', n: 2, label: 'Sinking Verse' },
      { kind: 'attack', n: 7, hits: 3, label: 'Three Voices' },
      { kind: 'block', n: 14, label: 'Wall of Song' },
    ] },
];

// Elites: one per act flavour, bigger HP, meaner patterns, drop a relic.
export const ELITE_LIBRARY = [
  { id: 'harbor-warden', name: 'Harbor Warden', kind: 'knight', hp: [78, 88], acts: [1, 2],
    moves: [
      { kind: 'attack', n: 13, label: 'Harbor Toll' },
      { kind: 'block', n: 16, label: 'Gate of Brass' },
      { kind: 'attack', n: 7, hits: 3, label: 'Chain Sweep' },
      { kind: 'buff', n: 2, label: 'Sound the Horn' },
    ] },
  { id: 'mother-of-embers', name: 'Mother of Embers', kind: 'golem', hp: [92, 104], acts: [2, 3],
    moves: [
      { kind: 'attack', n: 16, label: 'Cradle of Coals' },
      { kind: 'debuff', status: 'frail', n: 2, label: 'Ashfall' },
      { kind: 'attack', n: 9, hits: 2, label: 'Twin Hearths' },
      { kind: 'buff', n: 3, label: 'Feed the Fire' },
    ] },
];

// Act bosses. The third is the run-ender.
export const BOSS_LIBRARY = [
  { id: 'the-tide-tax', name: 'The Tide Tax', kind: 'crab', hp: [110, 120], acts: [1],
    moves: [
      { kind: 'attack', n: 14, label: 'Collect in Full' },
      { kind: 'block', n: 18, label: 'Vault Shell' },
      { kind: 'attack', n: 8, hits: 2, label: 'Two Ledgers' },
      { kind: 'debuff', status: 'weak', n: 2, label: 'Interest Due' },
    ] },
  { id: 'sister-of-the-stair', name: 'Sister of the Stair', kind: 'ghost', hp: [135, 148], acts: [2],
    moves: [
      { kind: 'attack', n: 11, hits: 2, label: 'Descending Steps' },
      { kind: 'debuff', status: 'frail', n: 3, label: 'Candle Snuff' },
      { kind: 'attack', n: 20, label: 'The Last Landing' },
      { kind: 'buff', n: 3, label: 'Relight Herself' },
    ] },
  { id: 'keeper-below', name: 'The Keeper Below', kind: 'leviathan', hp: [175, 190], acts: [3],
    moves: [
      { kind: 'attack', n: 18, label: 'Drown the Light' },
      { kind: 'attack', n: 9, hits: 3, label: 'Three Bells Toll' },
      { kind: 'block', n: 22, label: 'The Deep Provides' },
      { kind: 'buff', n: 3, label: 'Stoke the Abyss' },
      { kind: 'attack', n: 26, label: 'Final Extinguishing' },
    ] },
];

let enemyUid = 1;

// Instantiate an enemy for a fight: HP rolled in band, scaled by act depth,
// intent pattern offset by the run rng so repeats still surprise.
export function spawnEnemy(def, rng, act, { elite = false, boss = false } = {}) {
  const scale = 1 + (act - 1) * 0.16;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  const enemy = {
    uid: enemyUid++,
    defId: def.id,
    name: def.name,
    kind: def.kind,
    hp, maxHp: hp,
    block: 0,
    statuses: {},
    moves: def.moves,
    moveIdx: rng.int(0, def.moves.length - 1),
    intent: null,
    elite, boss,
  };
  enemy.intent = enemy.moves[enemy.moveIdx];
  return enemy;
}

// Compose an encounter for a map node: 2-3 regulars, 1 elite (+ sometimes a
// friend), or the act boss.
export function composeEncounter(rng, act, nodeType) {
  if (nodeType === 'boss') {
    const boss = BOSS_LIBRARY.find((b) => b.acts.includes(act)) || BOSS_LIBRARY[BOSS_LIBRARY.length - 1];
    return [spawnEnemy(boss, rng, act, { boss: true })];
  }
  if (nodeType === 'elite') {
    const pool = ELITE_LIBRARY.filter((e) => e.acts.includes(act));
    const elite = spawnEnemy(rng.pick(pool.length ? pool : ELITE_LIBRARY), rng, act, { elite: true });
    if (act >= 2 && rng.chance(0.45)) {
      const friendPool = ENEMY_LIBRARY.filter((e) => e.acts.includes(act));
      return [elite, spawnEnemy(rng.pick(friendPool), rng, act)];
    }
    return [elite];
  }
  const pool = ENEMY_LIBRARY.filter((e) => e.acts.includes(act));
  const count = rng.weighted([[1, act === 1 ? 30 : 12], [2, 55], [3, act === 1 ? 15 : 33]]);
  const out = [];
  for (let i = 0; i < count; i++) out.push(spawnEnemy(rng.pick(pool), rng, act));
  return out;
}

// The intent the player reads: icon + number, big and unambiguous.
export function intentDisplay(intent, enemy) {
  if (!intent) return { icon: '…', text: '', label: '' };
  const strength = (enemy && enemy.statuses.strength) || 0;
  switch (intent.kind) {
    case 'attack': {
      const per = intent.n + strength;
      const hits = intent.hits || 1;
      return { icon: '⚔', text: hits > 1 ? `${per}×${hits}` : `${per}`, label: intent.label, total: per * hits };
    }
    case 'block': return { icon: '⛨', text: `${intent.n}`, label: intent.label };
    case 'buff': return { icon: '✦', text: `+${intent.n}`, label: intent.label };
    case 'heal': return { icon: '✚', text: `${intent.n}`, label: intent.label };
    case 'debuff': return { icon: intent.status === 'weak' ? '⌄' : '◇', text: `${intent.n}`, label: intent.label };
    default: return { icon: '?', text: '', label: intent.label || '' };
  }
}
