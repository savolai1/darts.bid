import {validDart,type DartHit} from './dart-turn.ts';
export type SpecialMode='shanghai'|'killer'|'bob27';
export const isSpecial=(mode:string):mode is SpecialMode=>['shanghai','killer','bob27'].includes(mode);
export type SpecialPlayer={points:number;lives:number;killer:boolean;number:number};
export type SpecialThrow={player:number;hit:DartHit;target:number|null;delta:number};
export type SpecialGame={mode:SpecialMode;players:SpecialPlayer[];turn:number;dart:number;round:number;roundHits:DartHit[];eligible:number[];tie:boolean;winner:number|null;throws:SpecialThrow[]};
export function newSpecial(mode:SpecialMode,count:number):SpecialGame{
 if(!isSpecial(mode)||!Number.isInteger(count)||count<1||count>8||(mode==='killer'&&count<2)||(mode==='bob27'&&count!==1))throw Error('Virheelliset peliasetukset.');
 return {mode,players:Array.from({length:count},(_,i)=>({points:mode==='bob27'?27:0,lives:3,killer:false,number:i+1})),turn:0,dart:0,round:1,roundHits:[],eligible:Array.from({length:count},(_,i)=>i),tie:false,winner:null,throws:[]};
}
export function specialDart(previous:SpecialGame,hit:DartHit):SpecialGame{
 if(previous.winner!==null||!validDart(hit))throw Error('Virheellinen tikka.');
 const g:SpecialGame={...previous,players:previous.players.map(p=>({...p})),roundHits:[...previous.roundHits,{...hit}],eligible:[...previous.eligible],throws:[...previous.throws]};
 const p=g.players[g.turn],index=g.turn;let target:number|null=null,delta=0;
 if(g.mode==='bob27'){
  target=g.round===21?25:g.round;
  if(hit.target===target&&hit.mult===2){delta=2*target;p.points+=delta;}
  if(g.dart===2){
   if(!g.roundHits.some(h=>h.target===target&&h.mult===2)){delta=-2*target;p.points+=delta;}
   if(p.points<=0||g.round===21)g.winner=0;else g.round++;
  }
 }else if(g.mode==='shanghai'){
  target=g.tie?7:g.round;
  if(hit.target===target){delta=target*hit.mult;p.points+=delta;}
  if(!g.tie&&[1,2,3].every(m=>g.roundHits.some(h=>h.target===target&&h.mult===m)))g.winner=index;
  if(g.dart===2&&g.winner===null){
   const at=g.eligible.indexOf(index);
   if(at<g.eligible.length-1)g.turn=g.eligible[at+1];
   else{
    if(g.round===7||g.tie){
     const top=Math.max(...g.eligible.map(i=>g.players[i].points));
     g.eligible=g.eligible.filter(i=>g.players[i].points===top);
     if(g.eligible.length===1)g.winner=g.eligible[0];else g.tie=true;
    }else g.round++;
    if(g.winner===null)g.turn=g.eligible[0];
   }
  }
 }else{
  target=p.number;
  if(hit.mult===2){
   if(!p.killer&&hit.target===p.number)p.killer=true;
   else if(p.killer){
    const opponent=g.players.findIndex((q,i)=>q.number===hit.target&&i!==index&&q.lives>0);
    if(opponent>=0){g.players[opponent].lives--;delta=1;p.points++;}
   }
  }
  g.eligible=g.eligible.filter(i=>g.players[i].lives>0);
  if(g.eligible.length===1)g.winner=g.eligible[0];
  else if(g.dart===2){const next=g.eligible.find(i=>i>index);g.turn=next??g.eligible[0];if(next===undefined)g.round++;}
 }
 g.throws.push({player:index,hit:{...hit},target,delta});
 g.dart=g.winner!==null?g.dart+1:(g.dart+1)%3;if(g.dart===0)g.roundHits=[];
 return g;
}
