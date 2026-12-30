export const targets=[20,19,18,17,16,15,25] as const;
export type Hit={target:number;mult:number};
export type CricketPlayer={name:string;marks:number[];points:number};
export type CricketDart={player:number;hit:Hit;marks:number;points:number};
export type Cricket={players:CricketPlayer[];turn:number;dart:number;throws:CricketDart[];winner:number|null};
export function newCricket(names:string[],starter=0):Cricket{
 if(names.length<2||names.length>8||starter<0||starter>=names.length)throw Error('Cricket vaatii 2–8 pelaajaa.');
 return {players:names.map(name=>({name,marks:targets.map(()=>0),points:0})),turn:starter,dart:0,throws:[],winner:null};
}
export function validHit(h:Hit){return h.target===0&&h.mult===0 || targets.some(t=>t===h.target)&&Number.isInteger(h.mult)&&h.mult>=1&&h.mult<=(h.target===25?2:3);}
export function cricketDart(g:Cricket,hit:Hit):Cricket{
 if(g.winner!==null||!validHit(hit))throw Error('Virheellinen Cricket-heitto.');
 const players=g.players.map(p=>({...p,marks:[...p.marks]}));let marks=0,points=0;
 const idx=targets.findIndex(t=>t===hit.target);const p=players[g.turn];
 if(idx>=0){
  const closing=Math.min(hit.mult,3-p.marks[idx]);const extra=hit.mult-closing;
  p.marks[idx]+=closing;marks=closing;
  if(players.some((x,i)=>i!==g.turn&&x.marks[idx]<3)){points=extra*hit.target;marks+=extra;p.points+=points;}
 }
 const top=Math.max(...players.map(p=>p.points));const won=players.findIndex(p=>p.marks.every(m=>m===3)&&p.points===top);
 const winner=won<0?null:won;const dart=g.dart+1;
 return {players,winner,turn:winner!==null?g.turn:dart===3?(g.turn+1)%players.length:g.turn,dart:winner!==null?dart:dart%3,throws:[...g.throws,{player:g.turn,hit:{...hit},marks,points}]};
}
