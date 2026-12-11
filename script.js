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
  catch (_) { byId('status').textContent = 'El navegador no permet desar la partida automàticament.'; }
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
  const set = new Set(called);
  byId('count').textContent = called.length;
  byId('remaining').textContent = 90 - called.length;
  byId('last').textContent = last ?? '—';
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
  } catch (_) { byId('status').textContent = 'Pantalla completa no disponible. Pots provar F11 a l’ordinador.'; }
});
document.addEventListener('fullscreenchange', () => { byId('fullscreen').textContent = document.fullscreenElement ? '⛶ Sortir de pantalla completa' : '⛶ Pantalla completa'; });
// Quan s'afegeix el fitxer oficial marato.png, substitueix automàticament el text provisional.
const logo = byId('marato-logo');
function showLogo() { logo.hidden = false; byId('marato-text').hidden = true; }
logo.addEventListener('load', showLogo);
if (logo.complete && logo.naturalWidth > 0) showLogo();
render();
