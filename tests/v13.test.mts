import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSession,defaults,applyEvent,undoEvent,restoreSession} from '../src/session.ts';
import {emptyArchive,beginMatch,syncMatch,profileStats,decodeStore,encodeStore} from '../src/archive.ts';
import {dailyTargets,adaptivePlan,drillState,addTrainingHit,trainingSummary,type DrillRecord} from '../src/training.ts';
import {calibrate,project,cameraHit,detectChange,type Frame} from '../src/camera.ts';
import {boardSvg} from '../src/board.ts';
import {parseCloud,snapshotArchive} from '../src/cloud-data.ts';
const d=(target:number,mult:number)=>({target,mult});
const miss=d(0,0);
const sd=(s:ReturnType<typeof newSession>,hit:ReturnType<typeof d>)=>applyEvent(s,{type:'special-dart',hit});

test('Shanghai: correct target, instant Shanghai win, replay, undo and archive',()=>{
 let s=newSession({...defaults(),mode:'shanghai',names:['A','B']});
 s=sd(s,d(2,3));assert.equal((s.current as any).game.players[0].points,0);
 s=sd(s,d(1,1));s=sd(s,d(1,2));assert.equal((s.current as any).game.turn,1);
 for(const h of [d(1,1),d(1,2),d(1,3)])s=sd(s,h);
 assert.equal(s.winner,1);assert.deepEqual(restoreSession(JSON.stringify(s)),s);
 const a=emptyArchive(),active=beginMatch(a,s.config,1);syncMatch(a,active,s,2);assert.equal(profileStats(a,active.profiles[1]!).wins,1);assert.equal(profileStats(a,active.profiles[1]!).rings['1:3'],1);
 assert.ok(parseCloud(snapshotArchive(a)));assert.deepEqual(decodeStore(encodeStore(a,active,s))?.session,s);
 assert.equal(undoEvent(s).winner,null);assert.throws(()=>sd(s,miss));
});
test('Shanghai: seven rounds, tie break only for leaders',()=>{
 let s=newSession({...defaults(),mode:'shanghai',names:['A','B','C']});
 // A and B have equal one point on round 1, C none.
 for(const h of [d(1,1),miss,miss,d(1,1),miss,miss,miss,miss,miss])s=sd(s,h);
 for(let i=0;i<6*9;i++)s=sd(s,miss);
 let g=(s.current as any).game;assert.equal(g.tie,true);assert.deepEqual(g.eligible,[0,1]);
 for(const h of [d(7,3),miss,miss,miss,miss,miss])s=sd(s,h);
 assert.equal(s.winner,0);
});
test('Killer: activation only by own double, eliminate opponent and skip eliminated',()=>{
 let s=newSession({...defaults(),mode:'killer',names:['A','B','C']});
 s=sd(s,d(2,2));assert.equal((s.current as any).game.players[1].lives,3);
 s=sd(s,d(1,2));s=sd(s,d(2,2));assert.equal((s.current as any).game.players[0].killer,true);
 for(let i=0;i<6;i++)s=sd(s,miss);
 s=sd(s,d(2,2));s=sd(s,d(2,2));s=sd(s,miss);
 assert.equal((s.current as any).game.players[1].lives,0);assert.equal((s.current as any).game.turn,2);
 for(let i=0;i<3;i++)s=sd(s,miss);
 for(let i=0;i<3;i++)s=sd(s,d(3,2));assert.equal(s.winner,0);
 assert.throws(()=>newSession({...defaults(),mode:'killer',names:['A']}));
});
test('Bob’s 27: exact doubles, penalties, early failure and full successful course',()=>{
 let s=newSession({...defaults(),mode:'bob27',names:['A']});
 for(const h of [d(1,2),d(1,2),d(1,3)])s=sd(s,h);
 assert.equal((s.current as any).game.players[0].points,31);
 for(let i=0;i<3;i++)s=sd(s,miss);assert.equal((s.current as any).game.players[0].points,27);
 for(let i=0;i<9;i++)s=sd(s,miss);assert.equal(s.winner,null);
 for(let i=0;i<3;i++)s=sd(s,miss);assert.equal(s.winner,0);assert.ok((s.current as any).game.players[0].points<=0);
 s=newSession({...defaults(),mode:'bob27',names:['A']});
 for(const n of [...Array.from({length:20},(_,i)=>i+1),25])for(let i=0;i<3;i++)s=sd(s,d(n,2));
 assert.equal(s.winner,0);assert.equal((s.current as any).game.players[0].points,27+6*(210+25));
});
test('stats: weighted first nine, checkout opportunities, ring counts, time filter',()=>{
 const a=emptyArchive();let s=newSession({...defaults(),start:301,names:['A']});
 const active=beginMatch(a,s.config,1);s=applyEvent(s,{type:'x01-darts',hits:[d(20,3),d(20,3),d(20,3)]});
 s=applyEvent(s,{type:'x01-darts',hits:[d(20,3),d(19,3),miss]}); // 4 left
 s=applyEvent(s,{type:'x01-darts',hits:[d(2,2)]});
 syncMatch(a,active,s,1000);const st=profileStats(a,active.profiles[0]!);
 assert.equal(st.firstNine,301*3/7);assert.equal(st.checkoutVisits,2);assert.equal(st.checkoutWins,1);assert.equal(st.rings['20:3'],4);assert.equal(st.recorded,7);assert.equal(st.hits,6);assert.equal(profileStats(a,active.profiles[0]!,1001).matches,0);
 assert.match(boardSvg(false,st.rings),/fill="rgb\(/);assert.doesNotMatch(boardSvg(false,st.rings),/data-action=/);
});
test('daily challenge deterministic by UTC day; adaptive plan selects demonstrated weakness',()=>{
 const t=Date.UTC(2026,11,29);
 assert.deepEqual(dailyTargets(t),dailyTargets(t+86399999));assert.notDeepEqual(dailyTargets(t),dailyTargets(t+86400000));
 let drill={id:'a',profileId:'p',program:'doubles' as const,startedAt:t,events:[] as ReturnType<typeof d>[]};
 for(const n of [...Array.from({length:20},(_,i)=>i+1),25])for(let j=0;j<3;j++)drill=addTrainingHit(drill,n===20?miss:d(n,2)) as typeof drill;
 const records:DrillRecord[]=[{...drill,endedAt:t+1},{...drill,id:'b',endedAt:t+2}];
 const stats=trainingSummary(records,'p');assert.equal(stats.count,2);assert.equal(stats.wins,40);assert.deepEqual(adaptivePlan(records,'p')[0],{kind:'double',value:20});
 const adaptive={...drill,program:'adaptive' as const,events:[],plan:adaptivePlan(records,'p')};assert.deepEqual(drillState(adaptive).current?.target,{kind:'double',value:20});
 assert.throws(()=>drillState({...adaptive,plan:[]}));
});
test('camera: perspective calibration, score mapping, invalid points',()=>{
 const transform=calibrate([{x:100,y:20},{x:185,y:100},{x:100,y:180},{x:15,y:100}]);
 const c=project(transform,{x:100,y:100});assert.ok(Math.abs(c.x-200)<1e-6&&Math.abs(c.y-200)<1e-6);
 assert.deepEqual(cameraHit(transform,{x:100,y:100}),d(25,2));
 assert.deepEqual(cameraHit(transform,{x:100,y:52}),d(20,3));
 assert.deepEqual(cameraHit(transform,{x:100,y:16}),miss);
 const t=calibrate([{x:101,y:25},{x:210,y:95},{x:150,y:192},{x:15,y:104}]);assert.ok(Math.abs(project(t,{x:210,y:95}).x-370)<1e-5);
 assert.throws(()=>calibrate([{x:0,y:0},{x:0,y:0},{x:0,y:0},{x:0,y:0}]));
});
test('camera: detects small new object, ignores identical/brightness drift, rejects broad motion',()=>{
 const w=220,h=220;const frame=():Frame=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4).fill(100)});
 const before=frame(),t=calibrate([{x:110,y:10},{x:210,y:110},{x:110,y:210},{x:10,y:110}]);
 assert.equal(detectChange(before,frame(),t).kind,'none');
 const after=frame();for(let y=45;y<67;y++)for(let x=109;x<112;x++)for(let j=0;j<3;j++)after.data[(y*w+x)*4+j]=220;
 const result=detectChange(before,after,t);assert.equal(result.kind,'candidate');if(result.kind==='candidate'){assert.equal(result.points.length,2);assert.ok(result.points.every(p=>Math.abs(p.x-110)<=1));}
 const uniform=frame();for(let i=0;i<uniform.data.length;i+=4)for(let k=0;k<3;k++)uniform.data[i+k]=120;assert.equal(detectChange(before,uniform,t).kind,'none');
 const motion=frame();for(let y=50;y<160;y++)for(let x=50;x<160;x++)for(let j=0;j<3;j++)motion.data[(y*w+x)*4+j]=250;assert.equal(detectChange(before,motion,t).kind,'motion');
});

