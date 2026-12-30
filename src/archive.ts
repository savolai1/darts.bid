import {finishCounts} from './checkout.ts';
const finishable=new Map<string,boolean>();
function canFinish(n:number,doubleOut:boolean){if(n<1||n>(doubleOut?170:180))return false;const key=n+':'+doubleOut;if(!finishable.has(key))finishable.set(key,finishCounts(n,doubleOut).length>0);return finishable.get(key)!;}
import {restoreSession,playerStats,cricketStats,type Session,type Config,type Event} from './session.ts';
export type Profile={id:string;name:string;createdAt:number};
export type Active={id:string;startedAt:number;profiles:(string|null)[]};
export type MatchRecord=Active&{endedAt:number;config:Config;events:Event[]};
export type Archive={profiles:Profile[];matches:MatchRecord[]};
export const emptyArchive=():Archive=>({profiles:[],matches:[]});
export function makeId(){return globalThis.crypto?.randomUUID?.()??`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;}
export function createProfile(a:Archive,name:string,now=Date.now(),id:string=makeId()):Profile{
 const n=name.trim();if(!n||n.length>24)throw Error('Nimen on oltava 1–24 merkkiä.');if(a.profiles.some(p=>p.name.toLocaleLowerCase('fi')===n.toLocaleLowerCase('fi')))throw Error('Samanniminen profiili on jo olemassa.');const p={id,name:n,createdAt:now};a.profiles.push(p);return p;
}
export function renameProfile(a:Archive,id:string,name:string){const p=a.profiles.find(p=>p.id===id),n=name.trim();if(!p||!n||n.length>24)throw Error('Virheellinen nimi.');if(a.profiles.some(x=>x.id!==id&&x.name.toLocaleLowerCase('fi')===n.toLocaleLowerCase('fi')))throw Error('Samanniminen profiili on jo olemassa.');p.name=n;}
export function beginMatch(a:Archive,c:Config,now=Date.now(),id:string=makeId()):Active{
 const used=new Set<string>();const profiles=c.names.map((name,i)=>{if(c.botLevel&&i===1)return null;const existing=a.profiles.find(p=>p.name.toLocaleLowerCase('fi')===name.toLocaleLowerCase('fi'))??createProfile(a,name,now);if(used.has(existing.id))return null;used.add(existing.id);return existing.id;});return {id,startedAt:now,profiles};
}
export function syncMatch(a:Archive,active:Active,s:Session,now=Date.now()){
 const idx=a.matches.findIndex(m=>m.id===active.id);
 if(s.winner===null){if(idx>=0)a.matches.splice(idx,1);return;}
 const record:MatchRecord={...active,endedAt:idx>=0?a.matches[idx].endedAt:now,config:s.config,events:s.events};if(idx>=0)a.matches[idx]=record;else a.matches.push(record);
}
export function recordSession(m:MatchRecord):Session|null{return restoreSession(JSON.stringify({schema:2,config:m.config,events:m.events}));}
export function decodeStore(raw:string):{archive:Archive;active:Active|null;session:Session|null}|null{
 try{const x=JSON.parse(raw);if(x.schema!==3||!Array.isArray(x.archive?.profiles)||!Array.isArray(x.archive?.matches))return null;
 const archive:Archive=x.archive;const ids=new Set<string>();for(const p of archive.profiles){if(typeof p.id!=='string'||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>24||!Number.isFinite(p.createdAt))return null;ids.add(p.id);}
 const matches=new Set<string>();for(const m of archive.matches){if(!validActive(m,ids,m.config?.names?.length)||matches.has(m.id)||!Number.isFinite(m.endedAt)||!Array.isArray(m.events))return null;matches.add(m.id);}
 const session=x.session?restoreSession(JSON.stringify(x.session)):null;if(x.session&&!session)return null;const active=x.active??null;if(session?!validActive(active,ids,session.config.names.length):active!==null)return null;return {archive,active,session};}catch{return null;}
}
function validActive(a:Active|null,ids:Set<string>,count:number){return !!a&&typeof a.id==='string'&&Number.isFinite(a.startedAt)&&Array.isArray(a.profiles)&&a.profiles.length===count&&a.profiles.every(p=>p===null||ids.has(p));}
export function encodeStore(archive:Archive,active:Active|null,session:Session|null){return JSON.stringify({schema:3,archive,active,session:session?{schema:2,config:session.config,events:session.events}:null});}
export function profileStats(a:Archive,id:string,from=-Infinity){
 let firstNinePoints=0,firstNineDarts=0,checkoutVisits=0,checkoutWins=0,x01Darts=0,x01Points=0,specialGames=0;
 const rings:Record<string,number>={};
 const note=(d:{target:number;mult:number})=>{recorded++;if(d.target){hits++;sectors[d.target]++;const key=d.target+':'+d.mult;rings[key]=(rings[key]??0)+1;}};
 let matches=0,wins=0,competitive=0,legs=0,points=0,darts=0,checkout=0,max=0,best=0,hundred=0,oneforty=0,cricketDarts=0,marks=0,recorded=0,hits=0,practice=0;const sectors=Array(26).fill(0) as number[];const trend:{date:number;average:number}[]=[];
 for(const m of [...a.matches].sort((a,b)=>a.endedAt-b.endedAt)){
  if(m.endedAt<from)continue;const i=m.profiles.indexOf(id);if(i<0)continue;const s=recordSession(m);if(!s||s.winner===null)continue;matches++;if(s.config.names.length>1){competitive++;if(s.winner===i)wins++;legs+=s.totalLegs[i];}else if(['clock','score','bob27'].includes(s.config.mode))practice++;
  if(['shanghai','killer','bob27'].includes(s.config.mode))specialGames++;
  if(s.config.mode==='x01'){const st=playerStats(s,i);points+=st.points;darts+=st.darts;checkout=Math.max(checkout,st.checkout);max+=st.max;best=Math.max(best,st.best);hundred+=st.hundred;oneforty+=st.oneforty;if(st.darts)trend.push({date:m.endedAt,average:st.average});
   for(const leg of [...s.history,s.current])if(leg.mode==='x01'){const vs=leg.game.visits.filter(v=>v.player===i);for(const v of vs.slice(0,3)){firstNinePoints+=v.credited;firstNineDarts+=v.darts??3;}for(const v of vs){if(canFinish(v.before,leg.game.doubleOut)){checkoutVisits++;if(v.after===0&&!v.bust)checkoutWins++;}}}x01Darts+=st.darts;x01Points+=st.points;}
  if(s.config.mode==='cricket'){const st=cricketStats(s,i);cricketDarts+=st.darts;marks+=st.marks;}
  // Match events are aligned to the corresponding leg's visits, preserving individual dart data.
  const visits=[...s.history,s.current].flatMap(l=>l.mode==='x01'?l.game.visits:[]);let vi=0;
  for(const e of m.events){if(e.type==='x01'||e.type==='x01-darts'){const v=visits[vi++];if(e.type==='x01-darts'&&v?.player===i)for(const d of e.hits)note(d);}else if(e.type==='score-darts'&&i===0)for(const d of e.hits)note(d);}
  for(const l of [...s.history,s.current]){if(l.mode==='cricket'){for(const t of l.game.throws)if(t.player===i)note(t.hit);}else if('game' in l&&'roundHits' in l.game){for(const t of l.game.throws)if(t.player===i)note(t.hit);}}
 }

 return {rings,firstNine:firstNineDarts?firstNinePoints*3/firstNineDarts:0,firstNineDarts,checkoutVisits,checkoutWins,x01Darts,x01Points,specialGames,matches,wins,competitive,legs,average:darts?points*3/darts:0,checkout,max,best,hundred,oneforty,mpr:cricketDarts?marks*3/cricketDarts:0,recorded,hits,sectors,practice,trend};
}
