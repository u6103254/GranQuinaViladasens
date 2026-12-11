'use strict';
const KEY = 'quina-viladasens-partida-v1';
const byId = id => document.getElementById(id);
const board = byId('board');
const dialog = byId('reset-dialog');
let called = [];
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (Array.isArray(saved)) called = [...new Set(saved.filter(n => Number.isInteger(n) && n >= 1 && n <= 90))];
} catch (_) { /* La partida continua encara que no hi hagi desament local. */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(called)); }
  catch (_) { notice('El navegador no permet desar la partida automàticament.'); }
}
const buttons = [];
for (let n = 1; n <= 90; n++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'number';
  button.textContent = n;
  button.addEventListener('click', () => {
    called = called.includes(n) ? called.filter(x => x !== n) : [...called, n];
    save(); render();
  });
  buttons.push(button);
  board.appendChild(button);
}
function render() {
  const last = called[called.length - 1];
  const display = byId('big-number');
  display.textContent = last ?? '—';

  const set = new Set(called);

  buttons.forEach((button, i) => {
    const n = i + 1;
    button.classList.toggle('called', set.has(n));
    button.classList.toggle('latest', last === n);
    button.setAttribute('aria-pressed', String(set.has(n)));
  });
  byId('undo').disabled = called.length === 0;
  const history = byId('history');
  history.replaceChildren();
  if (!called.length) {
    const empty = document.createElement('span');
    empty.className = 'empty'; empty.textContent = 'Encara no ha sortit cap número.'; history.append(empty);
  } else {
    [...called].reverse().forEach(n => {
      const chip = document.createElement('span');
      chip.className = 'chip'; chip.textContent = n; history.append(chip);
    });
  }
  requestAnimationFrame(fitBoard);
}
byId('undo').addEventListener('click', () => { called.pop(); save(); render(); });
function reset() { called = []; save(); render(); }
byId('reset').addEventListener('click', () => {
  if (typeof dialog.showModal === 'function') { dialog.returnValue = ''; dialog.showModal(); }
  else if (window.confirm('Vols reiniciar la partida?')) reset();
});
dialog.addEventListener('close', () => { if (dialog.returnValue === 'reset') reset(); });
byId('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else throw new Error('Fullscreen no disponible');
  } catch (_) { notice('Pantalla completa no disponible. Pots provar F11 a l’ordinador.'); }
});
document.addEventListener('fullscreenchange', () => { byId('fullscreen').textContent = document.fullscreenElement ? '⛶ Sortir de pantalla completa' : '⛶ Pantalla completa'; });
// Logotip oficial d'activitats de 3Cat; si hi ha una còpia local, la prioritzem.
const logo = byId('marato-logo');
const remoteLogo = logo.src;
let triedRemote = false;
logo.addEventListener('error', () => {
  if (!triedRemote) { triedRemote = true; logo.src = remoteLogo; }
});
logo.src = 'marato.png';

const wrap = document.querySelector('.board-wrap');
function fitBoard() {
  const styles = getComputedStyle(board);
  const rowGap = parseFloat(styles.rowGap) || 0;
  const minColGap = wrap.clientWidth <= 650 ? 4 : 10;
  const size = Math.max(1, Math.floor(Math.min(
    (wrap.clientWidth - 9 * minColGap) / 10,
    (wrap.clientHeight - 8 * rowGap) / 9
  )));
  const availableGap = Math.floor((wrap.clientWidth - 10 * size) / 9);
  const preferredGap = Math.round((wrap.clientWidth * 0.94 - 10 * size) / 9);
  const colGap = Math.max(0, Math.min(availableGap, Math.max(minColGap, Math.min(preferredGap, Math.round(size * 0.95)))));
  board.style.setProperty('--cell', size + 'px');
  board.style.setProperty('--column-gap', colGap + 'px');
}
let noticeTimer;
function notice(message) {
  const status = byId('status'); status.textContent = message; status.hidden = false;
  clearTimeout(noticeTimer); noticeTimer = setTimeout(() => {status.hidden = true;}, 6000);
}
if ('ResizeObserver' in window) new ResizeObserver(fitBoard).observe(wrap);
window.addEventListener('resize', fitBoard);
document.addEventListener('fullscreenchange', () => requestAnimationFrame(fitBoard));
render(); fitBoard();
