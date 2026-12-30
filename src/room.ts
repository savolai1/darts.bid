import {applyEvent,defaults,newSession,undoEvent,legWinner,type Session,type Event} from './session.ts';
import {validVisitTotal,type StartScore} from './game.ts';
import {validDart,type DartHit} from './dart-turn.ts';
export const ROOM_CODE=/^[0-9A-F]{16}$/;
export const TOKEN=/^[0-9a-f]{64}$/;
export const ROOM_TTL=24*60*60*1000;
export const MAX_EVENTS=600;
export type RoomSettings={start:StartScore;doubleOut:boolean;legs:number};
export type Member={id:string;name:string;tokenHash:string};
export type Room={code:string;version:number;createdAt:number;expiresAt:number;host:string;members:Member[];settings:RoomSettings;session:Session|null;closed:boolean};
export type RoomSnapshot=Omit<Room,'members'>&{members:{id:string;name:string}[]};
export type Credentials={code:string;memberId:string;token:string};
export type RoomAction={type:'start'}|{type:'visit';event:Event}|{type:'next'}|{type:'undo'}|{type:'kick';id:string}|{type:'close'};
export class RoomError extends Error{code:string;status:number;constructor(code:string,status=400){super(code);this.code=code;this.status=status;}}
export function requireRoom(ok:unknown,code:string,status=400):asserts ok{if(!ok)throw new RoomError(code,status);}
export function normalizeName(value:unknown){requireRoom(typeof value==='string','invalid_name');const s=value.trim();requireRoom(s.length>=1&&s.length<=24,'invalid_name');return s;}
export function roomSettings(value:unknown):RoomSettings{const v=value as RoomSettings;requireRoom(v&&[101,301,501,701].includes(v.start)&&typeof v.doubleOut==='boolean'&&Number.isInteger(v.legs)&&v.legs>=1&&v.legs<=5,'invalid_settings');return {start:v.start,doubleOut:v.doubleOut,legs:v.legs};}
export function snapshot(room:Room):RoomSnapshot{return {...room,members:room.members.map(({id,name})=>({id,name}))};}
export function createRoom(code:string,name:unknown,settings:unknown,id:string,tokenHash:string,now=Date.now()):Room{return {code,version:1,createdAt:now,expiresAt:now+ROOM_TTL,host:id,members:[{id,name:normalizeName(name),tokenHash}],settings:roomSettings(settings),session:null,closed:false};}
export function assertRoom(room:Room|undefined,now=Date.now()):asserts room is Room{requireRoom(room&&!room.closed&&room.expiresAt>now,'room_missing',404);}
export function joinRoom(room:Room,name:unknown,id:string,tokenHash:string,now=Date.now()):Room{assertRoom(room,now);requireRoom(!room.session,'already_started',409);requireRoom(room.members.length<8,'room_full',409);const n=normalizeName(name);requireRoom(!room.members.some(m=>m.name.toLowerCase()===n.toLowerCase()),'duplicate_name',409);return {...room,members:[...room.members,{id,name:n,tokenHash}],version:room.version+1,expiresAt:now+ROOM_TTL};}
function cleanEvent(event:unknown):Event{
 const e=event as Record<string,unknown>;requireRoom(e&&typeof e==='object','invalid_visit');
 if(e.type==='x01-darts'){const hits=e.hits as DartHit[];requireRoom(Array.isArray(hits)&&hits.length>=1&&hits.length<=3&&hits.every(validDart),'invalid_visit');return {type:'x01-darts',hits:hits.map(h=>({target:h.target,mult:h.mult}))};}
 requireRoom(e.type==='x01'&&typeof e.points==='number'&&validVisitTotal(e.points),'invalid_visit');requireRoom(e.finish===undefined||e.finish==='double'||e.finish==='not-double','invalid_visit');requireRoom(e.darts===undefined||Number.isInteger(e.darts)&&Number(e.darts)>=1&&Number(e.darts)<=3,'invalid_visit');
 return {type:'x01',points:e.points,finish:e.finish as 'double'|'not-double'|undefined,darts:e.darts as number|undefined};
}
export function roomAction(room:Room,memberId:string,version:unknown,action:unknown,now=Date.now()):Room{
 assertRoom(room,now);requireRoom(room.members.some(m=>m.id===memberId),'unauthorized',401);requireRoom(version===room.version,'outdated',409);const a=action as RoomAction;requireRoom(a&&typeof a==='object','invalid_action');const host=room.host===memberId;
 let session=room.session,members=room.members,closed=false;
 if(a.type==='start'){requireRoom(host,'host_only',403);requireRoom(!session&&members.length>=2,'not_ready',409);session=newSession({...defaults(),names:members.map(m=>m.name),...room.settings,format:room.settings.legs===1?'single':'legs'});}
 else if(a.type==='kick'){requireRoom(host,'host_only',403);requireRoom(!session&&a.id!==room.host&&members.some(m=>m.id===a.id),'invalid_action');members=members.filter(m=>m.id!==a.id);}
 else if(a.type==='close'){requireRoom(host,'host_only',403);closed=true;}
 else {
  requireRoom(session&&session.current.mode==='x01','not_ready',409);requireRoom(session.winner===null,'finished',409);
  if(a.type==='undo'){requireRoom(host,'host_only',403);requireRoom(session.events.length>0,'invalid_action');session=undoEvent(session);}
  else if(a.type==='next'){requireRoom(host,'host_only',403);requireRoom(legWinner(session.current)!==null,'not_ready',409);requireRoom(session.events.length<MAX_EVENTS,'room_limit',409);session=applyEvent(session,{type:'next'});}
  else if(a.type==='visit'){requireRoom(members[session.current.game.turn]?.id===memberId,'not_your_turn',403);requireRoom(session.events.length<MAX_EVENTS,'room_limit',409);try{session=applyEvent(session,cleanEvent(a.event));}catch{throw new RoomError('invalid_visit');}}
  else throw new RoomError('invalid_action');
 }
 return {...room,members,session,closed,version:room.version+1,expiresAt:now+ROOM_TTL};
}
