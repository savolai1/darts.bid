import {assetPath} from './routing.ts';
import {translate,type Language} from './i18n.ts';
type Timings=Record<string,[number,number]>;
let context:AudioContext|null=null;
let sprite:AudioBuffer|null=null;
let timings:Timings|null=null;
let loading:Promise<void>|null=null;
let source:AudioBufferSourceNode|null=null;
let sequence=0;
let busyUntil=0;

async function loadSprite(name:string){
 const [data,meta]=await Promise.all([
  fetch(assetPath('audio/'+name+'.mp3')).then(r=>{if(!r.ok)throw Error('Missing audio');return r.arrayBuffer();}),
  fetch(assetPath('audio/'+name+'.json')).then(r=>{if(!r.ok)throw Error('Missing timings');return r.json();})
 ]);
 const buffer=await context!.decodeAudioData(data);
 for(let i=0;i<=181;i++){
  const clip=meta?.[String(i)];
  if(!Array.isArray(clip)||clip.length!==2||!clip.every(Number.isFinite)||clip[0]<0||clip[1]<=0||clip[0]+clip[1]>buffer.duration+.02)throw Error('Invalid timings');
 }
 sprite=buffer;timings=meta;
}

export function prepareVoice(){
 try{
  if(!context&&typeof AudioContext!=='undefined')context=new AudioContext();
  if(context){
   void context.resume().catch(()=>{});
   if(!loading&&!sprite){
    loading=loadSprite('caller-en').catch(()=>loadSprite('scores-en')).catch(()=>{}).finally(()=>{loading=null;});
   }
  }
 }catch{}
}
export function stopVoice(){
 sequence++;busyUntil=0;
 try{source?.stop();}catch{}source=null;
 try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();}catch{}
}
// Keep automated opponents from cutting off a live score announcement.
export function voiceWaitMs(){return Math.max(0,busyUntil-Date.now());}

export async function announceScore(score:number,bust:boolean,lang:Language){
 stopVoice();const token=sequence;
 const n=bust?181:Math.max(0,Math.min(180,Math.round(score)));
 try{
  prepareVoice();
  if(loading){busyUntil=Date.now()+5000;await loading;}
  if(token!==sequence)return;
  if(context&&sprite&&timings?.[String(n)]){
   const [offset,duration]=timings[String(n)];
   const playing=context.createBufferSource();
   playing.buffer=sprite;playing.connect(context.destination);
   source=playing;
   playing.onended=()=>{if(source===playing){source=null;busyUntil=0;}try{playing.disconnect();}catch{}};
   playing.start(0,offset,duration);
   busyUntil=Date.now()+Math.ceil(duration*1000);
   return;
  }
 }catch{}
 if(token!==sequence)return;
 busyUntil=0;
 // Last-resort local TTS if neither bundled sound bank can be played.
 try{
  if(typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){
   const voice=speechSynthesis.getVoices().find(v=>v.localService&&(v.lang.toLowerCase().split(/[-_]/)[0]===lang||(lang==='nb'&&v.lang.toLowerCase().split(/[-_]/)[0]==='no')));
   if(voice){
    const speech=new SpeechSynthesisUtterance(bust?translate('Yliheitto',lang):String(score));
    speech.voice=voice;speech.lang=voice.lang;
    speech.onend=speech.onerror=()=>{if(token===sequence)busyUntil=0;};
    busyUntil=Date.now()+2500;
    speechSynthesis.speak(speech);
   }
  }
 }catch{busyUntil=0;}
}
