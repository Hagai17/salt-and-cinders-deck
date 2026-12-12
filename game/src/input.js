// Input: mouse clicks and keyboard, translated into named actions for
// main.js. Event delegation on the app root, so re-rendering never loses
// listeners. Hovering an enemy while a card is selected swings the aim
// arrow without a re-render.

export function attachInput(root, dispatch) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (!el || el.disabled) return;
    dispatch(el.dataset.act, el.dataset, event);
  });

  root.addEventListener('mouseover', (event) => {
    const enemy = event.target.closest('.fighter.enemy');
    const path = root.querySelector('#aim-path');
    if (!enemy || !path) return;
    dispatch('aim', { i: enemy.dataset.i }, event);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') dispatch('card-key', { i: String(Number(key) - 1) }, event);
    else if (key === 'e' || key === ' ') { event.preventDefault(); dispatch('endturn', {}, event); }
    else if (key === 'm') dispatch('mute', {}, event);
    else if (key === 'h') dispatch('help', {}, event);
    else if (key === 'd') dispatch('deck', {}, event);
    else if (key === 'escape') dispatch('escape', {}, event);
    else if (key === 'enter') dispatch('confirm', {}, event);
  });
}

// Move the dashed aim arrow to an enemy slot (percent-free pixel space of
// the 1280x480 viewBox the arrow is drawn in).
export function swingAimArrow(root, cardIdx, handCount, enemyIdx, enemyCount) {
  const path = root.querySelector('#aim-path');
  const dot = root.querySelector('.aim-dot');
  if (!path) return;
  const cardX = 640 + (cardIdx - (handCount - 1) / 2) * 156;
  const xs = { 1: [905], 2: [800, 1025], 3: [730, 905, 1080] }[enemyCount] || [905];
  const ex = xs[enemyIdx] ?? 905;
  path.setAttribute('d', `M ${cardX} 268 Q ${(cardX + ex) / 2} 196 ${ex} 178`);
  if (dot) { dot.setAttribute('cx', ex); dot.setAttribute('cy', 174); }
}
