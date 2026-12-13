// Saltmarch Standard — data tables: 12 classes, 6 terrains, 8 campaign maps, 9 relics, 4 modes.
export const W = 1280, H = 800, COLS = 12, ROWS = 9, TILE = 52;
export const GX = 262, GY = 118; // grid origin on the battle screen

export const CLASSES = [
  { id:'knight',   name:'Knight',    glyph:'K', hp:34, atk:9,  def:5, move:4, range:1, spd:5,  skill:'Shieldwall',  desc:'+3 DEF when beside an ally',        color:'#e8c15a' },
  { id:'spear',    name:'Spearman',  glyph:'S', hp:28, atk:8,  def:4, move:4, range:1, spd:6,  skill:'Brace',       desc:'counterattacks for full damage',    color:'#d98e4a' },
  { id:'archer',   name:'Archer',    glyph:'A', hp:22, atk:9,  def:2, move:4, range:3, spd:7,  skill:'High Ground', desc:'+2 ATK and +1 range from a hill',   color:'#7ec850' },
  { id:'crossbow', name:'Crossbow',  glyph:'X', hp:24, atk:11, def:2, move:3, range:3, spd:4,  skill:'Piercing Bolt',desc:'ignores half of target DEF',       color:'#b8a24a' },
  { id:'mage',     name:'Tide Mage', glyph:'M', hp:20, atk:12, def:1, move:4, range:2, spd:6,  skill:'Splash',      desc:'hits enemies beside the target',    color:'#5ab8e8' },
  { id:'cleric',   name:'Cleric',    glyph:'C', hp:24, atk:5,  def:3, move:4, range:2, spd:6,  skill:'Mend',        desc:'heals an ally instead of striking', color:'#f2e6c9' },
  { id:'rogue',    name:'Rogue',     glyph:'R', hp:23, atk:10, def:2, move:6, range:1, spd:10, skill:'Flank',       desc:'+4 ATK from behind or the side',    color:'#9a6ae0' },
  { id:'cavalry',  name:'Cavalry',   glyph:'V', hp:30, atk:10, def:3, move:7, range:1, spd:9,  skill:'Charge',      desc:'+1 ATK per 2 tiles moved',          color:'#e06a5a' },
  { id:'paladin',  name:'Paladin',   glyph:'P', hp:36, atk:8,  def:6, move:3, range:1, spd:4,  skill:'Aura of Dawn',desc:'allies beside her heal 3 a turn',   color:'#f5d76e' },
  { id:'warlock',  name:'Warlock',   glyph:'W', hp:21, atk:12, def:1, move:4, range:2, spd:5,  skill:'Life Tap',    desc:'drains half the damage dealt',      color:'#c04a8a' },
  { id:'ranger',   name:'Ranger',    glyph:'N', hp:25, atk:8,  def:3, move:5, range:3, spd:8,  skill:'Pathfinder',  desc:'forest and marsh cost 1 to cross',  color:'#4ac08a' },
  { id:'golem',    name:'Salt Golem',glyph:'G', hp:42, atk:10, def:6, move:2, range:1, spd:2,  skill:'Immovable',   desc:'cannot be flanked, halves splash',  color:'#aab4bc' },
];
export const classById = id => CLASSES.find(c => c.id === id);

export const TERRAIN = {
  '.': { name:'Salt Flat', color:'#cbb98a', dark:'#bfa978', cost:1, def:0, note:'open ground' },
  'f': { name:'Reedwood',  color:'#5d8a4e', dark:'#4e7740', cost:2, def:2, note:'+2 DEF, slow going' },
  'h': { name:'Dune Hill', color:'#d9b878', dark:'#c9a45e', cost:2, def:1, note:'+1 DEF, archers +range' },
  '~': { name:'Brine Pool',color:'#4a90b8', dark:'#3d7ca0', cost:99,def:0, note:'impassable water' },
  'm': { name:'Marsh',     color:'#7a9a6a', dark:'#68855a', cost:2, def:0, note:'very slow, no cover' },
  'F': { name:'Old Fort',  color:'#9a8a7a', dark:'#87765f', cost:1, def:3, note:'+3 DEF, heals 4 a turn' },
  'r': { name:'Causeway',  color:'#b8a888', dark:'#a69674', cost:1, def:0, note:'fast road' },
  'B': { name:'Banner',    color:'#e8d8a8', dark:'#d9c48e', cost:1, def:1, note:'hold it to win some maps' },
};

