import {accountFetch,type AccountEnv} from './accounts.ts';
export {DartsAccount} from './accounts.ts';
import {ROOM_CODE,TOKEN,RoomError,assertRoom,requireRoom,createRoom,joinRoom,roomAction,snapshot,type Room} from '../src/room.ts';
type Socket=WebSocket&{serializeAttachment(v:unknown):void;deserializeAttachment():unknown};
type State={storage:{get<T>(key:string):Promise<T|undefined>;put(key:string,value:unknown):Promise<void>;setAlarm(n:number):Promise<void>;deleteAll():Promise<void>;deleteAlarm():Promise<void>};blockConcurrencyWhile<T>(fn:()=>Promise<T>):Promise<T>;acceptWebSocket(ws:Socket):void;getWebSockets():Socket[]};
type Namespace={idFromName(name:string):unknown;get(id:unknown):{fetch(req:Request):Promise<Response>}};
type Limit={limit(input:{key:string}):Promise<{success:boolean}>};
type Env=AccountEnv&{ROOMS:Namespace;ALLOWED_ORIGIN:string;REQUEST_LIMIT?:Limit;ADMISSION_LIMIT?:Limit};
declare const WebSocketPair:{new():{0:Socket;1:Socket}};
const error=(e:unknown)=>e instanceof RoomError?json({error:e.code},e.status):json({error:'server_error'},500);
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const hex=(bytes:number)=>Array.from(crypto.getRandomValues(new Uint8Array(bytes)),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async(token:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');
async function body(req:Request){requireRoom(req.headers.get('Content-Type')?.startsWith('application/json'),'invalid_request',415);requireRoom(Number(req.headers.get('Content-Length')??0)<=8192,'invalid_request',413);let data:Uint8Array;try{const reader=req.body!.getReader();let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();throw new RoomError('invalid_request',413);}chunks.push(value);}data=new Uint8Array(size);let offset=0;for(const c of chunks){data.set(c,offset);offset+=c.length;}}catch(e){if(e instanceof RoomError)throw e;throw new RoomError('invalid_request');}try{const obj=JSON.parse(new TextDecoder().decode(data));requireRoom(obj&&typeof obj==='object','invalid_request');return obj;}catch{throw new RoomError('invalid_request');}}
const auth=async(room:Room,token:unknown)=>{requireRoom(typeof token==='string'&&TOKEN.test(token),'unauthorized',401);const hashed=await hash(token);const member=room.members.find(m=>m.tokenHash===hashed);requireRoom(member,'unauthorized',401);return member.id;};
const bearer=(req:Request)=>req.headers.get('Authorization')?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
function cors(r:Response,origin:string){const h=new Headers(r.headers);h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin');h.set('Access-Control-Allow-Headers','Content-Type, Authorization');h.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');h.set('Access-Control-Max-Age','600');return new Response(r.body,{status:r.status,headers:h});}
export default {async fetch(req:Request,env:Env){const origin=req.headers.get('Origin');const u=new URL(req.url);if(u.pathname.startsWith('/v1/account/'))return accountFetch(req,env);if(origin!==env.ALLOWED_ORIGIN)return json({error:'origin_denied'},403);if(req.method==='OPTIONS')return cors(new Response(null,{status:204}),origin);try{
 if(u.pathname==='/v1/health'&&req.method==='GET')return cors(json({ok:true,version:1}),origin);
 const key=req.headers.get('CF-Connecting-IP')??'unknown';if(env.REQUEST_LIMIT)requireRoom((await env.REQUEST_LIMIT.limit({key})).success,'rate_limit',429);
 if(env.ADMISSION_LIMIT&&req.method==='POST'&&(u.pathname==='/v1/rooms'||u.pathname.endsWith('/join')))requireRoom((await env.ADMISSION_LIMIT.limit({key})).success,'rate_limit',429);
 let code:string;let path:string;let data:unknown;
 if(u.pathname==='/v1/rooms'&&req.method==='POST'){code=hex(8).toUpperCase();path='create';data=await body(req);}
 else{const match=u.pathname.match(/^\/v1\/rooms\/([0-9A-F]{16})\/(join|state|action|socket)$/);requireRoom(match,'invalid_request',404);[,code,path]=match;requireRoom((path==='state'||path==='socket')?req.method==='GET':req.method==='POST','invalid_request',405);if(path==='join'||path==='action')data=await body(req);}
 const target=new URL(req.url);target.pathname='/'+path;target.search='';const headers=new Headers(req.headers);headers.set('x-room-code',code);headers.delete('Content-Length');
 const forward=new Request(target,{method:req.method,headers,body:data===undefined?undefined:JSON.stringify(data)});const result=await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(forward);if(result.status===101)return result;return cors(result,origin);
 }catch(e){return cors(error(e),origin);}}};
