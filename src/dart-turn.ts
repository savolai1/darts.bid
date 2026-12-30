export type DartHit={target:number;mult:number};
export type DartTurn={points:number;remaining:number|null;status:'open'|'score'|'win'|'bust'};
export function validDart(d:DartHit):boolean{
 return !!d&&Number.isInteger(d.target)&&Number.isInteger(d.mult)&&((d.target===0&&d.mult===0)||(d.target>=1&&d.target<=20&&d.mult>=1&&d.mult<=3)||(d.target===25&&(d.mult===1||d.mult===2)));
}
export function dartLabel(d:DartHit):string{return d.target===0?'0':d.target===25?(d.mult===2?'Bull':'25'):`${d.mult===3?'T':d.mult===2?'D':''}${d.target}`;}
export function evaluateTurn(hits:DartHit[],remaining:number|null=null,doubleOut=false):DartTurn{
 if(!Array.isArray(hits)||hits.length>3||hits.some(d=>!validDart(d)))throw Error('Virheellinen tikka.');
 if(remaining!==null&&(!Number.isInteger(remaining)||remaining<=0))throw Error('Virheelliset jäljellä olevat pisteet.');
 let points=0;let left=remaining;let status:DartTurn['status']='open';
 for(const d of hits){
  if(status!=='open')throw Error('Vuoro on jo päättynyt.');
  const value=d.target*d.mult;points+=value;
  if(left!==null){left-=value;if(left<0||(doubleOut&&(left===1||(left===0&&d.mult!==2)))){status='bust';left=remaining;}else if(left===0)status='win';}
 }
 if(status==='open'&&hits.length===3)status='score';
 return {points,remaining:left,status};
}
