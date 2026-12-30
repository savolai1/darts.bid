export type Dart = { label:string; value:number; double:boolean };
const singles: Dart[] = Array.from({length:20},(_,i)=>({label:`${20-i}`,value:20-i,double:false}));
const triples: Dart[] = Array.from({length:20},(_,i)=>({label:`T${20-i}`,value:3*(20-i),double:false}));
const doubles: Dart[] = [20,16,18,12,10,8,4,2,1,6,14,15,17,19,13,11,9,7,5,3].map(n=>({label:`D${n}`,value:n*2,double:true}));
const bull:Dart={label:'Bull',value:50,double:true};
const outer:Dart={label:'25',value:25,double:false};
const darts=[...triples,...singles,...doubles,outer,bull];
const miss:Dart={label:'0',value:0,double:false};
export function checkoutRoutes(points:number,doubleOut:boolean,limit=3,maxDarts=3):Dart[][] {
 if(!Number.isInteger(points)||points<1||points>(doubleOut?170:180))return [];
 const endings=doubleOut?[...doubles,bull]:[...darts].sort((a,b)=>b.value-a.value);
 const routes:Dart[][]=[];
 for(let n=1;n<=Math.min(3,maxDarts);n++){
  const candidates:Dart[][]=[];
  for(const end of endings){
   if(n===1){if(end.value===points)candidates.push([end]);continue;}
   for(const a of darts){
    if(n===2){if(a.value+end.value===points)candidates.push([a,end]);continue;}
    for(const b of darts)if(a.value+b.value+end.value===points)candidates.push([a,b,end]);
   }
  }
  // Prefer fewer darts, familiar finishing doubles, and higher first scores.
  candidates.sort((a,b)=>endings.indexOf(a.at(-1)!)-endings.indexOf(b.at(-1)!)||b[0].value-a[0].value);
  for(const route of candidates){routes.push(route);if(routes.length>=limit)return routes;}
 }
 return routes;
}
export function finishCounts(points:number,doubleOut:boolean):number[]{
 const result:number[]=[];
 const all=[miss,...darts];const ends=doubleOut?[...doubles,bull]:darts;
 for(let count=1;count<=3;count++){
  if(ends.some(end=>count===1?end.value===points:count===2?all.some(a=>a.value+end.value===points):all.some(a=>all.some(b=>a.value+b.value+end.value===points))))result.push(count);
 }
 return result;
}