export class DartsRoom {
 private ctx:State;private env:Env;constructor(ctx:State,env:Env){this.ctx=ctx;this.env=env;}
 private async save(room:Room){await this.ctx.storage.put('room',room);await this.ctx.storage.setAlarm(room.closed?Date.now()+1000:room.expiresAt);this.broadcast(room);}
 private broadcast(room:Room){const data=JSON.stringify({type:'state',room:snapshot(room)});for(const ws of this.ctx.getWebSockets()){try{const a=ws.deserializeAttachment() as {id?:string}|null;if(a?.id&&room.members.some(m=>m.id===a.id)&&!room.closed)ws.send(data);else if(a?.id){ws.send(JSON.stringify({type:'error',error:'room_missing'}));ws.close(1008,'Room closed');}}catch{try{ws.close(1011,'Connection error');}catch{}}}}
 async fetch(req:Request):Promise<Response>{try{requireRoom(req.headers.get('Origin')===this.env.ALLOWED_ORIGIN,'origin_denied',403);const path=new URL(req.url).pathname;const code=req.headers.get('x-room-code');requireRoom(code&&ROOM_CODE.test(code),'invalid_request');
  // Parse bodies before taking the per-room mutation lock.
  const data=path==='/create'||path==='/join'||path==='/action'?await body(req):null;
  return await this.ctx.blockConcurrencyWhile(async()=>{try{let room=await this.ctx.storage.get<Room>('room');if(path==='/create'){requireRoom(!room,'room_exists',409);const token=hex(32),memberId=hex(16);room=createRoom(code,data.name,data.settings,memberId,await hash(token));await this.save(room);return json({credentials:{code,memberId,token},room:snapshot(room)},201);}
   assertRoom(room);if(path==='/join'){const token=hex(32),memberId=hex(16);room=joinRoom(room,data.name,memberId,await hash(token));await this.save(room);return json({credentials:{code,memberId,token},room:snapshot(room)},201);}
   if(path==='/socket'){requireRoom(req.headers.get('Upgrade')?.toLowerCase()==='websocket','invalid_request',426);requireRoom(this.ctx.getWebSockets().length<24,'room_limit',429);const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].serializeAttachment({id:null});return new Response(null,{status:101,webSocket:pair[0]} as ResponseInit);}
   const id=await auth(room,bearer(req));
   if(path==='/state')return json({room:snapshot(room)});
   if(path==='/action'){room=roomAction(room,id,data.version,data.action);await this.save(room);return json({room:snapshot(room)});}
   throw new RoomError('invalid_request',404);
  }catch(e){return error(e);}});
 }catch(e){return error(e);}}
 async webSocketMessage(ws:Socket,message:string|ArrayBuffer){try{requireRoom(typeof message==='string'&&message.length<=256,'invalid_request');const msg=JSON.parse(message);requireRoom(msg.type==='auth'&&!(ws.deserializeAttachment() as {id?:string}|null)?.id,'invalid_request');const room=await this.ctx.storage.get<Room>('room');assertRoom(room);const id=await auth(room,msg.token);ws.serializeAttachment({id});ws.send(JSON.stringify({type:'state',room:snapshot(room)}));}catch(e){try{ws.send(JSON.stringify({type:'error',error:e instanceof RoomError?e.code:'invalid_request'}));ws.close(1008,'Authentication failed');}catch{}}}
 async webSocketClose(ws:Socket,code:number,reason:string){try{ws.close(code,reason);}catch{}}
 async webSocketError(ws:Socket){try{ws.close(1011,'Connection error');}catch{}}
 async alarm(){const room=await this.ctx.storage.get<Room>('room');if(room&&!room.closed&&room.expiresAt>Date.now()){await this.ctx.storage.setAlarm(room.expiresAt);return;}for(const ws of this.ctx.getWebSockets()){try{ws.send(JSON.stringify({type:'error',error:'room_missing'}));ws.close(1008,'Room expired');}catch{}}await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm();}
}
