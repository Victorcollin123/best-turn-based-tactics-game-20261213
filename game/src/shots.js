// Staged screenshot scenes — real renders of the game's own engine and state, mid-battle.
import { newGame, startMap, select, attack, heal, enemyPhase } from './world.js';

export function stage(name) {
  const g = newGame('campaign', 20261213);
  if (name === 'title') { g.screen = 'title'; g.t = 3.1; return g; }
  if (name === 'camp') {
    g.mapIndex = 2; g.gold = 640; g.score = 2380; g.kills = 14; g.losses = 1;
    g.relics = ['Brass Astrolabe', 'Iron Rations'];
    g.company.forEach((u, i) => { u.level = 2 + (i % 2); u.kills = 1 + i; u.xp = 15 + i * 8;
      u.maxHp += 4; u.hp = u.maxHp - (i * 3 % 9); u.atk += 1; });
    g.lastReward = { gold: 170, parBonus: 120 };
    g.screen = 'camp'; return g;
  }
  if (name === 'summary') {
    g.mapIndex = 7; g.won = true; g.over = true; g.score = 8940; g.gold = 720;
    g.kills = 47; g.losses = 3; g.turnsTotal = 58; g.turn = 9;
    g.relics = ['Brass Astrolabe', 'Tideglass Lens', 'Dawn Reliquary', 'Vess’s Signet'];
    g.company.forEach((u, i) => { u.level = 3 + (i % 3); u.kills = 5 + i; });
    g.screen = 'summary'; return g;
  }
  // battle: map 6 (fort + banner), three turns in, archer selected with forecast showing
  startMap(g, 5);
  g.screen = 'battle'; g.score = 4120; g.gold = 480; g.kills = 19; g.losses = 1;
  g.relics = ['Brass Astrolabe', 'Salted Banner'];
  const [knight, archer, mage, rogue, cleric, cavalry] = g.company;
  knight.level = 3; archer.level = 3; mage.level = 2; rogue.level = 3;
  Object.assign(knight, { x: 6, y: 3, hp: 24 });
  Object.assign(archer, { x: 5, y: 2, hp: 17 });
  Object.assign(mage,   { x: 4, y: 5, hp: 20, acted: true });
  Object.assign(rogue,  { x: 7, y: 5, hp: 13 });
  Object.assign(cleric, { x: 4, y: 3, hp: 24 });
  Object.assign(cavalry,{ x: 5, y: 6, hp: 21, acted: true });
  const foeSpots = [[8,2,19],[9,1,30],[9,3,15],[8,5,22],[8,4,11],[10,6,20]];
  g.foes.forEach((u, i) => { const [x, y, hp] = foeSpots[i]; u.x = x; u.y = y; u.hp = Math.min(hp, u.maxHp); });
  g.turn = 4;
  g.log = [
    'Fort Saltmere — storm the fort, hold the banner.',
    'Mara (Knight) hits Karg for 7.', 'Karg counters for 2.',
    'Yara (Rogue) hits Doss for 11.', 'Doss falls! Yara gains 30 XP.',
    'Sella (Tide Mage) splashes Miren and Ulka.',
    'Ines (Cleric) mends Mara for 14.', 'Turn 4: your move, Captain.',
  ];
  select(g, archer);
  g.hover = { x: g.foes[2].x, y: g.foes[2].y };
  g.hoverUnit = g.foes[2];
  g.message = 'Tobin the Archer is ready — blue tiles move, red foes are in bowshot.';
  g.t = 5.4;
  return g;
}
export { attack, heal, enemyPhase };
