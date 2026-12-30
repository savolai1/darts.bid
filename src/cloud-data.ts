import {decodeStore,encodeStore,emptyArchive,type Archive} from './archive.ts';
export const ACCOUNT_ID=/^[a-f0-9]{64}$/;
export const CLOUD_MAX=256*1024;
export const ACCOUNT_SELECTION='darts-pwa.account.v7';
export const guestStore='darts-pwa.data.v3';
export const scopedKey=(base:string,id:string|null)=>id?base+'.account.'+id:base;
export function selectedAccount():string|null{try{const id=localStorage.getItem(ACCOUNT_SELECTION);return id&&ACCOUNT_ID.test(id)?id:null;}catch{return null;}}
export const snapshotArchive=(archive:Archive)=>encodeStore(archive,null,null);
export const emptySnapshot=()=>snapshotArchive(emptyArchive());
export function parseCloud(raw:unknown):Archive|null{
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>CLOUD_MAX)return null;
 const x=decodeStore(raw);if(!x||x.active||x.session)return null;
 if(x.archive.profiles.length>1000||x.archive.matches.length>3000)return null;
 const id=/^[a-zA-Z0-9_-]{1,120}$/;
 if(x.archive.profiles.some(p=>!id.test(p.id)))return null;
 if(x.archive.matches.some(m=>!id.test(m.id)||m.events.length>3000||!Array.isArray(m.config?.names)||!m.config.names.every(n=>typeof n==='string'&&n.length<=24)))return null;
 return x.archive;
}
export async function fingerprint(raw:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');}
export type Base={revision:number;fingerprint:string};
export type CloudState={id:string;revision:number;snapshot:string};
export type Decision='equal'|'upload'|'download'|'conflict';
export async function syncDecision(local:string,remote:CloudState,base:Base|null):Promise<Decision>{
 if(local===remote.snapshot)return 'equal';
 if(!base){if(local===emptySnapshot())return 'download';if(remote.snapshot===emptySnapshot()&&remote.revision===0)return 'upload';return 'conflict';}
 const changed=(await fingerprint(local))!==base.fingerprint;
 if(!changed)return 'download';
 if(base.revision===remote.revision)return 'upload';
 return 'conflict';
}
