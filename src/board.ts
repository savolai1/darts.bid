import type {DartHit} from './dart-turn.ts';
export const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const center=200;
const pos=(r:number,a:number)=>[center+r*Math.cos(a*Math.PI/180),center+r*Math.sin(a*Math.PI/180)].map(n=>n.toFixed(3)).join(' ');
function ring(outer:number,inner:number,a:number,b:number){return `M ${pos(outer,a)} A ${outer} ${outer} 0 0 1 ${pos(outer,b)} L ${pos(inner,b)} A ${inner} ${inner} 0 0 0 ${pos(inner,a)} Z`;}
export function boardHit(x:number,y:number):DartHit{
 const dx=x-center,dy=y-center,r=Math.hypot(dx,dy);if(r>170)return {target:0,mult:0};if(r<=6.35)return {target:25,mult:2};if(r<=15.9)return {target:25,mult:1};
 const angle=(Math.atan2(dy,dx)*180/Math.PI+99+360)%360;return {target:order[Math.floor(angle/18)],mult:r>=162?2:r>=99&&r<=107?3:1};
}
export function boardSvg(enabled:boolean,heat?:Record<string,number>):string{
 const peak=Math.max(1,...Object.values(heat??{}));const color=(n:number,m:number,base:string)=>{if(!heat)return base;const count=heat[n+":"+m]??0;if(!count)return "#303630";const f=.2+.8*Math.sqrt(count/peak);return "rgb("+Math.round(65+170*f)+","+Math.round(68+105*f)+","+Math.round(48-16*f)+")";};
 const attrs=(n:number,m:number)=>enabled?`data-action="dart" data-target="${n}" data-value="${m}" role="button" tabindex="0" aria-label="${n===25?(m===2?'Bull 50':'25'):`${['','Single','Double','Triple'][m]} ${n}`}"`:'';
 const sectors=order.map((n,i)=>{const a=-99+i*18,b=a+18,single=i%2?'#e1d5b9':'#202521',ringColor=i%2?'#24754d':'#b73539';return [[170,162,2,ringColor],[162,107,1,single],[107,99,3,ringColor],[99,15.9,1,single]].map(([r1,r2,m,c])=>`<path d="${ring(Number(r1),Number(r2),a,b)}" fill="${color(n,Number(m),String(c))}" stroke="#68736b" stroke-width=".65" ${attrs(n,Number(m))}/>`).join('')+`<text x="${center+185*Math.cos((a+9)*Math.PI/180)}" y="${center+185*Math.sin((a+9)*Math.PI/180)}" dominant-baseline="central" text-anchor="middle" fill="#eee" font-size="13" font-weight="700" pointer-events="none">${n}</text>`;}).join('');
 return `<svg class="dartboard-svg" viewBox="0 0 400 400" aria-label="Dartstaulu" xmlns="http://www.w3.org/2000/svg"><circle cx="200" cy="200" r="198" fill="#141c18"/>${sectors}<circle cx="200" cy="200" r="15.9" fill="${color(25,1,"#24754d")}" stroke="#68736b" ${attrs(25,1)}/><circle cx="200" cy="200" r="6.35" fill="${color(25,2,"#b73539")}" stroke="#68736b" ${attrs(25,2)}/></svg>`;
}
