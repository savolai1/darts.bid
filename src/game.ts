export type StartScore = 101 | 301 | 501 | 701;
export type Player = { name: string; remaining: number };
export type Visit = { player: number; points: number; credited: number; before: number; after: number; bust: boolean; darts?: number };
export type Game = { schema: 1; start: StartScore; doubleOut: boolean; players: Player[]; turn: number; visits: Visit[]; winner: number | null };
export type Decision = 'invalid' | 'bust' | 'confirm' | 'score' | 'win';
const dart = [...new Set([0,25,50,...Array.from({length:20},(_,i)=>i+1).flatMap(n=>[n,n*2,n*3])])];
const doubles = [50,...Array.from({length:20},(_,i)=>(i+1)*2)];
const totals = new Set<number>();
const finishes = new Set<number>();
for (const a of dart) for (const b of dart) {
  for (const c of dart) totals.add(a+b+c);
  for (const c of doubles) finishes.add(a+b+c);
}
export function newGame(start: StartScore, doubleOut: boolean, names: string[], starter=0): Game {
  if (![101,301,501,701].includes(start) || typeof doubleOut !== 'boolean' || names.length<1 || names.length>8 || names.some(n=>typeof n !== 'string'||!n.trim()||n.length>24)) throw new Error('Virheelliset peliasetukset.');
  if (!Number.isInteger(starter)||starter<0||starter>=names.length) throw new Error('Virheellinen aloittaja.');
  return { schema:1,start,doubleOut,players:names.map(name=>({name:name.trim(),remaining:start})),turn:starter,visits:[],winner:null };
}
export function decide(game: Game, points: number, confirmed = false): Decision {
  if (game.winner !== null || !Number.isInteger(points) || !totals.has(points)) return 'invalid';
  const after = game.players[game.turn].remaining-points;
  if (after<0 || (game.doubleOut && after===1)) return 'bust';
  if (after===0) {
    if (!game.doubleOut) return 'win';
    if (!finishes.has(points)) return 'bust';
    return confirmed ? 'win' : 'confirm';
  }
  return 'score';
}
export function applyVisit(game: Game, points: number, finish?: 'double' | 'not-double', thrown=3): Game {
  const decision = decide(game,points,finish==='double');
  if (decision==='invalid' || (decision==='confirm' && finish!=='not-double')) throw new Error('Heittoa ei voi hyväksyä.');
  const bust = decision==='bust' || decision==='confirm';
  const before = game.players[game.turn].remaining;
  const after = bust ? before : before-points;
  const winner = after===0 ? game.turn : null;
  if (!Number.isInteger(thrown)||thrown<1||thrown>3||(winner===null&&thrown!==3)) throw new Error('Virheellinen tikkamäärä.');
  return {...game,players:game.players.map((p,i)=>i===game.turn?{...p,remaining:after}:p),
    visits:[...game.visits,{player:game.turn,points,credited:bust?0:points,before,after,bust,darts:thrown}],
    winner,turn:winner===null?(game.turn+1)%game.players.length:game.turn};
}
export function undo(game: Game): Game {
  const last = game.visits.at(-1);
  if (!last) return game;
  return {...game,players:game.players.map((p,i)=>i===last.player?{...p,remaining:last.before}:p),
    turn:last.player,visits:game.visits.slice(0,-1),winner:null};
}
export function restore(raw: string): Game | null {
  try {
    const saved = JSON.parse(raw);
    if (saved.schema!==1 || !Array.isArray(saved.players) || !Array.isArray(saved.visits)) return null;
    let game = newGame(saved.start,saved.doubleOut,saved.players.map((p: Player)=>p.name));
    for (const v of saved.visits) {
      game = applyVisit(game,v.points,v.bust?'not-double':'double',v.darts??3);
      const actual = game.visits.at(-1)!;
      if (['player','points','credited','before','after','bust'].some(k=>actual[k as keyof Visit]!==v[k])) return null;
    }
    return game;
  } catch { return null; }
}

export const validVisitTotal = (points:number) => Number.isInteger(points) && totals.has(points);