test('camera dialog: calibration, new object suggestion, explicit acceptance and stream shutdown',async()=>{
 const {openCamera,closeCamera}=await import('../src/camera.ts');
 const width=220,height=220;let frame=new Uint8ClampedArray(width*height*4).fill(100);
 const clickHandlers=new Map<string,(e:any)=>void>();const canvasHandlers=new Map<string,(e:any)=>void>();
 const status={textContent:''},buttons=new Map<string,{disabled:boolean}>();
 let stopped=0,removed=0,tick:()=>void=()=>{};
 const track={stop(){stopped++;},addEventListener(){}};
 const video={videoWidth:width,videoHeight:height,srcObject:null,play:async()=>{}};
 const ctx={drawImage(){},getImageData(){return {width,height,data:new Uint8ClampedArray(frame)};},putImageData(){},beginPath(){},arc(){},stroke(){},moveTo(){},lineTo(){}};
 const canvas={width,height,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width,height}),addEventListener:(event:string,handler:any)=>canvasHandlers.set(event,handler)};
 const dialog={innerHTML:'',className:'',showModal(){},remove(){removed++;},addEventListener:(event:string,handler:any)=>clickHandlers.set(event,handler),querySelector:(selector:string)=>{
  if(selector==='video')return video;if(selector==='canvas')return canvas;if(selector==='.camera-status')return status;
  if(!buttons.has(selector))buttons.set(selector,{disabled:false});return buttons.get(selector);
 }};
 const old=Object.getOwnPropertyDescriptor(globalThis,'navigator');const descriptors=new Map(['document','window','alert'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[track],getVideoTracks:()=>[track]})}}});
 Object.assign(globalThis,{document:{createElement:()=>dialog,body:{append(){}}},window:{setInterval(fn:()=>void){tick=fn;return 1;},clearInterval(){tick=()=>{};}},alert:(message:string)=>{throw Error(message);}});
 const click=(action:string)=>clickHandlers.get('click')!({target:{closest:()=>({dataset:{camera:action}})}});
 const point=(x:number,y:number)=>canvasHandlers.get('click')!({clientX:x,clientY:y});
 const hits:ReturnType<typeof d>[]=[];
 try{
  await openCamera('fi',hit=>{hits.push(hit);return false;});
  for(const [x,y] of [[110,10],[210,110],[110,210],[10,110]])point(x,y);
  assert.match(status.textContent,/Kalibrointi valmis/);click('baseline');
  for(let y=45;y<67;y++)for(let x=109;x<112;x++)for(let ch=0;ch<3;ch++)frame[(y*width+x)*4+ch]=220;
  tick();tick();tick();assert.match(status.textContent,/Ehdotettu osuma/);assert.equal(hits.length,0);
  click('retry');assert.equal(hits.length,0);tick();tick();tick();
  point(110,50);assert.match(status.textContent,/T20/);assert.equal(hits.length,0);click('accept');
  assert.deepEqual(hits,[d(20,3)]);assert.equal(stopped,1);assert.equal(removed,1);
 }finally{closeCamera();if(old)Object.defineProperty(globalThis,'navigator',old);else Reflect.deleteProperty(globalThis,'navigator');for(const [k,v] of descriptors){if(v)Object.defineProperty(globalThis,k,v);else Reflect.deleteProperty(globalThis,k);}}
});
