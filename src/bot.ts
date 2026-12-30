import {checkoutRoutes} from './checkout.ts';
import {evaluateTurn,type DartHit} from './dart-turn.ts';
import {order} from './board.ts';
const decode=(label:string):DartHit=>label==='Bull'?{target:25,mult:2}:label==='25'?{target:25,mult:1}:{target:Number(label.replace(/^[TD]/,'')),mult:label.startsWith('T')?3:label.startsWith('D')?2:1};
export function botVisit(remaining:number,doubleOut:boolean,level:number,rng=Math.random):DartHit[]{
 if(!Number.isInteger(level)||level<1||level>10)throw Error('Virheellinen taso');const hits:DartHit[]=[];
 for(let i=0;i<3;i++){
  const t=evaluateTurn(hits,remaining,doubleOut);if(t.status!=='open')break;const left=t.remaining!;
  const route=checkoutRoutes(left,doubleOut,1,3-i)[0];let aim=route?decode(route[0].label):{target:20,mult:3};
  // When a finish is not available, avoid leaving one if the intended scoring dart would do so.
  if(doubleOut&&left-aim.target*aim.mult===1)aim={target:19,mult:3};
  const r=rng(),accuracy=.03+.048*level;let hit:DartHit;
  if(r<accuracy)hit=aim;
  else if(r<accuracy+(1-accuracy)*.56)hit=aim.target===25?{target:25,mult:1}:{target:aim.target,mult:1};
  else if(r<.95&&aim.target!==25){const j=order.indexOf(aim.target);hit={target:order[(j+(rng()<.5?1:19))%20],mult:1};}
  else hit={target:0,mult:0};
  hits.push(hit);
 }
 return hits;
}
