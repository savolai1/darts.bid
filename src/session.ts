import {newGame,applyVisit,restore as restoreLegacy,validVisitTotal,type Game,type StartScore} from './game.ts';
import {newCricket,cricketDart,type Cricket,type Hit} from './cricket.ts';
import {finishCounts} from './checkout.ts';
import {evaluateTurn,type DartHit} from './dart-turn.ts';
import {isSpecial,newSpecial,specialDart,type SpecialMode,type SpecialGame} from './special.ts';
export type Mode='x01'|'cricket'|'clock'|'score'|SpecialMode;
export type Config={mode:Mode;start:StartScore;doubleOut:boolean;names:string[];format:'single'|'legs'|'sets';legs:number;sets:number;botLevel?:number};
export type Event={type:'x01';points:number;finish?:'double'|'not-double';darts?:number}|{type:'x01-darts';hits:DartHit[]}|{type:'score-darts';hits:DartHit[]}|{type:'cricket';hit:Hit}|{type:'next'}|{type:'clock';hit:boolean}|{type:'score';points:number}|{type:'special-dart';hit:DartHit};
export type Leg={mode:'x01';game:Game}|{mode:'cricket';game:Cricket}|{mode:'clock';hits:boolean[]}|{mode:'score';visits:number[]}|{mode:SpecialMode;game:SpecialGame};
export type Session={schema:2;config:Config;events:Event[];current:Leg;history:Leg[];legWins:number[];setWins:number[];totalLegs:number[];winner:number|null};
export function defaults():Config{return {mode:'x01',start:501,doubleOut:true,names:['Pelaaja 1','Pelaaja 2'],format:'single',legs:2,sets:2};}
function valid(config:Config){
 if(!['x01','cricket','clock','score','shanghai','killer','bob27'].includes(config.mode)||![101,301,501,701].includes(config.start)||typeof config.doubleOut!=='boolean'||!Array.isArray(config.names)||config.names.length<1||config.names.length>8||config.names.some(n=>typeof n!=='string'||!n.trim()||n.length>24)||!['single','legs','sets'].includes(config.format)||!Number.isInteger(config.legs)||config.legs<1||config.legs>5||!Number.isInteger(config.sets)||config.sets<1||config.sets>5)throw Error('Virheelliset peliasetukset.');
 if(config.botLevel!==undefined&&(config.mode!=='x01'||config.names.length!==2||!Number.isInteger(config.botLevel)||config.botLevel<1||config.botLevel>10))throw Error('Virheellinen tietokonevastustaja.');
 if((config.mode==='cricket'||config.mode==='killer')&&config.names.length<2)throw Error('Cricket vaatii vähintään kaksi pelaajaa.');
 if(['clock','score','bob27'].includes(config.mode)&&(config.names.length!==1||config.format!=='single'))throw Error('Harjoittelu on yhden pelaajan peli.');
 if(isSpecial(config.mode)&&config.format!=='single')throw Error('Virheelliset peliasetukset.');
 if(config.names.length===1&&config.format!=='single')throw Error('Ottelu vaatii vähintään kaksi pelaajaa.');
}
function leg(c:Config,starter:number):Leg{
 if(c.mode==='x01')return {mode:'x01',game:newGame(c.start,c.doubleOut,c.names,starter)};
 if(c.mode==='cricket')return {mode:'cricket',game:newCricket(c.names,starter)};
 if(isSpecial(c.mode))return {mode:c.mode,game:newSpecial(c.mode,c.names.length)};
 if(c.mode==='clock')return {mode:'clock',hits:[]};return {mode:'score',visits:[]};
}
export function legWinner(l:Leg):number|null{
 if('game' in l)return l.game.winner;
 if(l.mode==='clock')return l.hits.filter(Boolean).length===21?0:null;
 return l.visits.length===10?0:null;
}
export function newSession(config:Config):Session{
 valid(config);const c={...config,names:config.names.map(n=>n.trim())};const zeros=()=>c.names.map(()=>0);
 return {schema:2,config:c,events:[],current:leg(c,0),history:[],legWins:zeros(),setWins:zeros(),totalLegs:zeros(),winner:null};
}
export function applyEvent(s:Session,e:Event):Session{
 const previous=legWinner(s.current);if(s.winner!==null)throw Error('Peli on päättynyt.');
 if(e.type==='next'){
  if(previous===null)throw Error('Legi on kesken.');
  const history=[...s.history,s.current];const reset=s.config.format==='sets'&&s.legWins.some(n=>n>=s.config.legs);
  return {...s,history,legWins:reset?s.legWins.map(()=>0):s.legWins,current:leg(s.config,history.length%s.config.names.length),events:[...s.events,e]};
 }
 if(previous!==null)throw Error('Aloita seuraava legi.');
 let current:Leg;
 if(s.current.mode==='x01'&&e.type==='x01'){
  if(e.finish!==undefined&&!['double','not-double'].includes(e.finish))throw Error('Virheellinen lopetus.');
  const game=applyVisit(s.current.game,e.points,e.finish,e.darts??3);
  if(game.winner!==null&&!finishCounts(e.points,game.doubleOut).includes(e.darts??3))throw Error('Lopetus ei ole mahdollinen tällä tikkamäärällä.');
  current={mode:'x01',game};
 }else if(s.current.mode==='x01'&&e.type==='x01-darts'){
  const g=s.current.game;const t=evaluateTurn(e.hits,g.players[g.turn].remaining,g.doubleOut);
  if(t.status==='open')throw Error('Syötä kolme tikkaa tai päätä vuoro lopetuksella.');
  const game=applyVisit(g,t.points,t.status==='bust'?'not-double':t.status==='win'?'double':undefined,t.status==='win'?e.hits.length:3);
  if((t.status==='win')!==(game.winner!==null)||(t.status==='bust')!==game.visits.at(-1)?.bust)throw Error('Virheellinen tikkajono.');
  current={mode:'x01',game};
 }else if(s.current.mode==='score'&&e.type==='score-darts'){
  const t=evaluateTurn(e.hits);if(t.status!=='score')throw Error('Syötä kolme tikkaa.');
  current={mode:'score',visits:[...s.current.visits,t.points]};
 }else if('game' in s.current&&isSpecial(s.current.mode)&&e.type==='special-dart')current={mode:s.current.mode,game:specialDart(s.current.game as SpecialGame,e.hit)};
 else if(s.current.mode==='cricket'&&e.type==='cricket')current={mode:'cricket',game:cricketDart(s.current.game,e.hit)};
 else if(s.current.mode==='clock'&&e.type==='clock'&&typeof e.hit==='boolean')current={mode:'clock',hits:[...s.current.hits,e.hit]};
 else if(s.current.mode==='score'&&e.type==='score'&&validVisitTotal(e.points))current={mode:'score',visits:[...s.current.visits,e.points]};
 else throw Error('Virheellinen heitto.');
 const result={...s,current,events:[...s.events,e]};const winner=legWinner(current);if(winner===null)return result;
 const legWins=s.legWins.map((n,i)=>n+(i===winner?1:0));const totalLegs=s.totalLegs.map((n,i)=>n+(i===winner?1:0));
 let setWins=[...s.setWins];let matchWinner:number|null=null;
 if(s.config.format==='single'||(s.config.format==='legs'&&legWins[winner]>=s.config.legs))matchWinner=winner;
 if(s.config.format==='sets'&&legWins[winner]>=s.config.legs){setWins[winner]++;if(setWins[winner]>=s.config.sets)matchWinner=winner;}
 return {...result,legWins,totalLegs,setWins,winner:matchWinner};
}
export function replay(config:Config,events:Event[]):Session{return events.reduce(applyEvent,newSession(config));}
export function undoEvent(s:Session):Session{return replay(s.config,s.events.slice(0,-1));}
export function restoreSession(raw:string):Session|null{
 try{const data=JSON.parse(raw);if(data.schema!==2||!Array.isArray(data.events))return null;return replay(data.config,data.events);}catch{return null;}
}
export function migrateLegacy(raw:string):Session|null{
 const old=restoreLegacy(raw);if(!old)return null;
 try{return replay({...defaults(),start:old.start,doubleOut:old.doubleOut,names:old.players.map(p=>p.name)},old.visits.map(v=>({type:'x01',points:v.points,finish:v.bust?'not-double':'double',darts:v.darts??3})));}catch{return null;}
}
export function playerStats(s:Session,i:number){
 const visits=[...s.history,s.current].flatMap(l=>l.mode==='x01'?l.game.visits.filter(v=>v.player===i):[]);
 const points=visits.reduce((n,v)=>n+v.credited,0);const darts=visits.reduce((n,v)=>n+(v.darts??3),0);
 return {points,darts,visits:visits.length,average:darts?points*3/darts:0,best:Math.max(0,...visits.map(v=>v.credited)),hundred:visits.filter(v=>v.credited>=100).length,oneforty:visits.filter(v=>v.credited>=140).length,max:visits.filter(v=>v.credited===180).length,busts:visits.filter(v=>v.bust).length,checkout:Math.max(0,...visits.filter(v=>v.after===0&&!v.bust).map(v=>v.credited))};
}
export function cricketStats(s:Session,i:number){const darts=[...s.history,s.current].flatMap(l=>l.mode==='cricket'?l.game.throws.filter(t=>t.player===i):[]);const marks=darts.reduce((n,t)=>n+t.marks,0);return {darts:darts.length,marks,mpr:darts.length?marks*3/darts.length:0,points:darts.reduce((n,t)=>n+t.points,0)};}
