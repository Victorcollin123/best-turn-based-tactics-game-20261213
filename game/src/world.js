// Battle engine: grid, movement ranges, initiative turn order, combat, enemy AI, campaign state.
import { CLASSES, MAPS, RELICS, TERRAIN, COLS, ROWS, HERO_NAMES, FOE_NAMES, classById } from './config.js';
import { makeRng, ri } from './rng.js';

let nextId = 1;
export function makeUnit(classId, side, x, y, name, level = 1) {
  const c = classById(classId);
  return {
    id: nextId++, classId, side, x, y, name, level,
    hp: c.hp + (level - 1) * 4, maxHp: c.hp + (level - 1) * 4,
    atk: c.atk + (level - 1), def: c.def, move: c.move, range: c.range, spd: c.spd,
    acted: false, moved: 0, kills: 0, xp: 0, alive: true,
  };
}

const COMPANY = ['knight','archer','mage','rogue','cleric','cavalry'];
export function newGame(mode = 'campaign', seed = 20261213) {
  const rng = makeRng(seed);
  const g = {
    mode, seed, rng, screen: 'title', t: 0,
    mapIndex: mode === 'daily' ? ri(rng, MAPS.length) : 0,
    gold: 260, score: 0, turn: 1, phase: 'player',
    units: [], selected: null, hover: null, reachable: new Map(), targets: [],
    log: [], banner: null, bannerT: 0, message: '', over: false, won: false,
    relics: [], upgrades: {}, wave: 1, kills: 0, losses: 0, turnsTotal: 0,
    forecast: null, shake: 0, floaters: [], helpOpen: false, muted: false,
  };
  g.company = COMPANY.map((id, i) => makeUnit(id, 'player', 0, 0, HERO_NAMES[i]));
  startMap(g, g.mapIndex);
  return g;
}

export function startMap(g, index) {
  g.mapIndex = index;
  const map = MAPS[index % MAPS.length];
  g.map = map;
  g.turn = 1; g.phase = 'player'; g.over = false; g.won = false;
  g.selected = null; g.reachable = new Map(); g.targets = []; g.forecast = null;
  const spots = [[1,1],[1,3],[0,4],[1,6],[0,2],[1,7],[0,6],[1,4]];
  g.company.forEach((u, i) => {
    u.x = spots[i % spots.length][0]; u.y = spots[i % spots.length][1];
    u.alive = u.hp > 0; if (!u.alive) { u.hp = Math.ceil(u.maxHp / 2); u.alive = true; }
    u.hp = Math.min(u.maxHp, u.hp + Math.ceil(u.maxHp / 4)); // camp rest between maps
    if (g.relics.includes('Iron Rations')) u.hp = Math.min(u.maxHp, u.hp + Math.ceil(u.maxHp / 4));
    u.acted = false; u.moved = 0;
  });
  const scale = g.mode === 'endless' ? g.wave : 1;
  g.foes = map.foe.map(([id, x, y], i) =>
    makeUnit(id, 'foe', x, y, FOE_NAMES[(i + index * 3) % FOE_NAMES.length], 1 + Math.floor(index / 4) + (scale - 1)));
  if (map.boss) { const b = g.foes[0]; b.name = 'Warlord Vess'; b.hp += 18; b.maxHp += 18; b.atk += 2; b.boss = true; }
  g.units = [...g.company, ...g.foes];
  g.log = [`${map.name} — ${map.objective}.`, `Turn 1: your move, Captain.`];
  g.message = 'Click a blue unit, then a highlighted tile to move. Click a red foe in range to strike.';
  refreshQueue(g);
  return g;
}

export const terrainAt = (g, x, y) => TERRAIN[g.map.rows[y][x]] || TERRAIN['.'];
export const unitAt = (g, x, y) => g.units.find(u => u.alive && u.x === x && u.y === y);
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function moveCost(g, unit, x, y) {
  let cost = terrainAt(g, x, y).cost;
  if (unit.classId === 'ranger' && cost > 1 && cost < 99) cost = 1;
  if (g.relics.includes('Causeway Boots') && cost > 1 && cost < 99) cost -= 1;
  return cost;
}

// Dijkstra over the grid: every tile the unit can reach this activation, with its path cost.
export function reachableTiles(g, unit) {
  const budget = unit.move + (g.turn === 1 && g.relics.includes('War Drums') ? 1 : 0);
  const best = new Map([[unit.x + ',' + unit.y, 0]]);
  const frontier = [{ x: unit.x, y: unit.y, c: 0 }];
  while (frontier.length) {
    frontier.sort((a, b) => a.c - b.c);
    const cur = frontier.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
      const occ = unitAt(g, x, y);
      if (occ && occ.side !== unit.side) continue;
      const c = cur.c + moveCost(g, unit, x, y);
      if (c > budget) continue;
      const key = x + ',' + y;
      if (best.has(key) && best.get(key) <= c) continue;
      best.set(key, c);
      frontier.push({ x, y, c });
    }
  }
  for (const u of g.units) if (u.alive && u !== unit) best.delete(u.x + ',' + u.y);
  return best;
}

