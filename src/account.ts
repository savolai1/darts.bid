import {ACCOUNT_ID,ACCOUNT_SELECTION,CLOUD_MAX,scopedKey,fingerprint,parseCloud,snapshotArchive,syncDecision,type Base,type CloudState} from './cloud-data.ts';
import {recordSession,type Archive} from './archive.ts';
const API='https://api.darts.bid/v1/account/';
const messages:Record<string,string>={
 unauthorized:'Kirjaudu uudelleen tiliavaimella.',wrong_account:'Selaimen tili ei vastaa valittua tiliä. Kirjaudu uudelleen.',rate_limit:'Liian monta pyyntöä. Odota hetki.',too_large:'Pilvitallennuksen kokoraja ylittyi.',invalid_snapshot:'Virheelliset pilvitiedot.',conflict:'Pilvitiedot muuttuivat. Synkronoi uudelleen.',server_error:'Tilipalvelu ei ole käytettävissä.',network_error:'Tilipalveluun ei saatu yhteyttä.',local_changed:'Laitteen tiedot muuttuivat. Synkronoi uudelleen.',storage_error:'Paikallinen tallennus epäonnistui.'
};
export class AccountClient{
 busy=false;message='';key='';createdId='';remote:CloudState|null=null;conflict=false;
 readonly id:string|null;private changed:()=>void;private current:()=>Archive;private apply:(archive:Archive)=>void;private switchScope:(id:string|null)=>void;constructor(id:string|null,changed:()=>void,current:()=>Archive,apply:(archive:Archive)=>void,switchScope:(id:string|null)=>void){this.id=id;this.changed=changed;this.current=current;this.apply=apply;this.switchScope=switchScope;}
 private baseKey(){return scopedKey('darts-pwa.cloud-base.v7',this.id);}
 private base():Base|null{try{const b=JSON.parse(localStorage.getItem(this.baseKey())??'null');return b&&Number.isSafeInteger(b.revision)&&b.revision>=0&&ACCOUNT_ID.test(b.fingerprint)?b:null;}catch{return null;}}
 private async mark(remote:CloudState){const b:Base={revision:remote.revision,fingerprint:await fingerprint(remote.snapshot)};localStorage.setItem(this.baseKey(),JSON.stringify(b));this.remote=remote;this.conflict=false;this.message='Synkronoitu.';}
 private async request(action:string,data:object):Promise<any>{
  let response:Response;try{response=await fetch(API+action,{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});}catch{throw Error('network_error');}
  let result:any;try{result=await response.json();}catch{throw Error('server_error');}if(!response.ok)throw Error(result?.error??'server_error');return result;
 }
 private state(x:any):CloudState{if(x?.id!==this.id||!Number.isSafeInteger(x.revision)||x.revision<0||!parseCloud(x.snapshot))throw Error('invalid_snapshot');return x;}
 private async run(fn:()=>Promise<void>){if(this.busy)return;this.busy=true;this.message='';this.changed();try{await fn();}catch(e){this.message=messages[e instanceof Error?e.message:'']??messages.storage_error;}finally{this.busy=false;this.changed();}}
 create(){return this.run(async()=>{if(this.id||this.key)return;const x=await this.request('create',{});if(!ACCOUNT_ID.test(x.id)||!ACCOUNT_ID.test(x.key)||await fingerprint(x.key)!==x.id)throw Error('server_error');this.key=x.key;this.createdId=x.id;});}
 acknowledge(){if(this.key&&ACCOUNT_ID.test(this.createdId))this.switchScope(this.createdId);}
 login(value:string){return this.run(async()=>{const key=value.trim().toLowerCase().replace(/\s|-/g,'');if(!ACCOUNT_ID.test(key))throw Error('unauthorized');const x=await this.request('login',{key,expectedId:this.id});if(!ACCOUNT_ID.test(x.id)||await fingerprint(key)!==x.id||this.id&&x.id!==this.id)throw Error('wrong_account');if(this.id===x.id){this.message='Kirjautuminen onnistui.';}else this.switchScope(x.id);});}
 private download(remote:CloudState,original:string){
  if(snapshotArchive(this.current())!==original)throw Error('local_changed');
  const a=parseCloud(remote.snapshot);if(!a||a.matches.some(m=>recordSession(m)?.winner==null))throw Error('invalid_snapshot');this.apply(a);
 }
 private async upload(remote:CloudState,local:string){if(new TextEncoder().encode(local).length>CLOUD_MAX)throw Error('too_large');const next=this.state(await this.request('sync',{id:this.id,revision:remote.revision,snapshot:local}));await this.mark(next);}
 sync(){return this.run(async()=>{if(!this.id)return;this.conflict=false;
 const remote=this.state(await this.request('state',{id:this.id}));this.remote=remote;
 const local=snapshotArchive(this.current()),decision=await syncDecision(local,remote,this.base());
 if(decision==='conflict'){this.conflict=true;this.message='Molemmilla laitteilla on eri muutoksia.';return;}
 if(decision==='download')this.download(remote,local);
 if(decision==='upload')await this.upload(remote,local);else await this.mark(remote);
 });}
 resolve(which:'device'|'cloud'){return this.run(async()=>{if(!this.id||!this.remote||!this.conflict)return;const local=snapshotArchive(this.current());const remote=this.state(await this.request('state',{id:this.id}));if(remote.revision!==this.remote.revision){this.remote=remote;throw Error('conflict');}if(which==='device'){localStorage.setItem(scopedKey('darts-pwa.cloud-backup.v7',this.id),remote.snapshot);await this.upload(remote,local);}else{this.download(remote,local);await this.mark(remote);}});}
 logout(){return this.run(async()=>{if(!this.id)return;try{await this.request('logout',{id:this.id});}catch(e){if(!(e instanceof Error&&e.message==='unauthorized'))throw e;}this.switchScope(null);});}
 delete(){return this.run(async()=>{if(!this.id)return;await this.request('delete',{id:this.id});for(const base of ['darts-pwa.data.v3','darts-pwa.extras.v4','darts-pwa.online.v5','darts-pwa.cloud-base.v7','darts-pwa.cloud-backup.v7'])localStorage.removeItem(scopedKey(base,this.id));this.switchScope(null);});}
 async copy(){if(!this.key)return;try{await navigator.clipboard.writeText(this.key);this.message='Tiliavain kopioitu.';}catch{this.message='Kopioi tiliavain käsin.';}this.changed();}
}
export function accountView(c:AccountClient,a:Archive,guestCount:number,esc:(s:string)=>string){
 const disabled=c.busy?'disabled':'';
 const feedback=c.busy?'<p role="status" class="muted">Yhdistetään…</p>':c.message?'<p class="feedback" role="status">'+c.message+'</p>':'';
 const backup=(()=>{try{return !!c.id&&!!localStorage.getItem(scopedKey('darts-pwa.cloud-backup.v7',c.id));}catch{return false;}})();
 const login='<form id="account-login" class="panel setup"><h2>'+ (c.id?'Kirjaudu uudelleen':'Kirjaudu tilille') +'</h2><label>Tiliavain<input name="key" type="password" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><button class="primary" type="submit" '+disabled+'>Kirjaudu</button></form>';
 if(c.key)return '<section class="intro"><h1>Tili luotu</h1><p>Tallenna tiliavain turvalliseen paikkaan. Avaimella kirjaudut kaikilla laitteilla. Kadonnutta avainta ei voi palauttaa. Älä jaa avainta muille.</p></section><section class="panel"><div class="account-key" aria-label="Tiliavain">'+esc(c.key)+'</div><button class="secondary" data-action="account-copy">Kopioi tiliavain</button><button class="primary" data-action="account-ack">Olen tallentanut avaimen</button>'+feedback+'</section>';
 if(!c.id)return '<section class="intro"><h1>Oma tili</h1><p>Siirrä pelaajaprofiilit ja valmistuneiden pelien historia laitteiden välillä. Vieraspelaaminen toimii edelleen ilman tiliä.</p></section><section class="panel"><h2>Luo tili</h2><p>Et tarvitse sähköpostia. Saat henkilökohtaisen tiliavaimen.</p><button class="primary" data-action="account-create" '+disabled+'>Luo tili</button>'+feedback+'</section>'+login;
 const summary='<section class="panel"><div class="archive-head"><h2>Oma tili</h2><span class="eyebrow">'+(c.remote?'Pilviyhteys':'Paikallinen kopio')+'</span></div><div class="stat-grid"><div><small>Pelaajat</small><strong>'+a.profiles.length+'</strong></div><div><small>Pelit</small><strong>'+a.matches.length+'</strong></div></div><p class="muted">Pilveen tallennetaan pelaajaprofiilit ja valmistuneiden pelien historia. Keskeneräiset pelit, erilliset harjoitusohjelmat ja turnaukset ovat laitekohtaisia.</p><p class="muted">Synkronointi tarkistetaan, kun avaat tilisivun. Paina Synkronoi nyt ennen laitteen vaihtamista.</p><button class="primary" data-action="account-sync" '+disabled+'>Synkronoi nyt</button>'+feedback+'</section>';
 const conflict=c.conflict?'<section class="panel account-conflict"><h2>Valitse säilytettävät tiedot</h2><p>Pilvessä ja laitteella on eri tiedot. Valinta korvaa toisen version. Korvattava historiakopio säilytetään paikallisena varmuuskopiona.</p><button class="secondary" data-action="account-device" '+disabled+'>Säilytä laitteen tiedot pilvessä</button><button class="secondary" data-action="account-cloud" '+disabled+'>Ota pilven tiedot käyttöön</button></section>':'';
 return summary+conflict+(guestCount&&a.profiles.length===0&&a.matches.length===0?'<section class="panel"><h2>Vieraspelit</h2><p>Voit kopioida tämän laitteen aiemmat pelaajat ja pelihistorian tilille. Alkuperäiset vierastiedot säilyvät.</p><button class="secondary" data-action="account-import" '+disabled+'>Kopioi vierastiedot tilille</button></section>':'')+(backup?'<section class="panel"><h2>Varmuuskopio</h2><button class="secondary" data-action="account-backup" '+disabled+'>Palauta varmuuskopion historia</button></section>':'')+login+'<section class="panel"><button class="secondary" data-action="account-logout" '+disabled+'>Kirjaudu ulos</button><p class="muted">Paikallinen tilikopio säilyy tällä laitteella myös uloskirjautumisen jälkeen.</p><button class="secondary danger" data-action="account-delete" '+disabled+'>Poista tili</button><p class="muted">Poistaminen poistaa pilvitiedot ja tämän laitteen tilitiedot. Muilla laitteilla olevat kopiot on poistettava erikseen.</p></section>';
}
export function selectScope(id:string|null){if(id)localStorage.setItem(ACCOUNT_SELECTION,id);else localStorage.removeItem(ACCOUNT_SELECTION);window.location.reload();}
