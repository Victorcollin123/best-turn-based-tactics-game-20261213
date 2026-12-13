// Input and game loop: mouse selection/movement/strikes, keyboard orders, camp purchases.
import { GX, GY, TILE, COLS, ROWS, MAPS, RELICS, MODES } from './config.js';
import { newGame, startMap, select, moveUnit, attack, heal, enemyPhase, buyRelic, trainUnit,
         unitAt, targetsInRange, healTargets, damageForecast } from './world.js';
import { draw } from './render.js';
import { stage } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let g = params.has('shot') ? stage(params.get('shot')) : newGame('campaign', 20261213);
if (params.has('shot') && g.selected && g.hoverUnit) g.forecast = damageForecast(g, g.selected, g.hoverUnit);

function pos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * canvas.width / r.width,
           y: (ev.clientY - r.top) * canvas.height / r.height };
}
const tileAt = p => {
  const x = Math.floor((p.x - GX) / TILE), y = Math.floor((p.y - GY) / TILE);
  return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null;
};
const inRect = (p, x, y, w, h) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;

function startMode(mode) {
  const seed = mode === 'daily'
    ? Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))
    : (Math.random() * 1e9) | 0;
  g = newGame(mode, seed);
  g.screen = 'battle';
  sfx.turn();
}
function endTurn() {
  if (g.screen !== 'battle' || g.phase !== 'player' || g.over) return;
  sfx.turn();
  enemyPhase(g);
  if (g.screen === 'camp') sfx.win();
}
function afterAction() {
  if (g.screen === 'camp' || g.screen === 'summary') sfx.win();
  else if (g.company.every(u => !u.alive || u.acted)) endTurn();
  else select(g, null);
}

canvas.addEventListener('mousemove', ev => {
  if (g.screen !== 'battle') return;
  const t = tileAt(pos(ev));
  g.hover = t;
  g.hoverUnit = t ? unitAt(g, t.x, t.y) : null;
  g.forecast = g.selected && g.hoverUnit && g.targets.includes(g.hoverUnit)
    ? damageForecast(g, g.selected, g.hoverUnit) : null;
});

canvas.addEventListener('click', ev => {
  const p = pos(ev);
  if (g.helpOpen) { g.helpOpen = false; return; }
  if (g.screen === 'title') {
    for (let i = 0; i < MODES.length; i++)
      if (inRect(p, 836, 206 + i * 62, 388, 54)) return startMode(MODES[i].id);
    return startMode('campaign');
  }
  if (g.screen === 'summary') { g = newGame('campaign', 20261213); g.screen = 'title'; return; }
  if (g.screen === 'camp') {
    // train buttons
    for (let i = 0; i < g.company.length; i++) {
      const y = 152 + i * 66;
      for (let j = 0; j < 3; j++)
        if (inRect(p, 330 + j * 98, y + 6, 90, 34) && trainUnit(g, g.company[i], ['atk','hp','move'][j])) return sfx.buy();
    }
    for (let i = 0; i < RELICS.length; i++)
      if (inRect(p, 666, 152 + i * 42, 568, 38) && buyRelic(g, RELICS[i])) return sfx.buy();
    if (inRect(p, 1280 / 2 - 190, 712, 380, 56)) {
      if (g.mapIndex + 1 >= MAPS.length) { g.screen = 'summary'; }
      else { startMap(g, g.mapIndex + 1); g.screen = 'battle'; }
      sfx.turn();
    }
    return;
  }
  // battle
  if (inRect(p, GX + COLS * TILE - 150, 700, 140, 44)) return endTurn();
  // roster click selects
  for (let i = 0; i < g.company.length; i++)
    if (inRect(p, 18, 90 + i * 80, 226, 76) && g.company[i].alive && !g.company[i].acted) {
      select(g, g.company[i]); return sfx.select();
    }
  const t = tileAt(p);
  if (!t || g.phase !== 'player') return;
  const clicked = unitAt(g, t.x, t.y);
  const sel = g.selected;
  if (sel && clicked && clicked.side === 'foe' && g.targets.includes(clicked)) {
    attack(g, sel, clicked); sfx.hit(); return afterAction();
  }
  if (sel && sel.classId === 'cleric' && clicked && clicked.side === 'player'
      && healTargets(g, sel).includes(clicked)) {
    heal(g, sel, clicked); sfx.heal(); return afterAction();
  }
  if (clicked && clicked.side === 'player' && !clicked.acted) { select(g, clicked); return sfx.select(); }
  if (sel && g.reachable.has(t.x + ',' + t.y)) {
    if (moveUnit(g, sel, t.x, t.y)) {
      sfx.move();
      g.targets = targetsInRange(g, sel);
      if (!g.targets.length && sel.classId !== 'cleric') { sel.acted = true; afterAction(); }
    }
    return;
  }
  if (sel) { // clicking elsewhere waits with this unit
    sel.acted = true; afterAction();
  }
});

addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'h') { g.helpOpen = !g.helpOpen; return; }
  if (k === 'm') { g.muted = !g.muted; return; }
  if (g.screen === 'title') {
    if (k === 'enter') startMode('campaign');
    const n = Number(k);
    if (n >= 1 && n <= 4) startMode(MODES[n - 1].id);
    return;
  }
  if (g.screen === 'summary' && k === 'enter') { g = newGame('campaign', 20261213); return; }
  if (g.screen === 'camp' && k === 'enter') {
    if (g.mapIndex + 1 >= MAPS.length) g.screen = 'summary';
    else { startMap(g, g.mapIndex + 1); g.screen = 'battle'; }
    return;
  }
  if (g.screen !== 'battle') return;
  if (k === ' ') { ev.preventDefault(); endTurn(); }
  if (k === 'tab') {
    ev.preventDefault();
    const ready = g.company.filter(u => u.alive && !u.acted);
    if (ready.length) { select(g, ready[0]); sfx.select(); }
  }
  if (k === 'escape') select(g, null);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  g.t += dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 22);
  for (const f of g.floaters) f.t += dt;
  g.floaters = g.floaters.filter(f => f.t < 1.4);
  draw(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