export function rangeOf(g, unit) {
  let r = unit.range;
  if (unit.classId === 'archer' && g.map.rows[unit.y][unit.x] === 'h') r += 1;
  if (r > 1 && g.relics.includes('Tideglass Lens') && unit.side === 'player') r += 1;
  return r;
}
export function targetsInRange(g, unit) {
  const r = rangeOf(g, unit);
  return g.units.filter(u => u.alive && u.side !== unit.side && dist(unit, u) <= r && dist(unit, u) >= (r > 1 ? 2 : 1));
}
export function healTargets(g, unit) {
  return g.units.filter(u => u.alive && u.side === unit.side && u.hp < u.maxHp && dist(unit, u) <= 2);
}

export function damageForecast(g, attacker, defender) {
  let atk = attacker.atk;
  if (attacker.classId === 'archer' && g.map.rows[attacker.y][attacker.x] === 'h') atk += 2;
  if (attacker.classId === 'cavalry') atk += Math.floor(attacker.moved / 2);
  if (attacker.classId === 'rogue' && defender.classId !== 'golem') atk += 4;
  if (attacker.side === 'player' && g.relics.includes('Vess’s Signet')) atk += 1;
  let def = defender.def + terrainAt(g, defender.x, defender.y).def;
  if (defender.classId === 'knight' && g.units.some(u => u.alive && u.side === defender.side && u !== defender && dist(u, defender) === 1)) def += 3;
  if ((g.map.rows[defender.y][defender.x] === 'F' || g.map.rows[defender.y][defender.x] === 'B')
      && defender.side === 'player' && g.relics.includes('Salted Banner')) def += 2;
  if (attacker.classId === 'crossbow') def = Math.floor(def / 2);
  const dmg = Math.max(1, atk - def);
  const counter = defender.alive && dist(attacker, defender) <= rangeOf(g, defender)
    ? Math.max(1, Math.floor((defender.atk - attacker.def) / (defender.classId === 'spear' ? 1 : 2))) : 0;
  return { dmg, counter, lethal: dmg >= defender.hp };
}

function logLine(g, s) { g.log.push(s); if (g.log.length > 40) g.log.shift(); }
function floater(g, x, y, text, color) { g.floaters.push({ x, y, text, color, t: 0 }); }

export function attack(g, attacker, defender) {
  const f = damageForecast(g, attacker, defender);
  defender.hp -= f.dmg;
  floater(g, defender.x, defender.y, '-' + f.dmg, '#ffd76e');
  logLine(g, `${attacker.name} (${classById(attacker.classId).name}) hits ${defender.name} for ${f.dmg}.`);
  if (attacker.classId === 'mage') {
    for (const u of g.units.filter(u => u.alive && u.side !== attacker.side && u !== defender && dist(u, defender) === 1)) {
      const splash = u.classId === 'golem' ? 2 : 4;
      u.hp -= splash; floater(g, u.x, u.y, '-' + splash, '#8ad4ff');
      if (u.hp <= 0) kill(g, attacker, u);
    }
  }
  if (attacker.classId === 'warlock') attacker.hp = Math.min(attacker.maxHp, attacker.hp + Math.floor(f.dmg / 2));
  if (defender.hp <= 0) { kill(g, attacker, defender); }
  else if (f.counter > 0) {
    attacker.hp -= f.counter;
    floater(g, attacker.x, attacker.y, '-' + f.counter, '#ff9a8a');
    logLine(g, `${defender.name} counters for ${f.counter}.`);
    if (attacker.hp <= 0) kill(g, defender, attacker);
  }
  attacker.acted = true;
  g.shake = 6;
  checkEnd(g);
}

function kill(g, killer, victim) {
  victim.hp = 0; victim.alive = false;
  killer.kills++; killer.xp += 30;
  logLine(g, `${victim.name} falls! ${killer.name} gains 30 XP.`);
  floater(g, victim.x, victim.y, 'FALLEN', '#ffffff');
  if (victim.side === 'foe') { g.kills++; g.score += 120 + (victim.boss ? 500 : 0); g.gold += 18; }
  else g.losses++;
  if (killer.xp >= 60 && killer.side === 'player') {
    killer.xp -= 60; killer.level++; killer.maxHp += 4; killer.hp += 4; killer.atk += 1;
    logLine(g, `${killer.name} reaches level ${killer.level}!`);
    floater(g, killer.x, killer.y, 'LEVEL UP', '#aef29a');
  }
}

export function heal(g, cleric, ally) {
  let amount = 10 + cleric.level * 2;
  if (g.relics.includes('Dawn Reliquary')) amount *= 2;
  ally.hp = Math.min(ally.maxHp, ally.hp + amount);
  floater(g, ally.x, ally.y, '+' + amount, '#aef29a');
  logLine(g, `${cleric.name} mends ${ally.name} for ${amount}.`);
  cleric.acted = true;
}

export function select(g, unit) {
  g.selected = unit;
  g.reachable = unit && !unit.acted ? reachableTiles(g, unit) : new Map();
  g.targets = unit && !unit.acted ? targetsInRange(g, unit) : [];
  g.forecast = null;
}

