import {ACCOUNT_ID,CLOUD_MAX,emptySnapshot,parseCloud} from '../src/cloud-data.ts';
type Limit={limit(input:{key:string}):Promise<{success:boolean}>};
type Namespace={idFromName(name:string):unknown;get(id:unknown):{fetch(req:Request):Promise<Response>}};
type State={storage:{get<T>(key:string):Promise<T|undefined>;put(key:string,value:unknown):Promise<void>;deleteAll():Promise<void>};blockConcurrencyWhile<T>(fn:()=>Promise<T>):Promise<T>};
export type AccountEnv={ACCOUNTS?:Namespace;ALLOWED_ORIGIN:string;REQUEST_LIMIT?:Limit;ACCOUNT_LIMIT?:Limit};
type Login={hash:string;expires:number};
type Account={revision:number;snapshot:string;sessions:Login[]};
const TTL=30*24*60*60*1000;
const COOKIE='__Host-darts-account';
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(code:string,status:number)=>json({error:code},status);
function cors(res:Response,origin:string,cookie?:string){const h=new Headers(res.headers);h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Credentials','true');h.set('Access-Control-Allow-Headers','Content-Type');h.set('Access-Control-Allow-Methods','POST, OPTIONS');h.set('Vary','Origin');h.set('Cache-Control','no-store');if(cookie!==undefined)h.set('Set-Cookie',COOKIE+'='+cookie+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(cookie?TTL/1000:0));return new Response(res.body,{status:res.status,headers:h});}
async function body(req:Request,max:number):Promise<any>{
 if(!req.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))throw Error('invalid_request');
 if(Number(req.headers.get('Content-Length')??0)>max)throw Error('too_large');
 const reader=req.body?.getReader();if(!reader)throw Error('invalid_request');const parts:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('too_large');}parts.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}
 const x=JSON.parse(new TextDecoder().decode(bytes));if(!x||typeof x!=='object'||Array.isArray(x))throw Error('invalid_request');return x;
}
function credentials(req:Request){const v=req.headers.get('Cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);const [id,token,...rest]=(v??'').split('.');return !rest.length&&ACCOUNT_ID.test(id)&&ACCOUNT_ID.test(token)?{id,token}:null;}
export async function accountFetch(req:Request,env:AccountEnv):Promise<Response>{
 const origin=req.headers.get('Origin');if(origin!==env.ALLOWED_ORIGIN)return fail('origin_denied',403);
 const respond=(r:Response,cookie?:string)=>cors(r,origin,cookie);
 if(req.method==='OPTIONS')return respond(new Response(null,{status:204}));
 if(req.method!=='POST')return respond(fail('invalid_request',405));
 if(!env.ACCOUNTS)return respond(fail('server_error',503));
 const action=new URL(req.url).pathname.split('/').at(-1);
 if(!['create','login','state','sync','logout','delete'].includes(action??''))return respond(fail('invalid_request',404));
 try{
  const ip=req.headers.get('CF-Connecting-IP')??'unknown';if(env.REQUEST_LIMIT&&!(await env.REQUEST_LIMIT.limit({key:ip})).success)return respond(fail('rate_limit',429));
  if((action==='create'||action==='login')&&env.ACCOUNT_LIMIT&&!(await env.ACCOUNT_LIMIT.limit({key:ip})).success)return respond(fail('rate_limit',429));
  const data=await body(req,action==='sync'?CLOUD_MAX*2+1024:2048);
  let id:string,token:string,key:string|undefined;
  if(action==='create'||action==='login'){
   key=action==='create'?random():data.key;
   if(typeof key!=='string'||!ACCOUNT_ID.test(key))return respond(fail('unauthorized',401));
   id=await digest(key);if(action==='login'&&data.expectedId&&data.expectedId!==id)return respond(fail('wrong_account',409));token=random();
  }else{
   const c=credentials(req);if(!c)return respond(fail('unauthorized',401));
   ({id,token}=c);if(data.id!==id)return respond(fail('wrong_account',409));
  }
  // Internal requests contain only the session hash, never the recovery key.
  const hash=await digest(token);
  const target=new Request('https://account.internal/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hash,revision:data.revision,snapshot:data.snapshot})});
  const result=await env.ACCOUNTS.get(env.ACCOUNTS.idFromName(id)).fetch(target);
  if(!result.ok)return respond(result);
  const payload=await result.json() as object;
  return respond(json({...payload,id,...(action==='create'?{key}: {})},result.status),action==='create'||action==='login'?id+'.'+token:action==='logout'||action==='delete'?'':undefined);
 }catch(e){return respond(fail(e instanceof Error&&e.message==='too_large'?'too_large':e instanceof SyntaxError||e instanceof Error&&e.message==='invalid_request'?'invalid_request':'server_error',e instanceof Error&&e.message==='too_large'?413:e instanceof SyntaxError||e instanceof Error&&e.message==='invalid_request'?400:500));}
}
export class DartsAccount{
 private ctx:State;constructor(ctx:State){this.ctx=ctx;}
 async fetch(req:Request):Promise<Response>{
  try{const action=new URL(req.url).pathname.slice(1);const data=await body(req,CLOUD_MAX*2+1024);
   if(!ACCOUNT_ID.test(data.hash))return fail('unauthorized',401);
   if(action==='sync'&&typeof data.snapshot==='string'&&new TextEncoder().encode(data.snapshot).length>CLOUD_MAX)return fail('too_large',413);
   if(action==='sync'&&(!Number.isSafeInteger(data.revision)||data.revision<0||!parseCloud(data.snapshot)))return fail('invalid_snapshot',400);
   return await this.ctx.blockConcurrencyWhile(async()=>{
    let account=await this.ctx.storage.get<Account>('account');
    if(action==='create'){if(account)return fail('account_exists',409);account={revision:0,snapshot:emptySnapshot(),sessions:[]};}
    if(!account)return fail('unauthorized',401);
    const now=Date.now();account.sessions=account.sessions.filter(s=>s.expires>now);
    if(action==='create'||action==='login'){
     account.sessions=[...account.sessions.slice(-19),{hash:data.hash,expires:now+TTL}];
     await this.ctx.storage.put('account',account);return json({revision:account.revision,snapshot:account.snapshot},action==='create'?201:200);
    }
    if(!account.sessions.some(s=>s.hash===data.hash))return fail('unauthorized',401);
    if(action==='logout'){account.sessions=account.sessions.filter(s=>s.hash!==data.hash);await this.ctx.storage.put('account',account);return json({ok:true});}
    if(action==='delete'){await this.ctx.storage.deleteAll();return json({ok:true});}
    if(action==='sync'){
     if(account.revision!==data.revision)return fail('conflict',409);
     account.snapshot=data.snapshot;account.revision++;await this.ctx.storage.put('account',account);
    }else if(action!=='state')return fail('invalid_request',404);
    return json({revision:account.revision,snapshot:account.snapshot});
   });
  }catch{return fail('server_error',500);}
 }
}