// Map rows use terrain letters. Player deploys on the left, the enemy on the right.
export const MAPS = [
  { name:'1 · The Salt Ford', objective:'Rout the ford guard', par:6, gold:120,
    rows:['....ff......','..f....~~...','....h.~~..F.','rr.rr.rr.rr.','....h.~~....','..f....~~.f.','....ff......','......h...f.','..f......f..'],
    foe:[['spear',9,3],['archer',10,2],['knight',9,5],['rogue',10,6]] },
  { name:'2 · Reedwood Ambush', objective:'Survive the ambush — rout them', par:7, gold:150,
    rows:['ff..ff..ff..','f..f..mm..f.','..ff.mmmm.f.','....f..f....','rr.rr..rr.rr','....f..f..F.','..ff.mmmm...','f..f..mm..f.','ff..ff..ff..'],
    foe:[['rogue',8,1],['rogue',9,7],['archer',10,4],['spear',9,3],['mage',11,5]] },
  { name:'3 · Dunes of Kess', objective:'Take the hill fort', par:7, gold:170,
    rows:['..h....h....','.h..hh...h..','....hh.F.h..','..h..hh.....','rr.rr.rr.rr.','.....hh..h..','..h..hh.F...','.h...hh...h.','....h....h..'],
    foe:[['archer',8,2],['crossbow',10,6],['knight',9,4],['cavalry',11,3],['ranger',11,6]] },
  { name:'4 · The Brine Causeway', objective:'Cross and rout the toll-keepers', par:8, gold:200,
    rows:['....~~......','..f.~~..f...','....~~....F.','rrrrrrrrrrr.','....~~......','..h.~~..h...','....~~..f...','....~~......','..f.~~...f..'],
    foe:[['knight',8,3],['spear',9,2],['archer',10,5],['warlock',11,4],['rogue',9,6]] },
  { name:'5 · Marsh of Bells', objective:'Silence the bell wardens', par:8, gold:230,
    rows:['..mm....mm..','.mmmm..mmmm.','..mm.f..mm..','....f..F....','rr.rr..rr.rr','....f..f....','..mm....mm..','.mmmm..mmmm.','..mm....mm..'],
    foe:[['mage',9,3],['warlock',10,5],['golem',8,4],['archer',11,2],['rogue',9,7],['ranger',11,6]] },
  { name:'6 · Fort Saltmere', objective:'Storm the fort — hold the banner', par:9, gold:260, banner:true,
    rows:['....ff..FFF.','..f.....F.B.','....h...FFF.','rr.rr.rr....','....h.......','..f....ff...','......h...f.','..f......f..','....ff......'],
    foe:[['knight',8,2],['paladin',9,1],['crossbow',10,3],['archer',9,5],['spear',8,4],['mage',11,6]] },
  { name:'7 · The Glass Flats', objective:'Rout the mirror company', par:9, gold:300,
    rows:['.h..f....f..','....~~..h...','..f.~~......','rr.rrrrrr.rr','......~~.f..','..h...~~....','....f..h..F.','.f......f...','....h....h..'],
    foe:[['cavalry',9,1],['cavalry',9,7],['ranger',10,4],['warlock',11,3],['knight',8,4],['rogue',10,6]] },
  { name:'8 · Standard of the Salt March', objective:'Defeat Warlord Vess and her guard', par:10, gold:400, boss:true,
    rows:['ff..h....FFF','f......h.F.B','..f..mm..FFF','rr.rr.mm....','....h.......','..f....ff.h.','......h.....','..f......f..','ff....h.....'],
    foe:[['paladin',10,1],['golem',8,4],['warlock',10,6],['crossbow',11,3],['cavalry',9,7],['rogue',8,2],['archer',11,5]] },
];

export const RELICS = [
  { name:'Brass Astrolabe', desc:'+1 SPD to the whole company', cost:140 },
  { name:'Salted Banner',   desc:'+2 DEF on fort and banner tiles', cost:120 },
  { name:'Tideglass Lens',  desc:'ranged units +1 range', cost:180 },
  { name:'Iron Rations',    desc:'heal 25% between maps', cost:100 },
  { name:'War Drums',       desc:'+1 MOVE on the first turn', cost:130 },
  { name:'Glass Dagger',    desc:'rogues and rangers +3 ATK', cost:150 },
  { name:'Dawn Reliquary',  desc:'clerics and paladins heal double', cost:160 },
  { name:'Causeway Boots',  desc:'marsh and reedwood cost 1 less', cost:140 },
  { name:'Vess’s Signet',   desc:'+15% score, +1 ATK to all', cost:220 },
];

export const MODES = [
  { id:'campaign', name:'Saltmarch Campaign', desc:'8 maps, one company, gold and relics between battles' },
  { id:'daily',    name:'Daily Muster',       desc:'today’s seeded map and company — same for everyone' },
  { id:'endless',  name:'Endless Muster',     desc:'wave after wave on a shifting field, score chase' },
  { id:'skirmish', name:'Free Skirmish',      desc:'pick a map, both companies at full strength' },
];

export const HERO_NAMES = ['Mara','Tobin','Sella','Odo','Ines','Bran','Yara','Colm','Petra','Hask','Lio','Nessa'];
export const FOE_NAMES  = ['Vess','Karg','Miren','Doss','Ulka','Renn','Sable','Torv','Ilsa','Marek','Odra','Fen'];
export const COUNTS = { classes:12, maps:8, terrains:7, relics:9, modes:4 };
