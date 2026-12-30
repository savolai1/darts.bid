import {boardHit} from './board.ts';
import {dartLabel,type DartHit} from './dart-turn.ts';
import {localizeMarkup,type Language,translate} from './i18n.ts';
export type Point={x:number;y:number};
export type Frame={width:number;height:number;data:Uint8ClampedArray};
export type Transform=number[];
const known:Point[]=[{x:200,y:30},{x:370,y:200},{x:200,y:370},{x:30,y:200}];
export function calibrate(points:Point[]):Transform{
 if(points.length!==4||points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('Kalibrointi epäonnistui.');
 const cross=(a:Point,b:Point,c:Point)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
 if(points.some((p,i)=>cross(p,points[(i+1)%4],points[(i+2)%4])<400))throw Error('Kalibrointi epäonnistui.');
 const rows:number[][]=[];
 for(let i=0;i<4;i++){const {x,y}=points[i],{x:u,y:v}=known[i];rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);}
 for(let i=0;i<8;i++){
  let pivot=i;for(let j=i+1;j<8;j++)if(Math.abs(rows[j][i])>Math.abs(rows[pivot][i]))pivot=j;
  if(Math.abs(rows[pivot][i])<1e-8)throw Error('Kalibrointi epäonnistui.');
  [rows[i],rows[pivot]]=[rows[pivot],rows[i]];const q=rows[i][i];rows[i]=rows[i].map(v=>v/q);
  for(let j=0;j<8;j++){if(j===i)continue;const m=rows[j][i];rows[j]=rows[j].map((v,k)=>v-m*rows[i][k]);}
 }
 return rows.map(r=>r[8]);
}
export function project(t:Transform,p:Point):Point{const d=t[6]*p.x+t[7]*p.y+1;return {x:(t[0]*p.x+t[1]*p.y+t[2])/d,y:(t[3]*p.x+t[4]*p.y+t[5])/d};}
export function cameraHit(t:Transform,p:Point):DartHit{const b=project(t,p);if(!Number.isFinite(b.x)||!Number.isFinite(b.y))throw Error('Kalibrointi epäonnistui.');return boardHit(b.x,b.y);}
export type Detection={kind:'none'|'motion'}|{kind:'candidate';points:Point[];pixels:number};
export function detectChange(before:Frame,after:Frame,t:Transform):Detection{
 const {width:w,height:h}=after;if(w!==before.width||h!==before.height||w*h*4!==after.data.length||before.data.length!==after.data.length)return {kind:'motion'};
 const a=before.data,b=after.data,n=w*h,mask=new Uint8Array(n);let changes=0,area=0;
 // Global brightness drift is removed. Reject large changes/hand movement.
 let drift=0;for(let i=0;i<n;i+=16){const k=i*4;drift+=(b[k]+b[k+1]+b[k+2]-a[k]-a[k+1]-a[k+2])/3;}
 drift/=Math.ceil(n/16);if(Math.abs(drift)>32)return {kind:'motion'};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,k=i*4;const p=project(t,{x,y});if(Math.hypot(p.x-200,p.y-200)>185)continue;area++;
  const d=(Math.abs(b[k]-a[k]-drift)+Math.abs(b[k+1]-a[k+1]-drift)+Math.abs(b[k+2]-a[k+2]-drift))/3;
  if(d>34){mask[i]=1;changes++;}
 }
 if(changes<Math.max(14,area*.00012))return {kind:'none'};
 if(changes>area*.045)return {kind:'motion'};
 const components:number[][]=[];
 for(let i=0;i<n;i++)if(mask[i]){
  const queue=[i];mask[i]=0;for(let pos=0;pos<queue.length;pos++){
   const j=queue[pos],x=j%w,y=Math.floor(j/w);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;const k=yy*w+xx;if(mask[k]){mask[k]=0;queue.push(k);}
   }
  }
  if(queue.length>=Math.max(12,area*.00009))components.push(queue);
 }
 components.sort((a,b)=>b.length-a.length);const c=components[0];if(!c)return {kind:'none'};
 if(components[1]?.length>c.length*.65)return {kind:'motion'};
 const center=c.reduce((p,i)=>({x:p.x+(i%w)/c.length,y:p.y+Math.floor(i/w)/c.length}),{x:0,y:0});
 let xx=0,xy=0,yy=0;for(const i of c){const dx=i%w-center.x,dy=Math.floor(i/w)-center.y;xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;}
 const angle=.5*Math.atan2(2*xy,xx-yy),ux=Math.cos(angle),uy=Math.sin(angle);
 const sorted=c.map(i=>({x:i%w,y:Math.floor(i/w)})).sort((a,b)=>(a.x-b.x)*ux+(a.y-b.y)*uy);
 const ends=[sorted[Math.floor(sorted.length*.03)],sorted[Math.floor(sorted.length*.97)]];
 // A compact change suggests its centroid; otherwise show both possible ends.
 const points=Math.hypot(ends[0].x-ends[1].x,ends[0].y-ends[1].y)<8?[center]:ends;
 return {kind:'candidate',points,pixels:c.length};
}
let dismiss:(()=>void)|null=null;
let lastCalibration:{width:number;height:number;points:Point[]}|null=null;
export const closeCamera=()=>dismiss?.();
export async function openCamera(lang:Language,onHit:(hit:DartHit)=>boolean){
 closeCamera();
 if(!navigator.mediaDevices?.getUserMedia||typeof document.createElement!=='function'){alert(translate('Kamera ei ole käytettävissä.',lang));return;}
 const dialog=document.createElement('dialog');dialog.className='camera-dialog';
 dialog.innerHTML=localizeMarkup('<div class="camera-head"><h2>Kamerapisteytys (beta)</h2><button class="secondary" data-camera="close">Sulje</button></div><p class="muted">Kiinnitä kamera tukevasti suojattuun paikkaan heittolinjan ulkopuolelle niin, että koko taulu näkyy. Kuvaa ei tallenneta eikä lähetetä verkkoon.</p><video muted playsinline hidden></video><canvas class="camera-canvas" tabindex="0" aria-label="Kamerakuva"></canvas><p class="camera-status" role="status">Kamera käynnistyy…</p><div class="camera-buttons"><button class="secondary" data-camera="calibrate">Kalibroi</button><button class="secondary" data-camera="baseline" disabled>Aseta vertailukuva</button><button class="secondary" data-camera="other" disabled>Vaihda kärkiehdotus</button><button class="secondary" data-camera="retry" disabled>Hylkää ehdotus</button><button class="primary" data-camera="accept" disabled>Hyväksy tikka</button><button class="secondary" data-camera="miss" disabled>Ohi · 0</button></div><p class="muted">Tunnistus ehdottaa osumaa. Tarkista tikan todellinen kärki ja korjaa koskettamalla kuvaa. Poista tikat vasta vuoron jälkeen.</p>',lang);
 document.body.append(dialog);const video=dialog.querySelector('video')!,canvas=dialog.querySelector('canvas')!,status=dialog.querySelector<HTMLElement>('.camera-status')!;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});const button=(name:string)=>dialog.querySelector<HTMLButtonElement>('[data-camera="'+name+'"]')!;
 let stream:MediaStream|null=null,interval:number|undefined,closed=false,points:Point[]=[],transform:Transform|null=null,baseline:ImageData|null=null,snapshot:ImageData|null=null,candidates:Point[]=[],selected:Point|null=null,previous:Point|null=null,steady=0,ready=false;
 const say=(s:string)=>{status.textContent=translate(s,lang);};
 function cleanup(){if(closed)return;closed=true;if(interval!==undefined)window.clearInterval(interval);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;dialog.remove();if(dismiss===cleanup)dismiss=null;}
 dismiss=cleanup;dialog.addEventListener('cancel',e=>{e.preventDefault();cleanup();});dialog.addEventListener('close',cleanup);
 if(!ctx){cleanup();alert(translate('Kamera ei ole käytettävissä.',lang));return;}
 const capture=()=>{ctx.drawImage(video,0,0,canvas.width,canvas.height);return ctx.getImageData(0,0,canvas.width,canvas.height);};
 const marker=(p:Point,active=true)=>{ctx.beginPath();ctx.arc(p.x,p.y,active?9:6,0,Math.PI*2);ctx.strokeStyle=active?'#ffcd32':'#fff';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.moveTo(p.x-12,p.y);ctx.lineTo(p.x+12,p.y);ctx.moveTo(p.x,p.y-12);ctx.lineTo(p.x,p.y+12);ctx.stroke();};
 function refreshButtons(){button('baseline').disabled=!ready||!transform;button('accept').disabled=!transform||!selected||!snapshot;button('other').disabled=candidates.length<2;button('retry').disabled=!snapshot;button('miss').disabled=!ready||!baseline;}
 function resetCandidate(){snapshot=null;candidates=[];selected=null;previous=null;steady=0;refreshButtons();}
 function showSuggestion(){if(!transform||!selected)return;try{const h=cameraHit(transform,selected);say('Ehdotettu osuma: '+dartLabel(h)+' · '+h.target*h.mult+' p');}catch{selected=null;say('Kalibrointi epäonnistui.');}refreshButtons();}
 const calibrationLabels=['Kosketa tuplarenkaan ulkoreunaa ylhäällä (20).','Kosketa tuplarenkaan ulkoreunaa oikealla (6).','Kosketa tuplarenkaan ulkoreunaa alhaalla (3).','Kosketa tuplarenkaan ulkoreunaa vasemmalla (11).'];
 function beginCalibration(){lastCalibration=null;points=[];transform=null;baseline=null;resetCandidate();say(calibrationLabels[0]);}
 function tick(){
  if(!ready||closed)return;
  try{
   if(snapshot){ctx!.putImageData(snapshot,0,0);for(const p of candidates)marker(p,false);if(selected)marker(selected,true);return;}
   const current=capture();for(const p of points)marker(p,false);
   if(!transform||!baseline)return;
   const result=detectChange(baseline,current,transform);
   if(result.kind==='candidate'){
    const c=result.points[0];
    steady=previous&&Math.hypot(previous.x-c.x,previous.y-c.y)<8?steady+1:1;previous=c;
    if(steady>=3){snapshot=current;candidates=result.points;selected=candidates[0];showSuggestion();}
   }else{steady=0;previous=null;if(result.kind==='motion')say('Liikettä kuvassa – odota, että kamera ja taulu ovat paikallaan.');else say('Odotetaan seuraavaa tikkaa.');}
  }catch{say('Kamerakuvaa ei voitu käsitellä.');}
 }
 canvas.addEventListener('click',e=>{
  if(!ready)return;const rect=canvas.getBoundingClientRect();const p={x:(e.clientX-rect.left)*canvas.width/rect.width,y:(e.clientY-rect.top)*canvas.height/rect.height};
  if(!transform){points.push(p);if(points.length===4){try{transform=calibrate(points);lastCalibration={width:canvas.width,height:canvas.height,points:points.map(p=>({...p}))};say('Kalibrointi valmis. Aseta vertailukuva ennen heittoa.');}catch{points=[];say('Kalibrointi epäonnistui. Aloita kalibrointi uudelleen.');}refreshButtons();}else say(calibrationLabels[points.length]);}
  else if(baseline){snapshot??=capture();selected=p;showSuggestion();}
 });
 function commit(hit:DartHit){if(!baseline||closed)return;if(snapshot)baseline=snapshot;const more=onHit(hit);if(!more){cleanup();return;}resetCandidate();say('Odotetaan seuraavaa tikkaa.');}
 dialog.addEventListener('click',e=>{const action=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-camera]')?.dataset.camera;
  if(action==='close')cleanup();else if(action==='calibrate'&&ready)beginCalibration();else if(action==='baseline'&&transform&&ready){baseline=capture();resetCandidate();say('Odotetaan seuraavaa tikkaa.');}
  else if(action==='other'&&candidates.length>1){selected=selected===candidates[0]?candidates[1]:candidates[0];showSuggestion();}
  else if(action==='retry'){resetCandidate();say('Odotetaan seuraavaa tikkaa.');}
  else if(action==='accept'&&selected&&transform&&snapshot)commit(cameraHit(transform,selected));
  else if(action==='miss'&&baseline){if(snapshot){say('Hylkää ehdotus tai valitse oikea kärki.');return;}commit({target:0,mult:0});}
 });
 try{
  dialog.showModal();
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  if(closed){stream.getTracks().forEach(t=>t.stop());return;}
  video.srcObject=stream;await video.play();if(closed)return;
  canvas.width=Math.min(640,video.videoWidth);canvas.height=Math.round(video.videoHeight*canvas.width/video.videoWidth);if(canvas.width<1||canvas.height<1)throw Error();
  ready=true;if(lastCalibration&&lastCalibration.width===canvas.width&&lastCalibration.height===canvas.height){points=lastCalibration.points.map(p=>({...p}));transform=calibrate(points);refreshButtons();say('Tarkista kalibrointimerkit. Jos kamera siirtyi, kalibroi uudelleen. Aseta vertailukuva.');}else beginCalibration();interval=window.setInterval(tick,250);tick();
  stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(!closed){cleanup();alert(translate('Kamera ei ole käytettävissä.',lang));}}));
 }catch{if(!closed){cleanup();alert(translate('Kamera ei ole käytettävissä. Tarkista kameran käyttöoikeus.',lang));}}
}
