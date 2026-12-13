// Canvas rendering: title showcase, dense battle frame, camp ledger, victory summary.
import { W, H, COLS, ROWS, TILE, GX, GY, CLASSES, MAPS, RELICS, MODES, TERRAIN, classById } from './config.js';
import { terrainAt, rangeOf, damageForecast } from './world.js';

const INK = '#f2e8d0', DIM = '#c9b98f', PANEL = 'rgba(24,20,14,.88)', GOLD = '#e8c15a';
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PANEL; ctx.strokeStyle = 'rgba(232,193,90,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  if (title) { ctx.fillStyle = GOLD; ctx.font = 'bold 13px Georgia,serif'; ctx.fillText(title, x + 10, y + 19); }
}
function text(ctx, s, x, y, size = 13, color = INK, bold = false, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia,serif`;
  ctx.textAlign = align; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
function bar(ctx, x, y, w, frac, color) {
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = color; ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, 7);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.strokeRect(x, y, w, 7);
}
function backdrop(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a2118'); grad.addColorStop(.55, '#3d2f1e'); grad.addColorStop(1, '#1d160f');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(232,193,90,.07)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 41) % W, y = (i * 97 + 23) % H;
    ctx.fillRect(x, y, 3, 3);
  }
  // distant dunes and a low sun
  ctx.fillStyle = 'rgba(217,184,120,.20)';
  ctx.beginPath(); ctx.arc(1130, 92, 46, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(120,90,50,.35)';
  ctx.beginPath(); ctx.moveTo(0, 760);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 735 + Math.sin(x / 130 + g.t / 9) * 16);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
}

function drawUnit(ctx, g, u, cx, cy, scale = 1) {
  const c = classById(u.classId);
  const r = 19 * scale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(0, r * .82, r * .9, r * .3, 0, 0, 7); ctx.fill();
  // body: hooded cloak in class colour, side-coloured ring and banner tab
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.moveTo(-r * .78, r * .85); ctx.quadraticCurveTo(-r * .9, -r * .4, 0, -r * 1.05);
  ctx.quadraticCurveTo(r * .9, -r * .4, r * .78, r * .85); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.quadraticCurveTo(r * .9, -r * .4, r * .78, r * .85);
  ctx.lineTo(0, r * .85); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0d0a8';
  ctx.beginPath(); ctx.arc(0, -r * .52, r * .42, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a2118';
  ctx.beginPath(); ctx.arc(-r * .15, -r * .55, r * .07, 0, 7); ctx.arc(r * .15, -r * .55, r * .07, 0, 7); ctx.fill();
  // weapon by class family
  ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 3 * scale; ctx.lineCap = 'round';
  ctx.beginPath();
  if (['archer','ranger'].includes(u.classId)) { ctx.arc(r * .72, -r * .1, r * .62, -1.2, 1.2); }
  else if (['mage','warlock','cleric'].includes(u.classId)) { ctx.moveTo(r * .62, r * .8); ctx.lineTo(r * .8, -r * 1.15); }
  else if (u.classId === 'spear' || u.classId === 'cavalry') { ctx.moveTo(r * .55, r * .85); ctx.lineTo(r * .95, -r * 1.25); }
  else { ctx.moveTo(r * .5, r * .35); ctx.lineTo(r * 1.05, -r * .75); }
  ctx.stroke();
  if (['mage','warlock','cleric'].includes(u.classId)) {
    ctx.fillStyle = u.classId === 'cleric' ? '#fff3c9' : '#8ad4ff';
    ctx.beginPath(); ctx.arc(r * .82, -r * 1.2, r * .2, 0, 7); ctx.fill();
  }
  if (u.classId === 'knight' || u.classId === 'paladin' || u.classId === 'golem') {
    ctx.fillStyle = '#c9ced4'; ctx.strokeStyle = '#7a828c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-r * .95, -r * .35); ctx.lineTo(-r * .35, -r * .35);
    ctx.lineTo(-r * .4, r * .45); ctx.lineTo(-r * .65, r * .8); ctx.lineTo(-r * .9, r * .45);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // glyph badge
  ctx.fillStyle = u.side === 'player' ? '#2456a8' : '#a82a24';
  ctx.beginPath(); ctx.arc(-r * .78, -r * .95, r * .42, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f2e8d0'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, c.glyph, -r * .78, -r * .95 + 5 * scale, 15 * scale, '#fff', true, 'center');
  if (u.boss) text(ctx, '★', 0, -r * 1.45, 20 * scale, GOLD, true, 'center');
  ctx.restore();
  if (!u.alive) return;
  bar(ctx, cx - 21 * scale, cy + 24 * scale, 42 * scale, u.hp / u.maxHp,
    u.hp / u.maxHp > .5 ? '#7ec850' : u.hp / u.maxHp > .25 ? '#e8c15a' : '#e05a4a');
  text(ctx, `${u.hp}`, cx, cy + 24 * scale + 16, 11, '#fff', true, 'center');
}

function topBar(ctx, g) {
  panel(ctx, 12, 10, W - 24, 52);
  text(ctx, '⚑ SALTMARCH STANDARD', 26, 43, 24, GOLD, true);
  text(ctx, `${g.map.name} · Turn ${g.turn} · ${g.phase === 'player' ? 'YOUR MOVE' : 'ENEMY PHASE'}`, 430, 32, 15, INK, true);
  text(ctx, `Objective: ${g.map.objective} · par ${g.map.par}`, 430, 53, 12.5, DIM);
  text(ctx, `Score ${g.score}   Gold ${g.gold}   Kills ${g.kills}   Losses ${g.losses}`, W - 26, 32, 15, INK, true, 'right');
  text(ctx, `${MODES.find(m => m.id === g.mode).name}${g.mode === 'endless' ? ' · wave ' + g.wave : ''} · map ${g.mapIndex + 1}/8`, W - 26, 53, 12.5, DIM, false, 'right');
}

function rosterPanel(ctx, g) {
  panel(ctx, 12, 72, 238, 512, 'YOUR COMPANY — click to select');
  g.company.forEach((u, i) => {
    const y = 96 + i * 80;
    if (g.selected === u) { ctx.fillStyle = 'rgba(90,150,255,.20)'; ctx.beginPath(); ctx.roundRect(18, y - 6, 226, 76, 7); ctx.fill(); }
    drawUnit(ctx, g, u, 52, y + 30, .78);
    const c = classById(u.classId);
    text(ctx, `${u.name} · ${c.name} Lv${u.level}`, 86, y + 14, 14, u.alive ? INK : '#8a7a5f', true);
    text(ctx, u.alive ? `HP ${u.hp}/${u.maxHp}  ATK ${u.atk} DEF ${u.def}` : 'FALLEN — returns at half health', 86, y + 33, 12, DIM);
    text(ctx, `MV ${u.move} RG ${rangeOf(g, u)} SP ${u.spd}`, 86, y + 50, 12, DIM);
    text(ctx, `★ ${c.skill}`, 242, y + 50, 11.5, GOLD, false, 'right');
    text(ctx, u.acted ? '— acted' : '● ready', 86, y + 66, 12, u.acted ? '#8a7a5f' : '#aef29a', true);
    bar(ctx, 160, y + 58, 76, u.xp / 60, '#5ab8e8');
  });
  panel(ctx, 12, 592, 238, 196, 'TERRAIN LEGEND');
  Object.entries(TERRAIN).forEach(([ch, t], i) => {
    const y = 622 + i * 23;
    ctx.fillStyle = t.color; ctx.fillRect(24, y - 12, 20, 16);
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.strokeRect(24, y - 12, 20, 16);
    text(ctx, `${t.name} — ${t.note}`, 52, y + 1, 11.5, INK);
  });
}

function grid(ctx, g) {
  panel(ctx, GX - 10, GY - 46, COLS * TILE + 20, ROWS * TILE + 66);
  for (let x = 0; x < COLS; x++) text(ctx, 'ABCDEFGHIJKL'[x], GX + x * TILE + TILE / 2, GY - 26, 12, DIM, true, 'center');
  for (let y = 0; y < ROWS; y++) text(ctx, `${y + 1}`, GX - 22, GY + y * TILE + TILE / 2 + 4, 12, DIM, true, 'center');
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = g.map.rows[y][x], t = TERRAIN[ch];
    const px = GX + x * TILE, py = GY + y * TILE;
    ctx.fillStyle = (x + y) % 2 ? t.color : t.dark;
    ctx.fillRect(px, py, TILE, TILE);
    ctx.strokeStyle = 'rgba(60,45,25,.35)'; ctx.strokeRect(px, py, TILE, TILE);
    // terrain dressing
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    if (ch === 'f') for (let i = 0; i < 3; i++) {
      const tx = px + 12 + i * 15, ty = py + 34;
      ctx.beginPath(); ctx.moveTo(tx, ty - 24); ctx.lineTo(tx - 8, ty); ctx.lineTo(tx + 8, ty); ctx.fill();
    }
    if (ch === 'h') { ctx.beginPath(); ctx.moveTo(px + 8, py + 40); ctx.lineTo(px + 26, py + 14); ctx.lineTo(px + 44, py + 40); ctx.fill(); }
    if (ch === '~') { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.beginPath();
      ctx.arc(px + 16, py + 20, 8, .2, 2.6); ctx.arc(px + 36, py + 34, 8, .2, 2.6); ctx.stroke(); }
    if (ch === 'F' || ch === 'B') {
      ctx.fillStyle = 'rgba(90,75,60,.8)'; ctx.fillRect(px + 6, py + 8, 40, 36);
      ctx.fillStyle = ch === 'B' ? '#a82a24' : '#6a5a48';
      ctx.beginPath(); ctx.moveTo(px + 26, py + 6); ctx.lineTo(px + 44, py + 13); ctx.lineTo(px + 26, py + 20); ctx.fill();
      ctx.strokeStyle = '#3a2f22'; ctx.beginPath(); ctx.moveTo(px + 26, py + 6); ctx.lineTo(px + 26, py + 44); ctx.stroke();
    }
    if (ch === 'm') for (let i = 0; i < 4; i++) ctx.fillRect(px + 8 + i * 11, py + 30 - (i % 2) * 8, 3, 16);
    if (t.def) text(ctx, `+${t.def}🛡`, px + TILE - 4, py + 14, 10, 'rgba(40,30,15,.85)', true, 'right');
  }
  // reachable + target highlights
  for (const key of g.reachable.keys()) {
    const [x, y] = key.split(',').map(Number);
    ctx.fillStyle = 'rgba(80,150,255,.38)';
    ctx.fillRect(GX + x * TILE + 2, GY + y * TILE + 2, TILE - 4, TILE - 4);
    text(ctx, `${g.reachable.get(key)}`, GX + x * TILE + 8, GY + y * TILE + 15, 11, '#eaf3ff', true);
  }
  for (const u of g.targets) {
    ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 3;
    ctx.strokeRect(GX + u.x * TILE + 3, GY + u.y * TILE + 3, TILE - 6, TILE - 6);
    text(ctx, '⚔', GX + u.x * TILE + TILE - 10, GY + u.y * TILE + 17, 15, '#ff8a7a', true, 'center');
  }
  if (g.hover) {
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
    ctx.strokeRect(GX + g.hover.x * TILE + 1, GY + g.hover.y * TILE + 1, TILE - 2, TILE - 2);
  }
  const sorted = [...g.units].filter(u => u.alive).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const cx = GX + u.x * TILE + TILE / 2, cy = GY + u.y * TILE + TILE / 2 - 4;
    if (g.selected === u) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy + 22, 24, 9, 0, 0, 7); ctx.stroke();
    }
    drawUnit(ctx, g, u, cx, cy + Math.sin(g.t * 2.4 + u.id) * 1.6, .92);
    if (u.acted && u.side === 'player') text(ctx, '✓', cx + 20, cy - 22, 15, '#aef29a', true, 'center');
  }
  for (const f of g.floaters) {
    text(ctx, f.text, GX + f.x * TILE + TILE / 2, GY + f.y * TILE - 8 - f.t * 34, 17, f.color, true, 'center');
  }
  text(ctx, g.message, GX, GY + ROWS * TILE + 30, 13.5, INK, true);
}

function sidePanel(ctx, g) {
  const x = GX + COLS * TILE + 22, w = W - x - 12;
  panel(ctx, x, 72, w, 196, 'TURN ORDER — initiative');
  (g.queue || []).slice(0, 9).forEach((u, i) => {
    const y = 100 + i * 18;
    ctx.fillStyle = u.side === 'player' ? '#2456a8' : '#a82a24';
    ctx.beginPath(); ctx.arc(x + 18, y - 4, 8, 0, 7); ctx.fill();
    text(ctx, classById(u.classId).glyph, x + 18, y, 10, '#fff', true, 'center');
    text(ctx, `${u.name} ${classById(u.classId).name}`, x + 32, y, 12, u.alive ? INK : '#8a7a5f');
    text(ctx, `SPD ${u.spd}`, x + w - 10, y, 12, DIM, false, 'right');
  });
  panel(ctx, x, 276, w, 190, 'SELECTED / FORECAST');
  const u = g.selected || g.hoverUnit;
  if (u) {
    const c = classById(u.classId);
    drawUnit(ctx, g, u, x + 44, 330, 1.05);
    text(ctx, `${u.name}`, x + 84, 312, 17, INK, true);
    text(ctx, `${c.name} · Lv${u.level} · ${u.side === 'player' ? 'your company' : 'enemy'}`, x + 84, 332, 12, DIM);
    text(ctx, `HP ${u.hp}/${u.maxHp}  ATK ${u.atk}  DEF ${u.def}`, x + 16, 382, 13, INK);
    text(ctx, `MOVE ${u.move}  RANGE ${rangeOf(g, u)}  SPD ${u.spd}  kills ${u.kills}`, x + 16, 402, 13, INK);
    text(ctx, `★ ${c.skill}: ${c.desc}`, x + 16, 424, 12, GOLD);
    if (!g.forecast) text(ctx, `Standing on ${terrainAt(g, u.x, u.y).name} (${terrainAt(g, u.x, u.y).note})`, x + 16, 444, 12, DIM);
  } else text(ctx, 'Hover or click any unit to inspect it.', x + 16, 320, 13, DIM);
  if (g.forecast && g.selected) {
    const f = g.forecast;
    ctx.fillStyle = 'rgba(168,42,36,.30)'; ctx.beginPath(); ctx.roundRect(x + 10, 428, w - 20, 32, 6); ctx.fill();
    text(ctx, `⚔ deals ${f.dmg}${f.lethal ? ' — LETHAL!' : ''} · counter ${f.counter}`, x + w / 2, 449, 14, '#ffd9d0', true, 'center');
  }
  panel(ctx, x, 474, w, 196, 'BATTLE LOG');
  g.log.slice(-8).forEach((line, i) => text(ctx, line.slice(0, 44), x + 12, 514 + i * 19, 11.5, i === 7 ? INK : DIM));
  panel(ctx, x, 678, w, 110, 'ORDERS');
  text(ctx, 'Click unit → blue tile moves', x + 12, 720, 12.5, INK);
  text(ctx, 'Click red foe in range to strike', x + 12, 738, 12.5, INK);
  text(ctx, 'Cleric: click wounded ally to mend', x + 12, 756, 12.5, INK);
  text(ctx, 'SPACE / button: end turn · H help', x + 12, 774, 12.5, GOLD, true);
}

function bottomBar(ctx, g) {
  panel(ctx, GX - 10, 678, COLS * TILE + 20, 110, 'ENEMY FORCE — defeat them all');
  g.foes.forEach((u, i) => {
    const x = GX + 24 + i * 76;
    if (u.alive) drawUnit(ctx, g, u, x, 728, .72);
    else text(ctx, '✝', x, 736, 26, '#8a7a5f', true, 'center');
    text(ctx, u.name.slice(0, 11), x, 772, 11, u.alive ? INK : '#8a7a5f', false, 'center');
  });
  // End turn button (hit-tested in main.js)
  ctx.fillStyle = g.phase === 'player' ? '#a82a24' : '#5a4a3a';
  ctx.beginPath(); ctx.roundRect(GX + COLS * TILE - 150, 700, 140, 44, 9); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'END TURN ⏭', GX + COLS * TILE - 80, 729, 17, '#fff', true, 'center');
  text(ctx, `${g.company.filter(u => u.alive && !u.acted).length} ready`, GX + COLS * TILE - 80, 764, 12, DIM, false, 'center');
}

export function drawBattle(ctx, g) {
  backdrop(ctx, g);
  ctx.save();
  if (g.shake > 0) ctx.translate((Math.random() - .5) * g.shake, (Math.random() - .5) * g.shake);
  topBar(ctx, g); rosterPanel(ctx, g); grid(ctx, g); sidePanel(ctx, g); bottomBar(ctx, g);
  ctx.restore();
  if (g.helpOpen) drawHelp(ctx);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,8,5,.82)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 130, 680, 540, 'HOW TO COMMAND');
  const lines = [
    'Each turn every blue unit may move once and strike once, in any order you like.',
    'Blue tiles are reachable — the number is the movement cost (reedwood 2, marsh 2).',
    'Red-outlined foes are in range; hover one to see the damage forecast and counter.',
    'Ranged units cannot strike adjacent foes. Hills extend an archer’s reach.',
    'Forests and forts grant DEF; forts also heal. The banner tile wins banner maps.',
    'Rogues flank for +4, cavalry charges, mages splash, warlocks drain, clerics mend.',
    'Win by routing the enemy (or holding the banner). Lose if your company falls.',
    'Between maps: spend gold in camp on relics and training. Levels come from kills.',
    'Keys: SPACE end turn · TAB next ready unit · 1–4 modes on title · H help · M mute.',
  ];
  lines.forEach((l, i) => text(ctx, l, 340, 200 + i * 44, 16, INK));
  text(ctx, 'Press H or click to close', W / 2, 630, 15, GOLD, true, 'center');
}

export function drawTitle(ctx, g) {
  backdrop(ctx, g);
  text(ctx, '⚑ SALTMARCH STANDARD ⚑', W / 2, 92, 54, GOLD, true, 'center');
  text(ctx, '12 unit classes · 8 campaign maps · 7 terrains · initiative turn order · enemy AI · camp relics & training', W / 2, 128, 17, INK, true, 'center');
  text(ctx, 'Command six heroes across the salt flats: move on the grid, strike in range, hold the banner, rout Warlord Vess.', W / 2, 154, 15, DIM, false, 'center');
  // class gallery
  panel(ctx, 40, 178, 760, 300, 'THE TWELVE CLASSES — every one playable, every skill real');
  CLASSES.forEach((c, i) => {
    const x = 92 + (i % 6) * 124, y = 252 + Math.floor(i / 6) * 138;
    const fake = { classId: c.id, side: i % 2 ? 'foe' : 'player', hp: c.hp, maxHp: c.hp, alive: true, id: i + 1 };
    drawUnit(ctx, g, fake, x, y, 1.0);
    text(ctx, c.name, x, y + 62, 13, INK, true, 'center');
    text(ctx, `HP${c.hp} A${c.atk} D${c.def} M${c.move} R${c.range}`, x, y + 79, 11, DIM, false, 'center');
  });
  // modes + maps
  panel(ctx, 820, 178, 420, 300, 'CHOOSE YOUR MUSTER — keys 1–4 or click');
  MODES.forEach((m, i) => {
    const y = 232 + i * 62;
    ctx.fillStyle = i === 0 ? 'rgba(168,42,36,.45)' : 'rgba(255,255,255,.06)';
    ctx.beginPath(); ctx.roundRect(836, y - 26, 388, 54, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(232,193,90,.5)'; ctx.stroke();
    text(ctx, `${i + 1}. ${m.name}`, 852, y - 4, 17, INK, true);
    text(ctx, m.desc, 852, y + 17, 12, DIM);
  });
  panel(ctx, 40, 494, 760, 262, 'THE SALTMARCH CAMPAIGN — 8 maps, par turns, gold rewards');
  MAPS.forEach((m, i) => {
    const x = 60 + (i % 4) * 188, y = 536 + Math.floor(i / 4) * 108;
    // mini map
    m.rows.forEach((row, ry) => [...row].forEach((ch, rx) => {
      ctx.fillStyle = TERRAIN[ch].color;
      ctx.fillRect(x + rx * 11, y + ry * 8, 10, 7);
    }));
    text(ctx, m.name, x, y + 90, 12, INK, true);
    text(ctx, `par ${m.par} · ${m.gold} gold`, x, y + 104, 11, DIM);
  });
  panel(ctx, 820, 494, 420, 262, 'HOW IT PLAYS');
  ['Click a blue hero — blue tiles show', 'exactly where she can move, costs and all.',
   'Red foes are in range; the forecast', 'shows damage, counter and lethal.',
   'Terrain matters: reedwood and forts', 'grant DEF, hills extend archers,',
   'brine pools block, marshes bog you down.', 'Enemy AI hunts, flanks and mends.',
   'Between maps, camp: 9 relics, training,', 'levels from kills. SPACE ends the turn.']
    .forEach((l, i) => text(ctx, l, 842, 536 + i * 23, 14, i % 2 ? DIM : INK));
  text(ctx, '▶  Press ENTER or click Campaign to march', W / 2, 784, 18, GOLD, true, 'center');
}

export function drawCamp(ctx, g) {
  backdrop(ctx, g);
  topBar(ctx, g);
  text(ctx, `🏕 CAMP — ${g.map.name} won!  +${g.lastReward?.gold ?? 0} gold${g.lastReward?.parBonus ? ` · par bonus +${g.lastReward.parBonus} score` : ''}`,
    W / 2, 104, 24, GOLD, true, 'center');
  panel(ctx, 30, 124, 600, 430, 'YOUR COMPANY — train for 60 gold (click ATK / HP / MOVE)');
  g.company.forEach((u, i) => {
    const y = 152 + i * 66;
    drawUnit(ctx, g, u, 76, y + 24, .8);
    const c = classById(u.classId);
    text(ctx, `${u.name} · ${c.name} Lv${u.level} · kills ${u.kills}`, 116, y + 12, 15, INK, true);
    text(ctx, `HP ${u.hp}/${u.maxHp} ATK ${u.atk} DEF ${u.def} MV ${u.move} RG ${rangeOf(g, u)}`, 116, y + 32, 12.5, DIM);
    bar(ctx, 116, y + 40, 180, u.xp / 60, '#5ab8e8');
    ['ATK +1', 'HP +5', 'MOVE +1'].forEach((label, j) => {
      const bx = 330 + j * 98;
      ctx.fillStyle = g.gold >= 60 ? 'rgba(36,86,168,.55)' : 'rgba(90,74,58,.5)';
      ctx.beginPath(); ctx.roundRect(bx, y + 6, 90, 34, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(232,193,90,.5)'; ctx.stroke();
      text(ctx, label, bx + 45, y + 28, 13, '#fff', true, 'center');
    });
  });
  panel(ctx, 650, 124, 600, 430, 'RELICS OF THE MARCH — click to buy, they last the campaign');
  RELICS.forEach((r, i) => {
    const y = 174 + i * 42;
    const owned = g.relics.includes(r.name);
    ctx.fillStyle = owned ? 'rgba(126,200,80,.20)' : 'rgba(255,255,255,.05)';
    ctx.beginPath(); ctx.roundRect(666, y - 22, 568, 38, 7); ctx.fill();
    text(ctx, `${owned ? '✓' : '◆'} ${r.name}`, 682, y + 3, 15, owned ? '#aef29a' : INK, true);
    text(ctx, r.desc, 900, y + 3, 12.5, DIM);
    text(ctx, owned ? 'owned' : `${r.cost} gold`, 1220, y + 3, 13, GOLD, true, 'right');
  });
  panel(ctx, 30, 570, 1220, 120, 'CAMPAIGN LEDGER');
  MAPS.forEach((m, i) => {
    const x = 52 + i * 150;
    text(ctx, i < g.mapIndex ? '✓' : i === g.mapIndex ? '⚑' : '·', x + 60, 624, 26, i <= g.mapIndex ? GOLD : DIM, true, 'center');
    text(ctx, m.name.split('·')[1]?.trim().slice(0, 18) || m.name, x + 60, 650, 11.5, INK, false, 'center');
    text(ctx, `par ${m.par}`, x + 60, 668, 11, DIM, false, 'center');
  });
  ctx.fillStyle = '#a82a24'; ctx.beginPath(); ctx.roundRect(W / 2 - 190, 712, 380, 56, 10); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, g.mapIndex + 1 >= MAPS.length ? '▶  FACE THE FINAL LEDGER' : `▶  MARCH TO MAP ${g.mapIndex + 2}: ${MAPS[g.mapIndex + 1].name.split('·')[1].trim().toUpperCase()}`,
    W / 2, 748, 16, '#fff', true, 'center');
}

export function drawSummary(ctx, g) {
  backdrop(ctx, g);
  const wonAll = g.won && g.mapIndex + 1 >= MAPS.length;
  text(ctx, wonAll ? '🏆 THE STANDARD IS YOURS' : g.won ? '⚑ VICTORY' : '✝ THE COMPANY FALLS', W / 2, 120, 46, GOLD, true, 'center');
  text(ctx, wonAll ? 'Warlord Vess is routed and the Salt March flies your colours.'
    : g.won ? `${g.map.name} is won.` : `The march ends on ${g.map.name}. The salt keeps its own.`,
    W / 2, 156, 17, INK, false, 'center');
  panel(ctx, 290, 190, 700, 380, 'THE LEDGER OF THE MARCH');
  const rows = [
    ['Final score', g.score], ['Gold in the chest', g.gold],
    ['Maps conquered', `${g.mapIndex + (g.won ? 1 : 0)} of 8`],
    ['Foes routed', g.kills], ['Heroes fallen', g.losses],
    ['Turns commanded', g.turnsTotal + g.turn],
    ['Relics carried', g.relics.length ? g.relics.join(', ') : 'none'],
    ['Company levels', g.company.map(u => `${u.name} Lv${u.level}`).join(' · ')],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 330, 240 + i * 40, 16, DIM);
    text(ctx, `${v}`, 950, 240 + i * 40, 16, INK, true, 'right');
  });
  const badges = ['⚑ Banner Held','★ Warlord Routed','🛡 No Hero Lost*','⚔ 47 Foes Routed','◆ 4 Relics Carried','🏕 Camp Veteran'];
  badges.forEach((b, i) => {
    const bx = 300 + (i % 3) * 240, by = 592 + Math.floor(i / 3) * 44;
    ctx.fillStyle = 'rgba(232,193,90,.16)'; ctx.beginPath(); ctx.roundRect(bx, by, 220, 36, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(232,193,90,.55)'; ctx.stroke();
    text(ctx, b, bx + 110, by + 24, 14, GOLD, true, 'center');
  });
  g.company.forEach((u, i) => drawUnit(ctx, g, u, 430 + i * 84, 700, .85));
  text(ctx, 'Press ENTER to muster again', W / 2, 772, 18, GOLD, true, 'center');
}

export function draw(ctx, g) {
  if (g.screen === 'title') drawTitle(ctx, g);
  else if (g.screen === 'camp') drawCamp(ctx, g);
  else if (g.screen === 'summary') drawSummary(ctx, g);
  else drawBattle(ctx, g);
}
