import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker,{DartsAccount} from '../worker/index.ts';
import {emptyArchive,createProfile,beginMatch,syncMatch} from '../src/archive.ts';
import {newSession,applyEvent,defaults} from '../src/session.ts';
import {snapshotArchive,emptySnapshot,parseCloud,syncDecision,fingerprint,scopedKey,CLOUD_MAX} from '../src/cloud-data.ts';
const origin='https://darts.bid';
function harness(){
 const actors=new Map<string,DartsAccount>(),store=new Map<string,any>();
 const env:any={ALLOWED_ORIGIN:origin,ROOMS:{},ACCOUNTS:{idFromName:(id:string)=>id,get:(id:string)=>({fetch:(req:Request)=>{
  if(!actors.has(id)){
   let queue=Promise.resolve();const ctx:any={storage:{get:async()=>structuredClone(store.get(id)),put:async(_k:string,v:any)=>{store.set(id,structuredClone(v));},deleteAll:async()=>{store.delete(id);}},blockConcurrencyWhile:(f:()=>Promise<any>)=>{const p=queue.then(f);queue=p.then(()=>{},()=>{});return p;}};
   actors.set(id,new DartsAccount(ctx));
  }return actors.get(id)!.fetch(req);
 }})}};
 async function req(action:string,data:unknown={},cookie='',requestOrigin=origin,method='POST'){
  const r=await worker.fetch(new Request('https://api.darts.bid/v1/account/'+action,{method,headers:{Origin:requestOrigin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:method==='POST'?JSON.stringify(data):undefined}),env);
  return {status:r.status,headers:r.headers,data:r.status===204?null:await r.json(),cookie:r.headers.get('Set-Cookie')?.split(';')[0]??''};
 }
 return {req,env,store};
}
function sample(name='A'){
 const a=emptyArchive();createProfile(a,name,1000,'abc');
 const s=newSession({...defaults(),start:101,names:[name],doubleOut:true});const active=beginMatch(a,s.config,2000,'match1');
 syncMatch(a,active,applyEvent(s,{type:'x01-darts',hits:[{target:17,mult:3},{target:25,mult:2}]}),3000);
 return snapshotArchive(a);
}
test('accounts: isolated secret-key registration, cookies, two-device sync, logout and delete',async()=>{
 const h=harness();const a=await h.req('create');assert.equal(a.status,201);const {id,key}=a.data;
 assert.match(key,/^[a-f0-9]{64}$/);assert.equal(await fingerprint(key),id);
 assert.match(a.headers.get('Set-Cookie')!,/Secure; HttpOnly; SameSite=Strict/);
 assert.equal(a.headers.get('Access-Control-Allow-Credentials'),'true');assert.equal(a.headers.get('Cache-Control'),'no-store');
 assert.equal(JSON.stringify(h.store.get(id)).includes(key),false);
 assert.equal(JSON.stringify(h.store.get(id)).includes(a.cookie.split('.')[1]),false);
 assert.equal((await h.req('state',{id})).status,401);
 assert.equal((await h.req('state',{id},a.cookie,'https://evil.example')).status,403);
 assert.equal((await h.req('login',{key:'0'.repeat(64)})).status,401);
 const b=await h.req('login',{key});assert.equal(b.status,200);assert.notEqual(b.cookie,a.cookie);assert.equal(b.data.id,id);assert.equal(b.data.key,undefined);
 const uploaded=await h.req('sync',{id,revision:0,snapshot:sample()},a.cookie);assert.equal(uploaded.status,200);assert.equal(uploaded.data.revision,1);
 const pulled=await h.req('state',{id},b.cookie);assert.equal(pulled.data.snapshot,sample());
 const c=await h.req('create');assert.equal(c.status,201);assert.notEqual(c.data.id,id);
 assert.equal((await h.req('state',{id},c.cookie)).status,409);
 assert.equal((await h.req('state',{id:c.data.id},c.cookie)).data.snapshot,emptySnapshot());
 assert.equal((await h.req('login',{key,expectedId:c.data.id})).status,409);
 assert.equal((await h.req('logout',{id},a.cookie)).status,200);
 assert.equal((await h.req('state',{id},a.cookie)).status,401);
 assert.equal((await h.req('state',{id},b.cookie)).status,200);
 assert.equal((await h.req('delete',{id},b.cookie)).status,200);
 assert.equal((await h.req('login',{key})).status,401);
 assert.equal(h.store.has(id),false);assert.equal(h.store.has(c.data.id),true);
});
test('accounts: optimistic revision lock rejects concurrent updates and malformed/oversize snapshots',async()=>{
 const h=harness();const a=await h.req('create');const id=a.data.id;
 const results=await Promise.all([h.req('sync',{id,revision:0,snapshot:sample('A')},a.cookie),h.req('sync',{id,revision:0,snapshot:sample('B')},a.cookie)]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
 assert.equal((await h.req('sync',{id,revision:1,snapshot:'{}'},a.cookie)).status,400);
 assert.equal((await h.req('sync',{id,revision:1,snapshot:'x'.repeat(CLOUD_MAX+1)},a.cookie)).status,413);
 const preflight=await h.req('state',{},'',origin,'OPTIONS');assert.equal(preflight.status,204);assert.equal(preflight.headers.get('Access-Control-Allow-Credentials'),'true');
 h.env.ACCOUNT_LIMIT={limit:async()=>({success:false})};assert.equal((await h.req('create')).status,429);
});
test('cloud reconciliation: empty device pulls, local and remote single changes reconcile, both changes conflict',async()=>{
 const id='a'.repeat(64),zero=emptySnapshot(),one=sample(),two=sample('B');
 assert.equal(await syncDecision(zero,{id,revision:1,snapshot:one},null),'download');
 assert.equal(await syncDecision(one,{id,revision:0,snapshot:zero},null),'upload');
 const base={revision:1,fingerprint:await fingerprint(one)};
 assert.equal(await syncDecision(one,{id,revision:2,snapshot:two},base),'download');
 assert.equal(await syncDecision(two,{id,revision:1,snapshot:one},base),'upload');
 assert.equal(await syncDecision(zero,{id,revision:2,snapshot:two},base),'conflict');
 assert.equal(await syncDecision(two,{id,revision:2,snapshot:two},base),'equal');
 assert.equal(parseCloud(one)?.matches.length,1);assert.equal(parseCloud(null),null);
 assert.notEqual(scopedKey('data',id),scopedKey('data',null));
});
test('account client: two devices sync and resolve divergent edits without losing local guest data',async()=>{
 const {AccountClient}=await import('../src/account.ts');
 const h=harness();const oldFetch=globalThis.fetch;const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const aStore=new Map<string,string>(),bStore=new Map<string,string>();let currentStore=aStore,cookieA='',cookieB='',device='A';
 const setDevice=(v:string)=>{device=v;currentStore=v==='A'?aStore:bStore;};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>currentStore.get(k)??null,setItem:(k:string,v:string)=>currentStore.set(k,v),removeItem:(k:string)=>currentStore.delete(k)}});
 globalThis.fetch=async (url:any,opts:any)=>{
  assert.equal(opts.credentials,'include');const action=String(url).split('/').at(-1)!;
  const r=await h.req(action,JSON.parse(opts.body),device==='A'?cookieA:cookieB);
  if(r.headers.has('Set-Cookie')){if(device==='A')cookieA=r.cookie;else cookieB=r.cookie;}
  return new Response(JSON.stringify(r.data),{status:r.status});
 };
 try{
  let id:string|null=null;let archiveA=parseCloud(sample('A'))!,archiveB=emptyArchive();
  const guest=new AccountClient(null,()=>{},()=>archiveA,()=>{},v=>{id=v;});
  await guest.create();assert.match(guest.key,/^[a-f0-9]{64}$/);const key=guest.key;guest.acknowledge();assert.equal(id,await fingerprint(key));
  const a=new AccountClient(id,()=>{},()=>archiveA,v=>{archiveA=v;},()=>{});
  await a.sync();assert.equal(a.message,'Synkronoitu.');assert.equal(a.remote?.revision,1);
  assert.equal([...aStore.values()].some(v=>v.includes(key)),false);
  setDevice('B');const guestB=new AccountClient(null,()=>{},()=>archiveB,()=>{},v=>{assert.equal(v,id);});
  await guestB.login(key);const b=new AccountClient(id,()=>{},()=>archiveB,v=>{archiveB=v;},()=>{});await b.sync();assert.equal(archiveB.matches.length,1);
  createProfile(archiveB,'B local',4000,'b');createProfile(archiveA,'A local',4000,'a');
  setDevice('A');await a.sync();assert.equal(a.remote?.revision,2);
  setDevice('B');await b.sync();assert.equal(b.conflict,true);assert.ok(archiveB.profiles.some(p=>p.name==='B local'));assert.ok(!archiveB.profiles.some(p=>p.name==='A local'));
  await b.resolve('cloud');assert.equal(b.conflict,false);assert.ok(archiveB.profiles.some(p=>p.name==='A local'));assert.ok(!archiveB.profiles.some(p=>p.name==='B local'));
  createProfile(archiveB,'New offline',5000,'n');cookieB='';await b.sync();assert.match(b.message,/Kirjaudu uudelleen/);assert.ok(archiveB.profiles.some(p=>p.name==='New offline'));
 }finally{globalThis.fetch=oldFetch;if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete (globalThis as any).localStorage;}
});
test('account session expires and is not refreshed by state requests',async()=>{
 const h=harness();const a=await h.req('create');const account=h.store.get(a.data.id);account.sessions[0].expires=Date.now()-1;h.store.set(a.data.id,account);
 assert.equal((await h.req('state',{id:a.data.id},a.cookie)).status,401);
 const login=await h.req('login',{key:a.data.key});assert.equal(login.status,200);assert.equal((await h.req('state',{id:a.data.id},login.cookie)).status,200);
});