export function moveUnit(g, unit, x, y) {
  const cost = g.reachable.get(x + ',' + y);
  const occ = unitAt(g, x, y);
  if (cost === undefined || (occ && occ !== unit)) return false;
  unit.moved = cost; unit.x = x; unit.y = y;
  g.reachable = new Map();
  g.targets = targetsInRange(g, unit);
  logLine(g, `${unit.name} advances to ${'ABCDEFGHIJKL'[x]}${y + 1}.`);
  if (!g.targets.length && unit.classId !== 'cleric') { /* may still wait */ }
  return true;
}

export function refreshQueue(g) {
  g.queue = g.units.filter(u => u.alive)
    .map(u => ({ u, init: u.spd + (g.relics.includes('Brass Astrolabe') && u.side === 'player' ? 1 : 0) }))
    .sort((a, b) => b.init - a.init).map(e => e.u);
}

function checkEnd(g) {
  if (g.over) return;
  const foesLeft = g.foes.some(u => u.alive);
  const heroesLeft = g.company.some(u => u.alive);
  const bannerHeld = g.map.banner && g.company.some(u => u.alive && g.map.rows[u.y][u.x] === 'B');
  if (!heroesLeft) { g.over = true; g.won = false; g.screen = 'summary'; }
  else if (!foesLeft || bannerHeld) {
    g.over = true; g.won = true;
    const parBonus = Math.max(0, (g.map.par - g.turn + 1)) * 60;
    g.score += 400 + parBonus; g.gold += g.map.gold;
    g.lastReward = { gold: g.map.gold, parBonus };
    logLine(g, bannerHeld ? 'The banner is yours!' : 'The field is yours!');
    g.screen = g.mode === 'endless' ? 'battle' : 'camp';
    if (g.mode === 'endless') { g.wave++; startMap(g, ri(g.rng, MAPS.length)); }
  }
}

// Enemy phase: each foe hunts the nearest hero, strikes if it can, clerics mend their wounded.
export function enemyPhase(g) {
  g.phase = 'foe';
  for (const foe of g.foes.filter(u => u.alive)) {
    if (g.over) break;
    if (foe.classId === 'cleric') {
      const hurt = healTargets(g, foe).filter(u => u.hp < u.maxHp * .55).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (hurt) { heal(g, foe, hurt); continue; }
    }
    let targets = targetsInRange(g, foe);
    if (!targets.length) {
      const reach = reachableTiles(g, foe);
      const heroes = g.company.filter(u => u.alive);
      let bestTile = null, bestScore = Infinity;
      for (const key of reach.keys()) {
        const [x, y] = key.split(',').map(Number);
        const d = Math.min(...heroes.map(h => Math.abs(h.x - x) + Math.abs(h.y - y)));
        const cover = terrainAt(g, x, y).def;
        const score = d * 10 - cover * 3 + reach.get(key);
        if (score < bestScore) { bestScore = score; bestTile = { x, y, c: reach.get(key) }; }
      }
      if (bestTile && !unitAt(g, bestTile.x, bestTile.y)) { foe.moved = bestTile.c; foe.x = bestTile.x; foe.y = bestTile.y; }
      targets = targetsInRange(g, foe);
    }
    if (targets.length) {
      const prey = targets.sort((a, b) =>
        (damageForecast(g, foe, b).lethal - damageForecast(g, foe, a).lethal) || a.hp - b.hp)[0];
      attack(g, foe, prey);
    } else foe.acted = true;
  }
  // Fort healing and paladin auras at the turn's end.
  for (const u of g.units.filter(u => u.alive)) {
    if (g.map.rows[u.y][u.x] === 'F') u.hp = Math.min(u.maxHp, u.hp + 4);
    if (g.units.some(p => p.alive && p.classId === 'paladin' && p.side === u.side && p !== u && dist(p, u) === 1))
      u.hp = Math.min(u.maxHp, u.hp + 3);
  }
  g.turn++; g.turnsTotal++;
  for (const u of g.units) { u.acted = false; u.moved = 0; }
  g.phase = 'player'; g.selected = null; g.reachable = new Map(); g.targets = [];
  refreshQueue(g);
  logLine(g, `Turn ${g.turn}: your move, Captain.`);
  g.message = 'Your move — blue units are ready. SPACE ends the turn.';
  checkEnd(g);
}

export function buyRelic(g, relic) {
  if (g.gold < relic.cost || g.relics.includes(relic.name)) return false;
  g.gold -= relic.cost; g.relics.push(relic.name);
  logLine(g, `The company takes the ${relic.name}.`);
  return true;
}
export function trainUnit(g, unit, stat) {
  const cost = 60;
  if (g.gold < cost) return false;
  g.gold -= cost;
  if (stat === 'atk') unit.atk += 1;
  if (stat === 'hp') { unit.maxHp += 5; unit.hp += 5; }
  if (stat === 'move') unit.move += 1;
  g.upgrades[unit.name] = (g.upgrades[unit.name] || 0) + 1;
  return true;
}
export { CLASSES, MAPS, RELICS };
