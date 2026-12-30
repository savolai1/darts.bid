import {evaluateTurn,validDart,type DartHit} from './dart-turn.ts';
export type Program='doubles'|'triples'|'checkout'|'mixed'|'singles'|'daily'|'adaptive';
export type Target={kind:'double'|'triple'|'checkout'|'single';value:number};
export type Drill={id:string;profileId:string;program:Program;startedAt:number;events:DartHit[];plan?:Target[]};
export type DrillRecord=Drill&{endedAt:number};
export type Round={target:Target;hits:DartHit[];success:boolean;done:boolean};
export const programs:Record<Program,Target[]>={
 doubles:[...Array.from({length:20},(_,i)=>({kind:'double' as const,value:i+1})),{kind:'double',value:25}],
 triples:Array.from({length:20},(_,i)=>({kind:'triple' as const,value:i+1})),
 checkout:[32,40,50,61,81,100,121,170].map(value=>({kind:'checkout',value})),
 singles:Array.from({length:20},(_,i)=>({kind:'single' as const,value:i+1})),
 daily:Array.from({length:6},(_,i)=>({kind:'double' as const,value:i+1})),
 adaptive:Array.from({length:6},(_,i)=>({kind:'double' as const,value:i+1})),
 mixed:[{kind:'double',value:16},{kind:'double',value:20},{kind:'double',value:10},{kind:'triple',value:20},{kind:'triple',value:19},{kind:'triple',value:18},{kind:'checkout',value:40},{kind:'checkout',value:61},{kind:'checkout',value:81}]
};
export const targetMultiplier=(t:Target)=>t.kind==='single'?1:t.kind==='double'?2:3;
const validTarget=(t:Target)=>!!t&&Number.isInteger(t.value)&&(t.kind==='checkout'?t.value>=2&&t.value<=170:t.kind==='double'?(t.value>=1&&t.value<=20||t.value===25):(t.kind==='single'||t.kind==='triple')&&t.value>=1&&t.value<=20);
export function dailyTargets(time:number):Target[]{
 const day=Math.floor(time/86400000);
 return [{kind:'double',value:(day%20+20)%20+1},{kind:'double',value:((day+7)%20+20)%20+1},{kind:'double',value:((day+13)%20+20)%20+1},{kind:'triple',value:20-(day%4+4)%4},{kind:'triple',value:20-((day+1)%4+4)%4},{kind:'checkout',value:[40,61,81,100,121,170][(day%6+6)%6]}];
}
export function targetsFor(d:Drill):Target[]{
 if(d.program==='daily')return dailyTargets(d.startedAt);
 if(d.program==='adaptive'){if(!Array.isArray(d.plan)||d.plan.length!==6||!d.plan.every(validTarget))throw Error('Virheellinen harjoitus.');return d.plan;}
 if(!Object.hasOwn(programs,d.program))throw Error('Virheellinen harjoitus.');return programs[d.program];
}
export function trainingSummary(records:DrillRecord[],profile:string,from=-Infinity){
 const history=records.filter(r=>r.profileId===profile&&r.endedAt>=from);
 const details=new Map<string,{target:Target;attempts:number;wins:number}>();
 let darts=0,rounds=0,wins=0;
 for(const r of history){const s=drillState(r);darts+=s.darts;rounds+=s.completed;wins+=s.successes;
  for(const round of s.rounds){if(!round.done)continue;const key=round.target.kind+':'+round.target.value;const item=details.get(key)??{target:round.target,attempts:0,wins:0};item.attempts++;if(round.success)item.wins++;details.set(key,item);}
 }
 const weak=[...details.values()].sort((a,b)=>a.wins/a.attempts-b.wins/b.attempts||b.attempts-a.attempts||a.target.value-b.target.value);
 return {count:history.length,darts,rounds,wins,weak};
}
export function adaptivePlan(records:DrillRecord[],profile:string):Target[]{
 const weak=trainingSummary(records,profile).weak.filter(r=>r.attempts>=2).map(r=>r.target);
 const unique=new Map<string,Target>();for(const t of [...weak,...programs.mixed])unique.set(t.kind+':'+t.value,t);
 return [...unique.values()].slice(0,6);
}
export function drillState(d:Drill){
 const targets=targetsFor(d);if(!targets||!Array.isArray(d.events))throw Error('Virheellinen harjoitus.');const rounds:Round[]=[];let cursor=0;
 for(const target of targets){const hits:DartHit[]=[];let done=false,success=false;while(cursor<d.events.length&&!done){const hit=d.events[cursor++];if(!validDart(hit))throw Error('Virheellinen tikka.');hits.push(hit);if(target.kind==='checkout'){const t=evaluateTurn(hits,target.value,true);done=t.status!=='open';success=t.status==='win';}else{done=hits.length===3;success=hits.some(h=>h.target===target.value&&h.mult===targetMultiplier(target));}}
  rounds.push({target,hits,done,success});if(!done)break;
 }
 if(cursor!==d.events.length)throw Error('Harjoitus on jo valmis.');const current=rounds.find(r=>!r.done);const completed=rounds.filter(r=>r.done).length;const successes=rounds.filter(r=>r.done&&r.success).length;const aimed=rounds.filter(r=>r.target.kind!=='checkout').flatMap(r=>r.hits.map(h=>h.target===r.target.value&&h.mult===targetMultiplier(r.target)));return {rounds,current,completed,successes,total:targets.length,darts:d.events.length,aimed:aimed.length,accurate:aimed.filter(Boolean).length,done:completed===targets.length};
}
export function addTrainingHit(d:Drill,h:DartHit):Drill{if(drillState(d).done)throw Error('Harjoitus on jo valmis.');const next={...d,events:[...d.events,h]};drillState(next);return next;}
export function validDrill(d:Drill){try{return typeof d.id==='string'&&typeof d.profileId==='string'&&Number.isFinite(d.startedAt)&&!!drillState(d);}catch{return false;}}
