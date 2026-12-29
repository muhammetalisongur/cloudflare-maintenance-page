const THEMES = [
  ['matrix-runner', 'Matrix Runner', 'Code rain, a story in ten parts and agents to jump over.', 'game'],
  ['submarine', 'Submarine', 'Under water: light, bubbles, sonar and a depth counter.'],
  ['repair-robot', 'Repair Robot', 'A robot with a wrench fixes things and tells you about it.'],
  ['paper-plane', 'Paper Plane', 'Pastel sky, paper clouds and a note on tape.'],
  ['retro-terminal', 'Retro Terminal', 'An old green screen that starts and reports its state.'],
  ['signal-tower', 'Signal Tower', 'Mountains at night, fireflies and a tower that sends signals.'],
  ['orbit-runner', 'Orbit Runner', 'A planet, its satellite and firewalls to jump over.', 'game'],
  ['orbit-scene', 'Orbit', 'The same planet with a countdown and a log, without the game.'],
  ['space-runner', 'Space Runner', 'A sky full of stars and a data packet that jumps.', 'game'],
  ['animated-scene', 'Reconnecting', 'A server looks for its cloud again and counts down.'],
  ['matrix-rain', 'Matrix Rain', 'Code rain and a console, without the game.'],
  ['endless-runner', 'Endless Runner', 'A plain card with a small game.', 'game', 'light'],
  ['minimal', 'Minimal', 'A plain card with a status and a progress bar.', '', 'light'],
].map(([id, name, text, game, light]) => ({ id, name, text, game, light, file: `${id === 'matrix-runner' ? 'live' : 'designs'}/${id}.html` }));

const $ = s => document.querySelector(s);
const cards = $('.cards'), select = $('#theme'), viewer = $('.viewer'), stage = $('.stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover)');
let current = 0;

THEMES.forEach((theme, i) => {
  select.add(new Option(theme.name, i));
  const item = document.createElement('li');
  item.innerHTML = `<button type="button" class="card"><span class="shot"><picture>${theme.light ? `<source srcset="gallery/thumbs/${theme.id}-light.webp" media="(prefers-color-scheme: light)">` : ''}<img src="gallery/thumbs/${theme.id}.webp" width="800" height="500" alt="" loading="lazy"></picture>${theme.game ? '<span class="game">Game</span>' : ''}</span><span class="about"><strong>${theme.name}</strong><span class="text">${theme.text}</span></span></button>`;
  const card = item.firstChild, shot = card.querySelector('.shot');
  card.onclick = () => open(i);
  // Under the mouse the picture comes alive: the real theme, made small.
  let wait, frame;
  card.onmouseenter = () => {
    if (calm.matches || !mouse.matches) return;
    wait = setTimeout(() => {
      frame = document.createElement('iframe');
      frame.tabIndex = -1; frame.title = '';
      frame.setAttribute('aria-hidden', 'true');
      const scale = Math.max(shot.clientWidth / 960, shot.clientHeight / 600);
      frame.style.transform = `translate(${(shot.clientWidth - 960 * scale) / 2}px, ${(shot.clientHeight - 600 * scale) / 2}px) scale(${scale})`;
      const mine = frame;
      frame.onload = () => mine.classList.add('on');
      frame.src = theme.file;
      shot.querySelector('picture').after(frame);
    }, 250);
  };
  card.onmouseleave = () => { clearTimeout(wait); frame?.remove(); };
  cards.append(item);
});

function show(i) {
  current = (i + THEMES.length) % THEMES.length;
  const theme = THEMES[current], frame = document.createElement('iframe');
  $('#viewer-title').textContent = theme.name;
  select.value = current;
  frame.title = theme.name;
  frame.src = theme.file;
  frame.onload = () => frame.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') viewer.close(); });
  stage.replaceChildren(frame);
  history.replaceState(null, '', '#' + theme.id);
  return frame;
}
function open(i) {
  const frame = show(i);
  viewer.showModal();
  document.documentElement.style.overflow = 'hidden';
  frame.addEventListener('load', () => frame.focus(), { once: true }); // the space bar belongs to the game
}
viewer.onclose = () => {
  stage.replaceChildren();
  document.documentElement.style.overflow = '';
  history.replaceState(null, '', location.pathname + location.search);
  cards.children[current].firstChild.focus();
};
$('#previous').onclick = () => show(current - 1);
$('#next').onclick = () => show(current + 1);
$('#close').onclick = () => viewer.close();
document.querySelectorAll('[data-size]').forEach(button => button.onclick = () => {
  document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b === button));
  stage.classList.toggle('phone', button.dataset.size === 'phone');
});

async function download(i) {
  const said = $('.said'), theme = THEMES[i];
  try {
    const answer = await fetch(theme.file);
    if (!answer.ok) throw answer.status;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([wrapTheme(await answer.text())], { type: 'text/javascript' }));
    link.download = 'worker.js';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    said.textContent = `worker.js with ${theme.name} is downloaded.`;
  } catch {
    said.textContent = 'The theme could not be loaded. Check your connection and try again.';
  }
}
$('#download').onclick = () => download(+select.value);
$('#viewer-download').onclick = async () => { await download(current); viewer.close(); location.hash = 'install'; };

const wanted = THEMES.findIndex(theme => '#' + theme.id === location.hash);
if (wanted >= 0) open(wanted);
