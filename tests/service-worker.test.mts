import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile,readdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { languages } from '../src/i18n.ts';
const version=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
const dist = new URL('../dist/',import.meta.url);
test('canonical launch URL survives Cloudflare-style redirect and offline navigation',async()=>{
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url!, 'http://localhost').pathname;
  if(path.endsWith('/index.html')){res.writeHead(307,{Location:path.slice(0,-10)});res.end();return;}
  const file=path.endsWith('/')?path.slice(1)+'index.html':path.slice(1);
  try {const bytes=await readFile(new URL(file,dist));
   const type=file.endsWith('.xml')?'application/xml':file.endsWith('.txt')?'text/plain':file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.png')?'image/png':'application/manifest+json';
   res.writeHead(200,{'Content-Type':type});res.end(bytes);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 try {
  const base='http://127.0.0.1:'+ (server.address() as {port:number}).port+'/';
  const old=await fetch(base+'index.html');assert.equal(old.redirected,true);
  const data=new Map<string,Response>(); const handlers=new Map<string,Function>();let offline=false;
  const cache={put:async(k:string,r:Response)=>{data.set(k,r.clone());},match:async(k:string|Request)=>data.get(typeof k==='string'?k:k.url)?.clone()};
  const caches={open:async()=>cache,keys:async()=>[],delete:async()=>true};
  const self={registration:{scope:base},clients:{claim:async()=>{}},addEventListener:(type:string,handler:Function)=>handlers.set(type,handler)};
  runInNewContext(await readFile(new URL('sw.js',dist),'utf8'),{self,caches,URL,fetch:(...args:Parameters<typeof fetch>)=>{if(offline)throw new Error('offline');return fetch(...args);}});
  async function dispatch(type:string,extras:object={}) {let promise:Promise<unknown>|undefined;handlers.get(type)!({...extras,waitUntil:(p:Promise<unknown>)=>promise=p,respondWith:(p:Promise<unknown>)=>promise=p});return await promise;}
  await dispatch('install');await dispatch('activate');assert.equal(data.size,47);assert.ok(data.has(base+'audio/caller-en.mp3'));assert.ok(data.has(base+'audio/caller-en.json'));assert.ok(data.has(base));assert.ok(!data.has(base+'index.html'));assert.ok(!data.has(base+'robots.txt'));assert.ok(!data.has(base+'sitemap.xml'));assert.ok(!data.has(base+'404.html'));assert.ok(!data.has(base+'llms.txt'));assert.ok(!data.has(base+'fi/501/'));assert.equal(await dispatch('fetch',{request:{method:'GET',mode:'navigate',url:base+'fi/501/'}}),undefined);
  const keys=(await readdir(dist)).filter(f=>/^[0-9a-f]{32}\.txt$/.test(f));
  assert.equal(keys.length,1);const key=keys[0];
  assert.ok(!data.has(base+key));
  for(const mode of ['navigate','cors'])assert.equal(await dispatch('fetch',{request:{method:'GET',mode,url:base+key}}),undefined);
  const keyResponse=await fetch(base+key);assert.equal(keyResponse.status,200);assert.equal(await keyResponse.text(),key.slice(0,-4));

  for(const {code} of languages){assert.ok(data.has(base+code+'/'),code);const r=await fetch(base+code+'/index.html');assert.equal(r.redirected,true);assert.ok(data.has(base+code+'/about/'));}
  for(const name of ['robots.txt','sitemap.xml','llms.txt']){
   for(const mode of ['navigate','cors']){
    const result=await dispatch('fetch',{request:{method:'GET',mode,url:base+name}});
    assert.equal(result,undefined,'metadata must bypass service worker: '+name);
   }
   const response=await fetch(base+name);assert.equal(response.status,200);
   assert.match(response.headers.get('content-type')!,name.endsWith('.txt')?/text\/plain/:/application\/xml/);
   assert.match(await response.text(),/https:\/\/darts\.bid\//);
  }offline=true;
  const response=await dispatch('fetch',{request:{method:'GET',mode:'navigate',url:base,redirect:'manual'}}) as Response;
  assert.equal(response.redirected,false);assert.match(await response.text(),/Darts/);
  for(const {code} of languages){const r=await dispatch('fetch',{request:{method:'GET',mode:'navigate',url:base+code+'/?test=1'}}) as Response;assert.equal(r.ok,true);assert.match(await r.text(),new RegExp('<html lang="'+code+'"'));const about=await dispatch('fetch',{request:{method:'GET',mode:'navigate',url:base+code+'/about/'}}) as Response;assert.equal(about.ok,true);assert.match(await about.text(),new RegExp('https://darts.bid/'+code+'/about/'));}
  assert.equal(await dispatch('fetch',{request:{method:'GET',mode:'navigate',url:base+'unknown/'}}),undefined);
  for(const key of data.keys())if(key!==base){const asset=await dispatch('fetch',{request:{method:'GET',mode:'cors',url:key}}) as Response;assert.equal(asset.ok,true);}
  let status: any;const ports=[{postMessage:(v:unknown)=>status=v}];await dispatch('message',{data:{type:'OFFLINE_STATUS'},ports});assert.equal(status.ready,true);assert.equal(status.version,version);
  data.delete(base+'ar/about/');await dispatch('message',{data:{type:'OFFLINE_STATUS'},ports});assert.equal(status.ready,false);
 } finally {server.closeAllConnections();server.close();}
});
