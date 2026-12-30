import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const map=JSON.parse(await readFile(new URL('../public/audio/caller-en.json',import.meta.url),'utf8'));
test('arena audio has every score and a longer dedicated 180',()=>{
 assert.equal(Object.keys(map).length,182);
 let end=0;
 for(let i=0;i<=181;i++){
  const [offset,duration]=map[i];assert.ok(Math.abs(offset-end)<.00001);
  assert.ok(duration>.2);end=offset+duration;
 }
 assert.ok(map[180][1]>3);
 assert.ok(end<340);
});
test('arena sprite overrides local TTS, plays 180 and no score, and stops',async()=>{
 const starts:number[][]=[];let stops=0;const fetched:string[]=[];
 const stub={resume:async()=>{},decodeAudioData:async()=>({duration:336}),destination:{},createBufferSource:()=>({connect(){},disconnect(){},start(...a:number[]){starts.push(a);},stop(){stops++;}})};
 const restoreFetch=globalThis.fetch;
 (globalThis as any).AudioContext=function(){return stub;};
 globalThis.fetch=async (url:any)=>{fetched.push(String(url));return String(url).endsWith('.json')?Response.json(map):new Response(new Uint8Array([0]));};
 (globalThis as any).speechSynthesis={cancel(){},getVoices(){throw Error('Unexpected local voice');}};
 try{
  const v=await import('../src/voice.ts?arena');
  v.prepareVoice();await v.announceScore(180,false,'fi');assert.deepEqual(starts[0],[0,...map[180]]);
  assert.ok(v.voiceWaitMs()>3000);
  await v.announceScore(42,true,'ar');assert.deepEqual(starts[1],[0,...map[181]]);
  assert.equal(stops,1);v.stopVoice();assert.equal(v.voiceWaitMs(),0);assert.equal(stops,2);
  assert.deepEqual(fetched,['./audio/caller-en.mp3','./audio/caller-en.json']);
 }finally{globalThis.fetch=restoreFetch;delete (globalThis as any).AudioContext;delete (globalThis as any).speechSynthesis;}
});
test('old offline sprite is fallback and a cancelled pending score is not played',async()=>{
 let played=0;let release!:()=>void;
 const wait=new Promise<void>(r=>release=r);
 const old=JSON.parse(await readFile(new URL('../public/audio/scores-en.json',import.meta.url),'utf8'));
 const restoreFetch=globalThis.fetch;
 (globalThis as any).AudioContext=function(){return {resume:async()=>{},decodeAudioData:async()=>({duration:400}),destination:{},createBufferSource:()=>({connect(){},start(){played++;},stop(){}})};};
 globalThis.fetch=async (url:any)=>{await wait;if(String(url).includes('caller-en'))return new Response(null,{status:404});return String(url).endsWith('.json')?Response.json(old):new Response(new Uint8Array([0]));};
 try{
  const v=await import('../src/voice.ts?fallback');
  const pending=v.announceScore(60,false,'en');v.stopVoice();release();await pending;assert.equal(played,0);
  await v.announceScore(60,false,'en');assert.equal(played,1);
 }finally{globalThis.fetch=restoreFetch;delete (globalThis as any).AudioContext;}
});
