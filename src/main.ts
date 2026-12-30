import {openCamera,closeCamera} from './camera.ts';
import {isSpecial,type SpecialGame} from './special.ts';
import {specialNames,specialRules,specialView,advancedStatistics} from './views-v13.ts';
import {AccountClient,accountView,selectScope} from './account.ts';
import {selectedAccount,scopedKey,guestStore,snapshotArchive} from './cloud-data.ts';
import './style.css';
import {homeDescriptions,homeTitle,canonicalFor,structuredData,openGraphLocale,aboutLabels} from './seo.ts';
import {appBase,assetPath,languageAt,languagePath,stabilizeAssets} from './routing.ts';
import {Online,onlineView} from './online.ts';
import {loadExtra,trainingView,tournamentsView,beginDrill,changeDrill,beginTournament,saveFixture} from './extras.ts';
import {drillState,type Program} from './training.ts';
import {tournamentView} from './tournament.ts';
import {translate,protect,localizeMarkup,languages,isLanguage,localeFor,directionFor,type Language} from './i18n.ts';
import {prepareVoice,announceScore,stopVoice,voiceWaitMs} from './voice.ts';
import {decide,validVisitTotal,type StartScore,type Game} from './game.ts';
import {checkoutRoutes,finishCounts} from './checkout.ts';
import {evaluateTurn,dartLabel,type DartHit} from './dart-turn.ts';
import {targets,type Cricket} from './cricket.ts';
import {boardSvg} from './board.ts';
import {botVisit} from './bot.ts';
import {emptyArchive,beginMatch,syncMatch,decodeStore,encodeStore,createProfile,renameProfile,recordSession,profileStats,type Active} from './archive.ts';
import {defaults,newSession,applyEvent,undoEvent,restoreSession,migrateLegacy,legWinner,playerStats,cricketStats,type Config,type Session,type Event as GameEvent,type Mode} from './session.ts';
const VERSION='0.18.0';const KEY='darts-pwa.session.v2';const LEGACY='darts-pwa.game.v1';
const app=document.querySelector<HTMLDivElement>('#app')!;
const accountId=selectedAccount();const STORE=scopedKey(guestStore,accountId);const EXTRA=scopedKey('darts-pwa.extras.v4',accountId);
let session:Session|null=null;let storageWarning=false;let archive=emptyArchive();let active:Active|null=null;let migrated=false;
try{const saved=localStorage.getItem(STORE);if(saved!==null){const decoded=decodeStore(saved);if(decoded){({archive,active,session}=decoded);}else storageWarning=true;}else if(!accountId){const raw=localStorage.getItem(KEY);const old=raw===null?localStorage.getItem(LEGACY):null;if(raw!==null){session=restoreSession(raw);storageWarning=!session;}else if(old!==null){session=migrateLegacy(old);storageWarning=!session;}if(session){active=beginMatch(archive,session.config);syncMatch(archive,active,session);migrated=true;}}}catch{storageWarning=true;}
let config:Config=session?{...session.config,names:[...session.config.names]}:defaults();let setup=!session;
let botTimer:number|undefined;let botPaused=false;
const sections=[
 ['game','Peli','target'],['online','Verkkopeli','globe'],['training','Harjoittelu','activity'],['tournaments','Turnaukset','trophy'],
 ['profiles','Pelaajat','users'],['history','Historia','history'],['statistics','Tilastot','chart'],['source','Avoin lähdekoodi','code'],['account','Oma tili','user']
] as const;
type Screen=typeof sections[number][0];
const isScreen=(v:string):v is Screen=>sections.some(([id])=>id===v);
function route():Screen{const hash=window.location?.hash.slice(1)??'';return isScreen(hash)?hash:'game';}
let screen:Screen=route();let selectedProfile='';let statsPeriod=0;let selectedRecord='';let historyFilter='';let profileMessage='';
let inputMode:'darts'|'board'|'total'='darts';try{const saved=localStorage.getItem('darts-pwa.input');if(saved==='total'||saved==='board')inputMode=saved;}catch{}
let hits:DartHit[]=[];let multiplier=1;
let entry='';let pending=false;let message='';let showStats=false;let showInstall=false;let offlineReady=false;let offlineState='Offline: valmistellaan';
let installPrompt:(Event&{prompt:()=>Promise<void>})|null=null;
const extra=loadExtra(EXTRA);let trainingSetup=false;let tournamentSelected=extra.link?.tournamentId??extra.tournaments.at(-1)?.id??'';let lang:Language='fi';let voiceEnabled=false;
try{const savedLang=localStorage.getItem('darts-pwa.lang');if(isLanguage(savedLang))lang=savedLang;voiceEnabled=localStorage.getItem('darts-pwa.voice')==='1';}catch{}
// A direct locale URL always wins over a previously stored choice.
const explicitLanguage=languageAt(window.location.pathname??'');
if(explicitLanguage){lang=explicitLanguage;try{localStorage.setItem('darts-pwa.lang',lang);}catch{}}
stabilizeAssets();
function localeURL(next:Language){return languagePath(next)+(window.location.search??'')+(window.location.hash??'');}
function updatePublicMetadata(){
 const title=homeTitle(lang),desc=homeDescriptions[lang],url=canonicalFor(lang);
 const set=(selector:string,field:string,value:string)=>document.querySelector(selector)?.setAttribute(field,value);
 set('link[rel="canonical"]','href',url);
 set('meta[name="description"]','content',desc);
 set('meta[property="og:title"]','content',title);
 set('meta[property="og:description"]','content',desc);
 set('meta[property="og:url"]','content',url);
 set('meta[property="og:locale"]','content',openGraphLocale[lang]);
 set('meta[name="twitter:title"]','content',title);
 set('meta[name="twitter:description"]','content',desc);
 const schema=document.querySelector('#app-schema');if(schema)schema.textContent=JSON.stringify(structuredData(lang,VERSION));
}
// Keep the previous PWA launch URL and user preferences, but use the canonical
// language path in the address bar. No reload or changes to local storage keys.
if(appBase!=='./'&&(window.location.pathname===appBase||window.location.pathname===appBase+'index.html')){
 window.history?.replaceState?.(null,'',localeURL(lang));
}
updatePublicMetadata();

const tr=(s:string)=>translate(s,lang);
type Theme='dark'|'light';
let theme:Theme='dark';
try{if(localStorage.getItem('darts-pwa.theme')==='light')theme='light';}catch{}
function applyTheme(){
 document.documentElement?.setAttribute('data-theme',theme);
 document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#171716':'#f3eddf');
}
applyTheme();
function persistExtra(){try{localStorage.setItem(EXTRA,JSON.stringify(extra));}catch{storageWarning=true;}}
const esc=(s:string)=>protect(s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!)),lang);
const fmt=(n:number)=>n.toLocaleString(localeFor(lang),{minimumFractionDigits:2,maximumFractionDigits:2});
const online=new Online(()=>render(),(points,bust)=>{if(voiceEnabled)void announceScore(points,bust,lang);},scopedKey('darts-pwa.online.v5',accountId));
const practice=(mode:Mode)=>mode==='clock'||mode==='score'||mode==='bob27';
const modeName=(c:Config)=>c.mode==='x01'?String(c.start):c.mode==='cricket'?'Cricket':c.mode==='clock'?'Kellokierros':isSpecial(c.mode)?specialNames[c.mode]:'Pisteharjoitus';
function guestArchive(){try{return decodeStore(localStorage.getItem(guestStore)??'')?.archive??emptyArchive();}catch{return emptyArchive();}}
function applyCloud(a:typeof archive){
 // Keep references needed by local-only games, drills and training history.
 const needed=new Set([...(active?.profiles??[]),extra.drill?.profileId,...extra.records.map(r=>r.profileId)]);
 for(const p of archive.profiles)if(needed.has(p.id)&&!a.profiles.some(x=>x.id===p.id)){
   if(a.profiles.some(x=>x.name.toLocaleLowerCase('fi')===p.name.toLocaleLowerCase('fi')))throw Error('local_changed');
   a.profiles.push(p);
 }
 const raw=encodeStore(a,active,session);
 if(!decodeStore(raw))throw Error('invalid_snapshot');
 localStorage.setItem(scopedKey('darts-pwa.cloud-backup.v7',accountId),encodeStore(archive,active,session));
 localStorage.setItem(STORE,raw);archive=a;
}
const account=new AccountClient(accountId,()=>{if(screen==='account')render();},()=>archive,applyCloud,(id)=>{selectScope(id);});
function persist(){try{if(session&&active)syncMatch(archive,active,session);localStorage.setItem(STORE,encodeStore(archive,active,session));storageWarning=false;}catch{storageWarning=true;}}
if(migrated)persist();
const iconPaths:Record<string,string>={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
 moon:'<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
 activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 trophy:'<path d="M7 3h10v4a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 5 4M17 5h4v2a4 4 0 0 1-5 4M12 12v5M7 21h10M9 17h6v4"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2"/>',
 history:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 chart:'<path d="M4 3v17h17M8 16v-4M13 16V8M18 16V5"/>',
 language:'<path d="M3 5h12M9 3v2M13 5c-1 6-4 9-9 12M5 8c1 3 3 5 6 7M13 20l5-12 5 12M15 16h6"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6M21 9l-5 6"/>',
 code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
 external:'<path d="M14 3h7v7m0-7L10 14M21 14v7H3V3h7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
};
function icon(name:string){return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;}
function nav(){
 const item=([v,n,i]:typeof sections[number])=>`<a href="#${v}" class="nav-link ${screen===v?'selected':''}" data-action="screen" data-value="${v}"${screen===v?' aria-current="page"':''}>${icon(i)}<span>${n}</span>${v!=='game'&&screen===v?'<span class="nav-check" aria-hidden="true">✓</span>':''}</a>`;
 const moreActive=screen!=='game'&&screen!=='account';
 return `<nav class="app-nav" aria-label="Sovelluksen osiot"><div class="nav-top">${item(sections[0])}<button type="button" class="nav-link more-toggle ${moreActive?'selected':''}" data-action="more" aria-controls="more-options" aria-expanded="false">${icon('menu')}<span>Muut</span><span class="more-chevron">${icon('chevron')}</span></button></div><div id="more-options" class="more-options" hidden>${sections.slice(1,-1).map(item).join('')}</div></nav>`;
}
const repository='https://github.com/savolai1/darts.bid';
function sourceView(){
 const tag='v'+VERSION;
 const versionURL=repository+'/tree/'+tag;
 const items=[
  ['code','Tarkastele lähdekoodia',versionURL],
  ['download','Lataa lähdekoodi (ZIP)',repository+'/archive/refs/tags/'+tag+'.zip'],
  ['history','Julkaistut versiot',repository+'/releases'],
  ['activity','Ilmoita ongelmasta',repository+'/issues'],
  ['code','Lisenssi',repository+'/blob/'+tag+'/LICENSE'],
 ];
 return `<section class="intro"><h1>Avoin lähdekoodi</h1><p>Darts.bid · <bdi>AGPL-3.0-only</bdi> · <bdi>${tag}</bdi></p></section><section class="panel source-panel">${items.map(([i,label,url])=>`<a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${icon(i)}<span>${label}</span>${icon('external')}</a>`).join('')}<p class="muted">Linkit avaavat GitHubin uuteen välilehteen. Internet-yhteys tarvitaan.</p></section>`;
}
function moreOpen(){return document.querySelector<HTMLElement>('#more-options')?.hidden===false;}
function moreMenu(open:boolean,focus=false){
 const panel=document.querySelector<HTMLElement>('#more-options'),toggle=document.querySelector<HTMLButtonElement>('.more-toggle');
 if(!panel||!toggle)return;
 panel.hidden=!open;toggle.setAttribute?.('aria-expanded',String(open));if(focus)toggle.focus?.();
}
function navigate(next:Screen,writeHistory=true){
 moreMenu(false);languageMenu(false);
 if(screen===next)return;closeCamera();
 if(screen==='game'&&setup)readSetup();
 if(screen==='online')online.exit();
 screen=next;profileMessage='';showInstall=false;
 if(writeHistory&&window.history&&route()!==next)window.history.pushState(null,'','#'+next);
 if(next==='online')online.enter();else render();if(next==='account'&&accountId)void account.sync();
 window.scrollTo?.(0,0);
 document.querySelector<HTMLElement>('#main-content')?.focus?.({preventScroll:true});
}
function profileOptions(){return archive.profiles.map(p=>`<option value="${esc(p.name)}"></option>`).join('');}
function profilesView(){return `<section class="intro"><h1>Pelaajat</h1><p>Tallennetut profiilit tällä laitteella. Selaindatan poistaminen poistaa myös profiilit ja historian.</p></section><form id="profile-form" class="panel profile-form"><label for="profile-name">Uusi pelaaja</label><input id="profile-name" name="name" maxlength="24" required placeholder="Pelaajan nimi"><button class="primary" type="submit">Lisää pelaaja</button></form>${archive.profiles.length?archive.profiles.map(p=>`<section class="panel profile-card"><div class="profile-head"><div><h2>${esc(p.name)}</h2><p class="muted">${archive.matches.filter(m=>m.profiles.includes(p.id)).length} tallennettua ottelua</p></div><button class="secondary" data-action="profile-stats" data-value="${esc(p.id)}">Tilastot</button></div><form id="rename-${esc(p.id)}" class="rename-form"><input type="hidden" name="id" value="${esc(p.id)}"><input name="name" aria-label="Pelaajan uusi nimi" maxlength="24" required value="${esc(p.name)}"><button type="submit" class="secondary">Tallenna nimi</button></form></section>`).join(''):'<p class="muted">Profiilit luodaan myös automaattisesti, kun aloitat pelin nimellä.</p>'}${profileMessage?`<p class="feedback" role="status">${esc(tr(profileMessage))}</p>`:''}`;}
function dateText(n:number){return new Date(n).toLocaleString(localeFor(lang),{dateStyle:'short',timeStyle:'short'});}
function selectProfile(value:string,all=false){return `<select name="${all?'history-filter':'stats-profile'}" aria-label="Pelaaja">${all?'<option value="">Kaikki pelaajat</option>':''}${archive.profiles.map(p=>`<option value="${esc(p.id)}" ${value===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`;}
function historyView(){const records=[...archive.matches].filter(m=>!historyFilter||m.profiles.includes(historyFilter)).sort((a,b)=>b.endedAt-a.endedAt);return `<section class="intro"><h1>Pelihistoria</h1><p>Valmistuneet ottelut ja harjoitukset.</p></section><div class="panel select-row"><span>Pelaaja</span>${selectProfile(historyFilter,true)}</div>${records.length?records.map(m=>{const s=recordSession(m);if(!s||s.winner===null)return '';const isPractice=practice(s.config.mode);const open=selectedRecord===m.id;return `<section class="panel archive-card"><div class="archive-head"><span class="eyebrow">${modeName(s.config)} · ${s.config.format==='sets'?'Setit':s.config.format==='legs'?'Legit':isPractice?'Harjoitus':'Yksi legi'}</span><small>${dateText(m.endedAt)}</small></div><h2>${isPractice?esc(s.config.names[0])+' · valmis':esc(s.config.names[s.winner])+' voitti'}</h2><p class="muted">${s.config.names.map(esc).join(' · ')}</p><button class="secondary" data-action="record" data-value="${esc(m.id)}">${open?'Piilota tulokset':'Näytä tulokset'}</button>${open?s.config.names.map((n,i)=>{const st=s.config.mode==='x01'?playerStats(s,i):null;const cr=s.config.mode==='cricket'?cricketStats(s,i):null;return `<div class="archive-result"><strong>${esc(n)}</strong><span>${st?`KA ${fmt(st.average)} · 180: ${st.max} · Paras lopetus ${st.checkout}`:cr?`MPR ${fmt(cr.mpr)} · Pisteet ${cr.points}`:s.current.mode==='clock'?`${s.current.hits.length} tikkaa`:s.current.mode==='score'?`${s.current.visits.reduce((a,b)=>a+b,0)} p`:'game' in s.current&&'roundHits' in s.current.game?String(s.current.game.players[i].points)+' p':''}</span>${!isPractice?`<small>Legit ${s.totalLegs[i]}${s.config.format==='sets'?` · Setit ${s.setWins[i]}`:''}</small>`:''}</div>`;}).join(''):''}</section>`;}).join(''):'<p class="muted">Ei vielä päättyneitä pelejä.</p>'}`;}
function trendChart(trend:{date:number;average:number}[]){const points=trend.slice(-20);if(!points.length)return '<p class="muted">Ei vielä X01-pelejä.</p>';const max=Math.max(60,Math.ceil(Math.max(...points.map(p=>p.average))/20)*20);const xy=(p:{average:number},i:number)=>[points.length===1?184:32+i*304/(points.length-1),150-p.average/max*120];return `<svg class="trend-svg" viewBox="0 0 360 180" role="img" aria-label="Kolmen tikan keskiarvon kehitys">${[0,.25,.5,.75,1].map(f=>`<line x1="32" y1="${150-f*120}" x2="336" y2="${150-f*120}" stroke="var(--line)"/><text x="26" y="${154-f*120}" fill="var(--muted)" font-size="10" text-anchor="end">${Math.round(max*f)}</text>`).join('')}<polyline fill="none" stroke="var(--green)" stroke-width="3" points="${points.map((p,i)=>xy(p,i).join(',')).join(' ')}"/>${points.map((p,i)=>`<circle cx="${xy(p,i)[0]}" cy="${xy(p,i)[1]}" r="3" fill="var(--green)"><title>${dateText(p.date)}: ${fmt(p.average)}</title></circle>`).join('')}<text x="32" y="170" font-size="10" fill="var(--muted)">${points.length>1?'Vanhin':''}</text><text x="336" y="170" font-size="10" fill="var(--muted)" text-anchor="end">Uusin</text></svg><p class="muted">Viimeiset ${points.length} X01-ottelua · uusin keskiarvo ${fmt(points.at(-1)!.average)}</p>`;}
function statisticsView(){const p=archive.profiles.find(p=>p.id===selectedProfile)??archive.profiles[0];if(!p)return '<section class="intro"><h1>Tilastot</h1><p>Luo pelaajaprofiili tai aloita peli nimellä.</p></section>';selectedProfile=p.id;return advancedStatistics(archive,p,extra.records,statsPeriod,selectProfile(p.id),esc,fmt,trendChart);}
function themeTitle(){return theme==='dark'?'Vaihda vaaleaan teemaan':'Vaihda tummaan teemaan';}
function toggleTheme(){
 theme=theme==='dark'?'light':'dark';
 try{localStorage.setItem('darts-pwa.theme',theme);}catch{}
 applyTheme();
 // Change only the root theme and button, never replace in-progress forms or the scoring UI.
 const button=document.querySelector<HTMLButtonElement>('.theme-tool');
 if(button){
  button.innerHTML=icon(theme==='dark'?'moon':'sun');
  button.setAttribute('aria-pressed',String(theme==='dark'));
  button.setAttribute('title',tr(themeTitle()));
 }
}
function header(){return `<header><a class="brand" href="#game" data-action="screen" data-value="game" aria-label="DARTS.bid – Peli"><img src="${assetPath('icons/icon-192.png')}" alt="" width="42" height="42"><div><div class="wordmark">DARTS<span>.bid</span></div><div class="sub">PISTELASKURI</div></div></a><div class="header-actions">
 <a class="header-tool account-tool ${screen==='account'?'selected':''}" href="#account" data-action="screen" data-value="account" ${screen==='account'?'aria-current="page"':''} aria-label="Oma tili" title="Oma tili">${icon('user')}${accountId?'<i class="account-dot"></i>':''}</a>
 <div class="language-picker"><button type="button" class="header-tool language-toggle" data-action="language" aria-label="Kieli" title="Kieli" aria-expanded="false" aria-controls="language-options">${icon('language')}</button>
 <div id="language-options" class="language-options" hidden>${languages.map(l=>`<a class="language-option" href="${languagePath(l.code)}${window.location.hash??''}" hreflang="${l.code}" data-action="choose-language" data-value="${l.code}" lang="${l.code}" aria-current="${lang===l.code?'page':'false'}"><span dir="auto">${protect(l.label,lang)}</span><span class="language-check" aria-hidden="true">${lang===l.code?'✓':''}</span></a>`).join('')}</div></div>
 <button type="button" class="header-tool theme-tool" data-action="theme" aria-pressed="${theme==='dark'}" aria-label="Tumma teema" title="${themeTitle()}">${icon(theme==='dark'?'moon':'sun')}</button>
 <button type="button" class="header-tool voice-tool" data-action="voice" aria-pressed="${voiceEnabled}" aria-label="${voiceEnabled?'Ääni päällä':'Ääni pois'}" title="${voiceEnabled?'Ääni päällä':'Ääni pois'}">${icon(voiceEnabled?'volume':'mute')}<span>${voiceEnabled?'Ääni päällä':'Ääni pois'}</span></button>
 <button type="button" class="header-tool install" data-action="install" aria-expanded="${showInstall}" aria-label="Asennus" title="Asennus">${icon('download')}<span>Asennus</span></button>
 </div></header>`;}
function languageMenu(open:boolean,focus=false){
 const panel=document.querySelector<HTMLElement>('#language-options');const toggle=document.querySelector<HTMLButtonElement>('.language-toggle');
 if(!panel||!toggle)return;panel.hidden=!open;toggle.setAttribute?.('aria-expanded',String(open));if(open)panel.querySelector?.('[aria-current="page"]')?.scrollIntoView?.({block:'nearest'});if(focus)toggle.focus?.();
}
function menuOpen(){return document.querySelector<HTMLElement>('#language-options')?.hidden===false;}
function renderKeepingForm(){
 if(screen==='game'&&setup)readSetup();
 const selector='main input, main select, main textarea';
 const controls=Array.from(document.querySelectorAll?.<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>(selector)??[]);
 const draft=controls.map(c=>({name:c.name,value:c.value,type:c.type,checked:'checked' in c?c.checked:false}));
 render();
 Array.from(document.querySelectorAll?.<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>(selector)??[]).forEach((c,i)=>{const d=draft[i];if(d&&d.name===c.name&&d.type===c.type){c.value=d.value;if('checked' in c)c.checked=d.checked;}});
}
function changeLanguage(next:Language,writeHistory=true){
 if(writeHistory&&appBase!=='./'&&window.location.pathname!==languagePath(next))window.history.pushState(null,'',localeURL(next));
 if(lang===next){languageMenu(false,true);return;}
 // Keep current inputs while switching the translated interface.
 lang=next;try{localStorage.setItem('darts-pwa.lang',lang);}catch{}
 updatePublicMetadata();renderKeepingForm();
 if(writeHistory)document.querySelector<HTMLButtonElement>('.language-toggle')?.focus?.();
}
function handleHistory(){
 const next=languageAt(window.location.pathname??'');
 if(next&&next!==lang)changeLanguage(next,false);
 navigate(route(),false);
}
function installPanel(){return showInstall?`<section class="panel install-panel"><h2>Asenna puhelimeen</h2><p><strong>Android:</strong> selaimen valikko → Asenna sovellus tai Lisää aloitusnäyttöön.</p><p><strong>iPhone:</strong> Safari → Jaa → Lisää Koti-valikkoon.</p>${installPrompt&&offlineReady?'<button class="primary" data-action="native-install">Asenna nyt</button>':''}<p class="muted">${offlineReady?'Offline-tuki on valmis.':'Odota, että alatunnisteessa lukee Offline-valmis ennen asennusta tai lentotilaa.'}</p><button class="link" data-action="install">Sulje ohje</button></section>`:'';}
function setupView(){const c=config;const solo=practice(c.mode);const bot=!!c.botLevel;const min=c.mode==='cricket'||c.mode==='killer'?2:1;
 return `<section class="intro"><div class="eyebrow">UUSI PELI</div><h1>Valmiina<br>heittämään?</h1></section><form id="setup-form" class="panel setup">
 <fieldset><legend>Pelimuoto</legend><div class="mode-grid">${([['x01','X01','101 / 301 / 501 / 701'],['cricket','Cricket','15–20 ja bull'],['clock','Kellokierros','1–20 ja bull · Around the World'],['score','Pisteharjoitus','10 heittovuoroa'],['shanghai','Shanghai','1–7'],['killer','Killer','2–8 pelaajaa'],['bob27','Bob’s 27','D1–D20 + Bull']] as const).map(([v,n,d])=>`<label class="choice mode-choice"><input type="radio" name="mode" value="${v}" ${c.mode===v?'checked':''}><span>${n}<small>${d}</small></span></label>`).join('')}</div></fieldset>
 ${c.mode==='x01'?`<fieldset><legend>Lähtöpisteet</legend><div class="segments four">${[101,301,501,701].map(n=>`<label class="choice"><input type="radio" name="start" value="${n}" ${c.start===n?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset><label class="toggle-row"><span><strong>Double out</strong><small>Viimeinen tikka on tupla tai sisempi bull.</small></span><input type="checkbox" name="doubleOut" ${c.doubleOut?'checked':''}></label>`:''}
 ${c.mode==='x01'?`<label class="select-row"><span>Tietokonevastustaja</span><select name="botLevel"><option value="0">Ei</option>${Array.from({length:10},(_,i)=>i+1).map(n=>`<option value="${n}" ${c.botLevel===n?'selected':''}>Taso ${n}</option>`).join('')}</select></label>`:''}
 ${c.mode==='cricket'?'<p class="muted">Sulje 15–20 ja bull kolmella merkillä. Suljetusta luvusta saat pisteitä, kun se on vastustajalla auki. Kaikki suljettu ja vähintään tasapisteet voittaa.</p>':''}
 ${isSpecial(c.mode)?'<p class="muted">'+specialRules[c.mode]+'</p>':''}
 <fieldset><legend>${solo?'Pelaaja':'Pelaajat'}</legend><div class="name-list">${c.names.map((name,i)=>bot&&i===1?`<div class="bot-name">Tietokone · taso ${c.botLevel}</div>`:`<div class="name-row"><span class="player-index">${i+1}</span><input type="text" name="player" list="saved-players" aria-label="Pelaaja ${i+1}" maxlength="24" required value="${esc(name)}" autocomplete="off"><button type="button" class="remove" data-action="remove" data-i="${i}" aria-label="Poista pelaaja ${i+1}" ${solo||bot||c.names.length<=min?'disabled':''}>×</button></div>`).join('')}</div><datalist id="saved-players">${profileOptions()}</datalist>${solo||bot?'':`<button type="button" class="secondary add" data-action="add" ${c.names.length>=8?'disabled':''}>+ Lisää pelaaja</button>`}</fieldset>
 ${!solo&&!isSpecial(c.mode)&&c.names.length>1?`<fieldset><legend>Ottelumuoto</legend><div class="segments">${([['single','Yksi legi'],['legs','Legit'],['sets','Setit']] as const).map(([v,n])=>`<label class="choice"><input type="radio" name="format" value="${v}" ${c.format===v?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>${c.format!=='single'?`<label class="select-row"><span>${c.format==='sets'?'Legivoittoja per setti':'Legivoittoja otteluun'}</span><select name="legs">${[1,2,3,4,5].map(n=>`<option value="${n}" ${c.legs===n?'selected':''}>${n}</option>`).join('')}</select></label>`:''}${c.format==='sets'?`<label class="select-row"><span>Settivoittoja otteluun</span><select name="sets">${[1,2,3,4,5].map(n=>`<option value="${n}" ${c.sets===n?'selected':''}>${n}</option>`).join('')}</select></label>`:''}${c.format!=='single'&&c.names.length===2?`<p class="muted">${c.format==='legs'?`Best of ${2*c.legs-1} legiä`:`Best of ${2*c.sets-1} settiä, Best of ${2*c.legs-1} legiä per setti`}</p>`:''}`:''}
 <button class="primary" type="submit">${solo?'Aloita harjoittelu':'Aloita peli'} <span aria-hidden="true">→</span></button>${session?'<button class="secondary" type="button" data-action="resume">Palaa nykyiseen peliin</button>':''}</form><p class="muted app-description">${protect(homeDescriptions[lang],lang)}</p>`;}
function readSetup(){const f=document.querySelector<HTMLFormElement>('#setup-form');if(!f)return;const d=new FormData(f);config={...config,mode:d.get('mode') as Mode,names:d.getAll('player').map(String),start:d.has('start')?Number(d.get('start')) as StartScore:config.start,doubleOut:d.has('start')?d.has('doubleOut'):config.doubleOut,format:(d.get('format')||'single') as Config['format'],legs:d.has('legs')?Number(d.get('legs')):config.legs,sets:d.has('sets')?Number(d.get('sets')):config.sets,botLevel:d.get('mode')==='x01'&&Number(d.get('botLevel'))>0?Number(d.get('botLevel')):undefined};if(config.botLevel){config.names=[config.names[0]||'Pelaaja 1',`Tietokone ${config.botLevel}`];}else if(practice(config.mode)){config.names=config.names.slice(0,1);config.format='single';}else if((config.mode==='cricket'||config.mode==='killer')&&config.names.length<2)config.names.push('Pelaaja 2');if(config.names.length===1||isSpecial(config.mode))config.format='single';}
function matchInfo(s:Session){const c=s.config;if(c.format==='single')return '';return `<section class="match-strip"><div><strong>${c.format==='sets'?`Setti ${s.setWins.reduce((a,b)=>a+b,0)+(s.legWins.some(n=>n>=c.legs)?0:1)} · `:''}Legi ${s.history.length+1}</strong><small>${c.format==='sets'?`Ensin ${c.sets} settiä · ${c.legs} legiä/setti`:`Ensin ${c.legs} legiä`}</small></div><div class="match-results">${c.names.map((name,i)=>`<span>${esc(name)} <b>${c.format==='sets'?`${s.setWins[i]} / ${s.legWins[i]}`:s.legWins[i]}</b></span>`).join('')}</div></section>`;}
function winPanel(s:Session){const w=legWinner(s.current);if(w===null)return '';const end=s.winner!==null;const isPractice=practice(s.config.mode);const setWon=s.config.format==='sets'&&s.legWins[w]>=s.config.legs;return `<section class="panel win"><div class="eyebrow">${isPractice?'HARJOITTELU VALMIS':end?'OTTELU PÄÄTTYI':setWon?'SETTI VOITETTU':'LEGI VOITETTU'}</div><h2>${esc(s.config.names[w])}${isPractice?' – hyvin heitetty!':' voitti!'}</h2><button class="primary" data-action="${end&&extra.link?.activeId===active?.id&&extra.link?'t-save':end?'rematch':'next'}">${end&&extra.link?.activeId===active?.id&&extra.link?'Tallenna turnaustulos':end?'Pelaa uudelleen':setWon?'Aloita seuraava setti':'Aloita seuraava legi'}</button></section>`;}
function keypad(){return `<div class="quick" aria-label="Pikapisteet">${[0,26,45,60,100,140,180].map(n=>`<button data-action="quick" data-value="${n}" ${pending?'disabled':''}>${n}</button>`).join('')}</div><div class="keypad" aria-label="Pistenäppäimistö">${['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k=>`<button class="${k==='C'||k==='⌫'?'function-key':''}" data-action="key" data-value="${k}" aria-label="${k==='C'?'Tyhjennä':k==='⌫'?'Poista numero':k}" ${pending?'disabled':''}>${k}</button>`).join('')}</div>`;}
function currentTurn(){const l=session?.current;return evaluateTurn(hits,l?.mode==='x01'?l.game.players[l.game.turn].remaining:null,l?.mode==='x01'&&l.game.doubleOut);}
function entryDisplay(){return inputMode!=='total'?(hits.length?String(currentTurn().points):'–'):(entry||'–');}
function entryModeToggle(){return `<div class="entry-mode" role="group" aria-label="Pisteiden syöttötapa"><button class="secondary ${inputMode==='darts'?'selected':''}" data-action="input-mode" data-value="darts" aria-pressed="${inputMode==='darts'}">Tikka kerrallaan</button><button class="secondary ${inputMode==='board'?'selected':''}" data-action="input-mode" data-value="board" aria-pressed="${inputMode==='board'}">Dartstaulu</button><button class="secondary ${inputMode==='total'?'selected':''}" data-action="input-mode" data-value="total" aria-pressed="${inputMode==='total'}">Vuoron summa</button><button class="secondary" data-action="camera" ${pending||currentTurn().status!=='open'?'disabled':''}>Kamera (beta)</button></div>`;}
function dartKeypad(){const t=currentTurn();const open=t.status==='open';return `<div class="dart-slots" aria-label="Vuoron tikat">${[0,1,2].map(i=>`<div class="dart-slot ${i===hits.length&&open?'next-dart':''}"><small>Tikka ${i+1}</small><strong>${hits[i]?dartLabel(hits[i]):'–'}</strong>${hits[i]?`<span>${hits[i].target*hits[i].mult} p</span>`:'<span>&nbsp;</span>'}</div>`).join('')}</div>${t.remaining!==null&&hits.length?`<div class="dart-preview ${t.status==='bust'?'bust-preview':''}" role="status">${t.status==='bust'?`Yliheitto · pisteet palautuvat ${t.remaining}${lang==='fi'?':een':''}`:t.status==='win'?'Lopetus onnistui!':`Jäljellä ${t.remaining} pistettä`}</div>`:''}${inputMode==='board'?`<div class="board-wrap">${boardSvg(open)}</div><p class="muted">Kosketa taulun osumakohtaa.</p>`:`<div class="dart-multipliers" role="group" aria-label="Tikan kerroin">${[1,2,3].map(n=>`<button class="secondary ${multiplier===n?'selected':''}" data-action="multiplier" data-value="${n}" aria-pressed="${multiplier===n}" ${open?'':'disabled'}>${['Single','Double','Triple'][n-1]}<small>×${n}</small></button>`).join('')}</div><div class="dart-numbers" aria-label="Taulun numerot">${Array.from({length:20},(_,i)=>i+1).map(n=>`<button class="secondary" data-action="dart" data-target="${n}" aria-label="${['Single','Double','Triple'][multiplier-1]} ${n}" ${open?'':'disabled'}>${n}</button>`).join('')}</div>`}<div class="dart-special">${[[0,0,'Ohi · 0'],[25,1,'25'],[25,2,'Bull · 50']].map(([n,m,label])=>`<button class="secondary" data-action="dart" data-target="${n}" data-value="${m}" ${open?'':'disabled'}>${label}</button>`).join('')}</div><div class="dart-corrections"><button class="secondary" data-action="undo-dart" ${hits.length?'':'disabled'}>↶ Peru tikka</button><button class="secondary" data-action="clear-darts" ${hits.length?'':'disabled'}>Tyhjennä</button></div>`;}
function scoringControls(g?:Game){if(inputMode!=='total'){const t=currentTurn();return `${entryModeToggle()}${dartKeypad()}<button class="primary submit" data-action="submit" ${t.status==='open'?'disabled':''}>${t.status==='bust'?'Kirjaa yliheitto':t.status==='win'?'Hyväksy lopetus':'Hyväksy pisteet'} <span>↵</span></button>`;}
return `${entryModeToggle()}${keypad()}${pending&&g?`<div class="confirm"><strong>${g.doubleOut?'Oliko viimeinen tikka tupla (tai sisempi bull)?':'Montako tikkaa käytit lopetukseen?'}</strong><p class="muted">${g.doubleOut?'Jos kyllä, valitse lopetukseen käytetty tikkamäärä.':'Valitse lopetukseen käytetty tikkamäärä.'}</p><div class="segments">${finishCounts(Number(entry),g.doubleOut).map(n=>`<button class="primary" data-action="finish" data-value="${n}">${n} ${n===1?'tikka':'tikkaa'}</button>`).join('')}</div>${g.doubleOut?'<button class="secondary" data-action="not-double">Ei tuplaa – yliheitto</button>':''}<button class="link" data-action="cancel">Peru vahvistus</button></div>`:`<button class="primary submit" data-action="submit" ${entry===''?'disabled':''}>Hyväksy pisteet <span>↵</span></button>`}`;}
function checkout(g:Game){const t=inputMode!=='total'?currentTurn():null;if(t&&t.status!=='open')return '';const remaining=t?.remaining??g.players[g.turn].remaining;const routes=checkoutRoutes(remaining,g.doubleOut,2,inputMode!=='total'?3-hits.length:3);if(!routes.length)return '';return `<section class="checkout"><div><span class="eyebrow">LOPETUSHEITTO</span><small>${g.doubleOut?'Double out':'Straight out'}</small></div>${routes.map(r=>`<div class="route">${r.map(d=>`<span>${d.label}</span>`).join('<b>→</b>')}</div>`).join('')}</section>`;}
function x01View(s:Session,g:Game){return `<section class="score-grid" aria-label="Pelaajien pisteet">${g.players.map((p,i)=>{const st=playerStats(s,i);return `<article class="score ${g.winner===i?'winning':g.winner===null&&g.turn===i?'active':''}"><div class="score-line"><span class="score-name">${esc(p.name)}</span><span class="indicator">${g.winner===i?'Voittaja':g.winner===null&&g.turn===i?'Vuorossa':''}</span></div><div class="remaining">${p.remaining}</div><div class="score-foot">KA ${fmt(st.average)} · ${g.visits.filter(v=>v.player===i).length} vuoroa</div></article>`;}).join('')}</section>${g.winner!==null?winPanel(s):`${s.config.botLevel&&g.turn===1?`<section class="panel bot-turn"><h2>Tietokoneen vuoro</h2><p class="muted">Taso ${s.config.botLevel} · ${botPaused?'Vuoro odottaa':'Tietokone heittää automaattisesti'}</p><button class="primary" data-action="bot-throw">${botPaused?'Heitä tietokoneen vuoro':'Heitä nyt'}</button></section>`:`${checkout(g)}<section class="panel scoring"><div class="entry-top"><div><label for="entry-display">Heittovuoron pisteet</label><div class="current-name">${esc(g.players[g.turn].name)}</div></div><output id="entry-display" aria-live="polite">${entryDisplay()}</output></div>${scoringControls(g)}</section>`}`}<section class="history"><h2>Viimeisimmät vuorot</h2>${g.visits.slice(-4).reverse().map(v=>`<div class="history-row"><span>${esc(g.players[v.player].name)}</span><span class="history-points">${v.bust?'Yliheitto ('+v.points+')':v.points+' p'}</span><span class="muted">${v.after} jäljellä</span></div>`).join('')||'<p class="muted">Ei vielä heittovuoroja.</p>'}</section>`;}
function cricketView(s:Session,g:Cricket){return `<section class="panel cricket-panel"><div class="cricket-scroll"><table class="cricket-board"><thead><tr><th>Taulu</th>${g.players.map((p,i)=>`<th class="${i===g.turn&&g.winner===null?'current':''}">${esc(p.name)}<b>${p.points}</b></th>`).join('')}</tr></thead><tbody>${targets.map((t,j)=>`<tr><th>${t===25?'Bull':t}</th>${g.players.map(p=>`<td class="${p.marks[j]===3?'closed':''}" aria-label="${p.marks[j]} merkkiä">${['–','/','×','⊗'][p.marks[j]]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>${g.winner!==null?winPanel(s):`<section class="panel scoring"><div class="entry-top"><div><span class="muted">${g.dart+1}. tikka / 3</span><div class="current-name">${esc(g.players[g.turn].name)}</div></div></div><div class="cricket-hit-grid">${targets.map(t=>`<div class="hit-row"><strong>${t===25?'Bull':t}</strong>${Array.from({length:t===25?2:3},(_,i)=>`<button class="secondary" data-action="cricket" data-target="${t}" data-value="${i+1}" aria-label="${t===25?'Bull':t}, ${i+1} merkkiä">${['S','D','T'][i]}</button>`).join('')}</div>`).join('')}</div><button class="secondary" data-action="cricket" data-target="0" data-value="0">Ohi / 0</button></section>`}`;}
function practiceView(s:Session){const l=s.current;if(l.mode==='clock'){const hits=l.hits.filter(Boolean).length;return `<section class="panel practice"><span class="muted">${hits} / 21 kohdetta · ${l.hits.length} tikkaa</span><progress max="21" value="${hits}"></progress><h2>${hits===21?'Valmis':`Tähtää: ${hits===20?'Bull':hits+1}`}</h2><p class="muted">Yksi osuma mihin tahansa valitun luvun sektoriin riittää. Bullissa kelpaa sisempi tai ulompi.</p>${hits===21?winPanel(s):'<div class="practice-actions"><button class="primary" data-action="clock" data-value="hit">Osui</button><button class="secondary" data-action="clock" data-value="miss">Ohi</button></div>'}</section>`;}
 if(l.mode!=='score')return '';const total=l.visits.reduce((a,b)=>a+b,0);return `<section class="panel practice"><span class="muted">${l.visits.length} / 10 vuoroa</span><progress max="10" value="${l.visits.length}"></progress><h2>${total} pistettä</h2><p>KA ${fmt(l.visits.length?total/l.visits.length:0)} · Paras ${Math.max(0,...l.visits)}</p></section>${l.visits.length===10?winPanel(s):`<section class="panel scoring"><div class="entry-top"><label>Heittovuoron pisteet</label><output id="entry-display" aria-live="polite">${entryDisplay()}</output></div>${scoringControls()}</section>`}`;}
function statView(s:Session){if(practice(s.config.mode)||isSpecial(s.config.mode))return '';return `<section class="panel stats"><button class="link stats-toggle" data-action="stats" aria-expanded="${showStats}">Ottelutilastot <span>${showStats?'−':'+'}</span></button>${showStats?s.config.names.map((name,i)=>{if(s.config.mode==='cricket'){const st=cricketStats(s,i);return `<div class="stat-player"><h2>${esc(name)}</h2><div class="stat-grid">${[['MPR',fmt(st.mpr)],['Merkit',st.marks],['Tikat',st.darts],['Pisteet',st.points]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div></div>`;}const st=playerStats(s,i);return `<div class="stat-player"><h2>${esc(name)}</h2><div class="stat-grid">${[['3 tikan KA',fmt(st.average)],['Paras vuoro',st.best],['100+',st.hundred],['140+',st.oneforty],['180',st.max],['Paras lopetus',st.checkout],['Tikat',st.darts],['Yliheitot',st.busts]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div></div>`;}).join('')+`<p class="muted">${s.config.mode==='cricket'?'MPR = merkit per 3 tikkaa (sulkevat ja pisteitä tuottavat osumat).':'Tilastot koko ottelusta. Normaalit vuorot ja yliheitot 3 tikkaa; lopetuksessa valittu tikkamäärä. 100+ ja 140+ sisältävät myös suuremmat tulokset.'}</p>`:''}</section>`;}
function playView(s:Session){const l=s.current;return `<section class="game-top"><div><div class="eyebrow">${s.config.mode==='x01'?`X01 / ${s.config.doubleOut?'DOUBLE OUT':'STRAIGHT OUT'}`:practice(s.config.mode)?'HARJOITTELU':isSpecial(s.config.mode)?specialNames[s.config.mode]:'CRICKET'}</div><h1 class="game-title">${modeName(s.config)}</h1></div><button class="secondary compact" data-action="setup">Uusi peli</button></section>${matchInfo(s)}${l.mode==='x01'?x01View(s,l.game):l.mode==='cricket'?cricketView(s,l.game):'game' in l?specialView(l.game as SpecialGame,s.config.names,esc,winPanel(s)):practiceView(s)}<div id="feedback" role="status" class="feedback">${esc(tr(message))}</div><button class="secondary" data-action="undo" ${!s.events.length||extra.locked.includes(active?.id??'')?'disabled':''}>↶ Peru edellinen tapahtuma</button>${statView(s)}`;}
function render(){app.innerHTML=localizeMarkup(`${header()}${nav()}<main id="main-content" tabindex="-1">${installPanel()}${screen==='profiles'?profilesView():screen==='history'?historyView():screen==='statistics'?statisticsView():screen==='training'?trainingView(extra,archive,esc,trainingSetup,dateText):screen==='tournaments'?tournamentsView(extra,tournamentSelected,esc):screen==='source'?sourceView():screen==='account'?accountView(account,archive,guestArchive().profiles.length,esc):screen==='online'?onlineView(online,esc,fmt,archive.matches.some(m=>m.id==='online-'+online.room?.code)):setup?setupView():playView(session!)}</main><footer><span>v${VERSION} · ${accountId?'Tilin paikallinen kopio':'Paikallinen peli'}</span><a class="footer-source" href="${repository}" target="_blank" rel="noopener noreferrer">${icon('code')}<span>GitHub</span></a><a class="about-link" href="${languagePath(lang)}about/" target="_blank" rel="noopener">${protect(aboutLabels[lang],lang)}</a><span id="offline-state">${offlineReady?'● Offline-valmis':offlineState}</span></footer>${storageWarning?'<p class="warning" role="alert">Paikallista tallennusta ei voitu lukea tai käyttää. Peli saattaa kadota sivun sulkeutuessa.</p>':''}`,lang);if(document.documentElement){document.documentElement.lang=lang;document.documentElement.setAttribute('dir',directionFor(lang));}document.title=screen==='game'?homeTitle(lang):'Darts.bid – '+tr(sections.find(([v])=>v===screen)![1]);scheduleBot();}
function resetInput(){entry='';hits=[];multiplier=1;pending=false;message='';}
function botReady(){return screen==='game'&&!setup&&!!session?.config.botLevel&&session.current.mode==='x01'&&session.current.game.turn===1&&session.current.game.winner===null;}
function runBot(){if(!botReady()||!session||session.current.mode!=='x01')return;botPaused=false;const g=session.current.game;action({type:'x01-darts',hits:botVisit(g.players[1].remaining,g.doubleOut,session.config.botLevel!)});}
function scheduleBot(){if(typeof window.setTimeout!=='function')return;if(botTimer!==undefined){window.clearTimeout(botTimer);botTimer=undefined;}if(botReady()&&!botPaused)botTimer=window.setTimeout(()=>{botTimer=undefined;if(voiceEnabled&&voiceWaitMs()>100){scheduleBot();return;}runBot();},Math.max(750,voiceEnabled?voiceWaitMs()+120:0));}
function action(e:GameEvent){if(!session)return;try{session=applyEvent(session,e);if(voiceEnabled){const l=session.current;if((e.type==='x01'||e.type==='x01-darts')&&l.mode==='x01'){const v=l.game.visits.at(-1);if(v)void announceScore(v.points,v.bust,lang);}else if((e.type==='score'||e.type==='score-darts')&&l.mode==='score')void announceScore(l.visits.at(-1)??0,false,lang);}botPaused=false;resetInput();persist();render();}catch(err){message=err instanceof Error?err.message:'Virheellinen heitto.';render();}}
function inputKey(k:string){if(inputMode!=='total'||setup||!session||legWinner(session.current)!==null||pending)return;if(session.current.mode!=='x01'&&session.current.mode!=='score')return;message='';if(k==='C')entry='';else if(k==='⌫')entry=entry.slice(0,-1);else if(entry.length<3)entry=entry==='0'?k:entry+k;document.querySelector('#entry-display')!.textContent=entry||'–';document.querySelector('#feedback')!.textContent='';const submit=document.querySelector<HTMLButtonElement>('[data-action="submit"]');if(submit)submit.disabled=entry==='';}
function submit(){if(!session||pending||(session.config.botLevel&&session.current.mode==='x01'&&session.current.game.turn===1))return;
 if(inputMode!=='total'){
  const t=currentTurn();if(t.status==='open')return;const l=session.current;
  if(l.mode==='x01')action({type:'x01-darts',hits:hits.map(h=>({...h}))});else if(l.mode==='score')action({type:'score-darts',hits:hits.map(h=>({...h}))});
  if(t.status==='bust'){message='Yliheitto – pisteet palautettiin.';render();}return;
 }
 if(entry==='')return;const points=Number(entry);const l=session.current;if(!validVisitTotal(points)){message='Mahdoton pistemäärä. Syötä kolmen tikan yhteispisteet (0–180).';render();return;}if(l.mode==='score'){action({type:'score',points});return;}if(l.mode!=='x01')return;const decision=decide(l.game,points);if(decision==='confirm'||decision==='win'){pending=true;message='';render();return;}if(decision==='invalid')return;action({type:'x01',points});if(decision==='bust'){message='Yliheitto – pisteet palautettiin.';render();}}
app.addEventListener('input',e=>{const target=e.target as HTMLInputElement;if(screen==='online'&&target.name==='total')online.total=target.value;});
app.addEventListener('change',e=>{const target=e.target as HTMLInputElement;if(target.name==='tournament-select'){tournamentSelected=target.value;render();return;}if(target.name==='history-filter'){historyFilter=target.value;selectedRecord='';render();return;}if(target.name==='stats-period'){const n=Number(target.value);statsPeriod=[0,7,30,90,365].includes(n)?n:0;render();return;}if(target.name==='stats-profile'){selectedProfile=target.value;render();return;}if(screen==='game'&&setup&&['mode','format','botLevel'].includes(target.name)){readSetup();render();}});
app.addEventListener('submit',e=>{const form=e.target as HTMLFormElement;if(form.id==='account-login'){e.preventDefault();const d=new FormData(form);void account.login(String(d.get('key')??''));return;}if(form.id.startsWith('online-')){e.preventDefault();const d=new FormData(form);if(voiceEnabled)prepareVoice();if(form.id==='online-create')void online.create(d);else if(form.id==='online-join')void online.join(d);else if(form.id==='online-total')online.submitTotal(String(d.get('total')??''));return;}if(form.id==='train-form'||form.id==='tournament-form'||form.id.startsWith('fixture-')){e.preventDefault();const d=new FormData(form);try{if(form.id==='train-form'){if(extra.drill&&!drillState(extra.drill).done&&extra.drill.events.length&&!confirm(tr('Korvataanko kesken oleva harjoitus?')))return;beginDrill(extra,archive,String(d.get('player')),String(d.get('program')) as Program);trainingSetup=false;persist();}else if(form.id==='tournament-form'){tournamentSelected=beginTournament(extra,d).id;}else{const t=extra.tournaments.find(t=>t.id===tournamentSelected)!;const id=form.id.slice(8);if(extra.link?.tournamentId===t.id&&extra.link.fixtureId===id&&extra.link.activeId===active?.id)throw Error('Pelaa keskeneräinen ottelu loppuun tai aloita muu peli.');saveFixture(extra,t,id,Number(d.get('a')),Number(d.get('b')));}persistExtra();render();}catch(err){alert(tr(err instanceof Error?err.message:'Virheelliset asetukset.'));}return;}if(form.id==='profile-form'||form.id.startsWith('rename-')){e.preventDefault();const d=new FormData(form);try{if(form.id==='profile-form')createProfile(archive,String(d.get('name')??''));else renameProfile(archive,String(d.get('id')??''),String(d.get('name')??''));profileMessage='Tallennettu.';persist();render();}catch(err){profileMessage=err instanceof Error?err.message:'Tallennus epäonnistui';render();}return;}if(form.id!=='setup-form')return;e.preventDefault();readSetup();try{const next=newSession(config);const humans=config.botLevel?config.names.slice(0,1):config.names;if(new Set(humans.map(n=>n.trim().toLocaleLowerCase('fi'))).size!==humans.length)throw Error('Käytä pelaajille eri nimiä, jotta tilastot pysyvät erillään.');if(session&&session.winner===null&&session.events.length&&!confirm(tr('Haluatko korvata kesken olevan pelin?')))return;if(extra.link&&session?.winner!==null&&!confirm(tr('Korvataanko tallentamaton turnaustulos?')))return;session=next;extra.link=null;persistExtra();botPaused=false;active=beginMatch(archive,session.config);setup=false;screen='game';resetInput();showStats=false;persist();render();}catch(err){alert(tr(err instanceof Error?err.message:'Virheelliset asetukset.'));}});
app.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');if(!b||b.disabled)return;if(voiceEnabled)prepareVoice();const v=b.dataset.value!;switch(b.dataset.action){
 case 'screen':if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)break;e.preventDefault?.();if(isScreen(v)){languageMenu(false);navigate(v);}break;
 case 'account-create':void account.create();break;
 case 'account-copy':void account.copy();break;
 case 'account-ack':try{account.acknowledge();}catch{alert(tr('Paikallinen tallennus epäonnistui.'));}break;
 case 'account-sync':void account.sync();break;
 case 'account-device':if(confirm(tr('Korvataanko pilven tiedot tämän laitteen tiedoilla?')))void account.resolve('device');break;
 case 'account-cloud':if(confirm(tr('Korvataanko laitteen tiedot pilven tiedoilla?')))void account.resolve('cloud');break;
 case 'account-import':if(accountId&&!archive.profiles.length&&!archive.matches.length&&!session&&!extra.drill&&!extra.records.length){if(confirm(tr('Kopioidaanko vierastiedot tilille?'))){archive=guestArchive();persist();render();}}break;
 case 'account-backup':if(accountId&&confirm(tr('Palautetaanko varmuuskopion historia laitteelle?'))){try{const b=decodeStore(localStorage.getItem(scopedKey('darts-pwa.cloud-backup.v7',accountId))??'');if(!b||b.archive.matches.some(m=>recordSession(m)?.winner==null))throw Error();applyCloud(b.archive);account.message='Varmuuskopio palautettu.';account.conflict=false;render();}catch{alert(tr('Varmuuskopion palautus epäonnistui.'));}}break;
 case 'account-logout':if(confirm(tr('Kirjaudutaanko ulos?')))void account.logout();break;
 case 'account-delete':if(confirm(tr('Poistetaanko tili ja pilvitiedot pysyvästi?')))void account.delete();break;
 case 'online-start':void online.action({type:'start'});break;
 case 'online-next':void online.action({type:'next'});break;
 case 'online-undo':if(confirm(tr('Perutaanko edellinen yhteinen tapahtuma?')))void online.action({type:'undo'});break;
 case 'online-close':if(confirm(tr('Suljetaanko huone kaikilta pelaajilta?')))void online.action({type:'close'});break;
 case 'online-kick':if(confirm(tr('Poistetaanko pelaaja huoneesta?')))void online.action({type:'kick',id:v});break;
 case 'online-forget':if(confirm(tr('Poistutaanko huoneesta? Tämän laitteen paluuavain poistetaan.')))online.forget();break;
 case 'online-reconnect':online.reconnect();break;
 case 'online-copy':if(online.credentials){if(navigator.clipboard?.writeText){void navigator.clipboard.writeText(online.credentials.code).then(()=>{online.error='Huonekoodi kopioitu.';render();}).catch(()=>{online.error='Kopioi yllä näkyvä huonekoodi.';render();});}else{online.error='Kopioi yllä näkyvä huonekoodi.';render();}}break;
 case 'online-mode':online.setMode(v);break;
 case 'online-mult':online.chooseMult(Number(v));break;
 case 'online-dart':online.dart(Number(b.dataset.target),b.dataset.value===undefined?online.mult:Number(v));break;
 case 'online-undo-dart':online.undoDart();break;
 case 'online-clear':online.clear();break;
 case 'online-submit':online.submitDarts();break;
 case 'online-finish':online.finish(Number(v));break;
 case 'online-not-double':online.finish(3,true);break;
 case 'online-save':{const r=online.room;if(r?.session&&r.session.winner!==null){const id='online-'+r.code;if(!archive.matches.some(m=>m.id===id)){const rec=beginMatch(archive,r.session.config,r.createdAt,id);syncMatch(archive,rec,r.session);persist();render();}}break;}
 case 'more':{const open=!moreOpen();languageMenu(false);moreMenu(open);break;}
 case 'language':{const open=!menuOpen();moreMenu(false);languageMenu(open);break;}
 case 'choose-language':if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)break;e.preventDefault?.();if(isLanguage(v))changeLanguage(v);break;
 case 'theme':languageMenu(false);moreMenu(false);toggleTheme();break;
 case 'voice':voiceEnabled=!voiceEnabled;try{localStorage.setItem('darts-pwa.voice',voiceEnabled?'1':'0');}catch{}if(voiceEnabled){prepareVoice();void announceScore(0,false,lang);}else stopVoice();renderKeepingForm();document.querySelector<HTMLButtonElement>('.voice-tool')?.focus?.();break;
 case 'train-new':trainingSetup=true;render();break;
 case 'train-resume':trainingSetup=false;render();break;
 case 'train-dart':try{changeDrill(extra,{target:Number(b.dataset.target),mult:Number(v)});persistExtra();render();}catch{}break;
 case 'train-undo':changeDrill(extra);persistExtra();render();break;
 case 't-play':{const t=extra.tournaments.find(t=>t.id===tournamentSelected);const f=t&&tournamentView(t).fixtures.find(f=>f.id===v);if(!t||!f?.ready||f.result||f.a===null||f.b===null)break;if(extra.link?.tournamentId===t.id&&extra.link.fixtureId===v&&extra.link.activeId===active?.id){setup=false;navigate('game');break;}if(session&&session.winner===null&&session.events.length&&!confirm(tr('Haluatko korvata kesken olevan pelin?')))break;if(extra.link&&session?.winner!==null&&!confirm(tr('Korvataanko tallentamaton turnaustulos?')))break;config={...defaults(),start:t.start,names:[t.players[f.a],t.players[f.b]],format:t.firstTo===1?'single':'legs',legs:t.firstTo};session=newSession(config);active=beginMatch(archive,session.config);extra.link={tournamentId:t.id,fixtureId:v,activeId:active.id};setup=false;botPaused=false;resetInput();persist();persistExtra();navigate('game');break;}
 case 't-save':{const link=extra.link;if(!link||link.activeId!==active?.id||!session||session.winner===null)break;const t=extra.tournaments.find(t=>t.id===link.tournamentId);if(!t)break;try{saveFixture(extra,t,link.fixtureId,session.totalLegs[0],session.totalLegs[1]);extra.locked.push(link.activeId);extra.link=null;tournamentSelected=t.id;persistExtra();navigate('tournaments');}catch(err){alert(tr(err instanceof Error?err.message:'Virheellinen ottelutulos.'));}break;}
 case 'profile-stats':selectedProfile=v;navigate('statistics');break;
 case 'record':selectedRecord=selectedRecord===v?'':v;render();break;
 case 'bot-throw':runBot();break;
 case 'install':showInstall=!showInstall;renderKeepingForm();document.querySelector<HTMLButtonElement>('.header-tool.install')?.focus?.();break;
 case 'native-install':if(setup)readSetup();void installPrompt?.prompt();installPrompt=null;render();break;
 case 'add':readSetup();if(config.names.length<8)config.names.push('Pelaaja '+(config.names.length+1));render();break;
 case 'remove':readSetup();if(config.names.length>(config.mode==='cricket'||config.mode==='killer'?2:1))config.names.splice(Number(b.dataset.i),1);if(config.names.length===1)config.format='single';render();break;
 case 'setup':if(session)config={...session.config,names:[...session.config.names]};setup=true;resetInput();render();break;
 case 'resume':setup=false;resetInput();render();break;
 case 'input-mode':if(v==='darts'||v==='board'||v==='total'){if(v!==inputMode){if((hits.length||entry!=='')&&!confirm(tr('Vaihdetaanko syöttötapaa? Kirjaamaton vuoro tyhjennetään.')))break;inputMode=v;resetInput();try{localStorage.setItem('darts-pwa.input',v);}catch{}render();}}break;
 case 'multiplier':if(inputMode!=='total'&&currentTurn().status==='open'&&[1,2,3].includes(Number(v))){multiplier=Number(v);render();}break;
 case 'dart':if(inputMode!=='total'&&currentTurn().status==='open'){const h={target:Number(b.dataset.target),mult:b.dataset.value===undefined?multiplier:Number(v)};try{evaluateTurn([...hits,h],session?.current.mode==='x01'?session.current.game.players[session.current.game.turn].remaining:null,session?.current.mode==='x01'&&session.current.game.doubleOut);hits=[...hits,h];multiplier=1;message='';render();}catch{} }break;
 case 'undo-dart':hits=hits.slice(0,-1);multiplier=1;message='';render();break;
 case 'clear-darts':hits=[];multiplier=1;message='';render();break;
 case 'quick':if(inputMode==='total'){entry=v;message='';render();}break;case 'key':inputKey(v);break;case 'submit':submit();break;
 case 'finish':if(pending)action({type:'x01',points:Number(entry),finish:'double',darts:Number(v)});break;
 case 'not-double':if(pending){action({type:'x01',points:Number(entry),finish:'not-double'});message='Yliheitto – pisteet palautettiin.';render();}break;
 case 'cancel':pending=false;render();break;
 case 'camera':{if(screen!=='game'||setup||!session||pending||currentTurn().status!=='open'||!['x01','score'].includes(session.current.mode)||botReady())break;
  if(inputMode==='total'){if(entry&&!confirm(tr('Vaihdetaanko syöttötapaa? Kirjaamaton vuoro tyhjennetään.')))break;inputMode='board';resetInput();render();}
  const opened=session;void openCamera(lang,h=>{if(screen!=='game'||setup||session!==opened||inputMode==='total'||currentTurn().status!=='open')return false;
   try{evaluateTurn([...hits,h],session.current.mode==='x01'?session.current.game.players[session.current.game.turn].remaining:null,session.current.mode==='x01'&&session.current.game.doubleOut);hits=[...hits,h];multiplier=1;message='';render();return currentTurn().status==='open';}catch{return false;}
  });break;}
 case 'special-dart':if(session&&isSpecial(session.current.mode))action({type:'special-dart',hit:{target:Number(b.dataset.target),mult:Number(v)}});break;
 case 'cricket':action({type:'cricket',hit:{target:Number(b.dataset.target),mult:Number(v)}});break;
 case 'clock':action({type:'clock',hit:v==='hit'});break;
 case 'next':action({type:'next'});break;
 case 'undo':if(session&&!extra.locked.includes(active?.id??'')){session=undoEvent(session);botPaused=true;resetInput();message='Edellinen tapahtuma peruttu.';persist();render();}break;
 case 'rematch':if(session){extra.link=null;persistExtra();session=newSession(session.config);botPaused=false;active=beginMatch(archive,session.config);resetInput();persist();render();}break;
 case 'stats':showStats=!showStats;render();break;
 }});
function closeOutside(e:Event){const target=e.target as HTMLElement;if(menuOpen()&&!target.closest('.language-picker'))languageMenu(false);if(moreOpen()&&!target.closest('.app-nav'))moreMenu(false);}
document.addEventListener('focusin',closeOutside);
document.addEventListener('click',closeOutside);
window.addEventListener('popstate',handleHistory);
window.addEventListener('hashchange',handleHistory);
document.addEventListener('keydown',e=>{if(menuOpen()||moreOpen()){if(e.key==='Escape'){e.preventDefault();if(menuOpen())languageMenu(false,true);else moreMenu(false,true);}return;}if((e.target as HTMLElement)?.closest?.('input,textarea,select,header,nav'))return;if(screen==='online'&&(e.key==='Enter'||e.key===' ')&&document.activeElement?.matches('svg [data-action="online-dart"]')){e.preventDefault();document.activeElement.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(screen==='training'&&(e.key==='Enter'||e.key===' ')&&document.activeElement?.matches('svg [data-action="train-dart"]')){e.preventDefault();document.activeElement.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(screen==='game'&&!setup&&session&&isSpecial(session.current.mode)&&(e.key==='Enter'||e.key===' ')&&document.activeElement?.matches('svg [data-action="special-dart"]')){e.preventDefault();document.activeElement.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(screen!=='game'||setup||!session||legWinner(session.current)!==null||pending||(session.config.botLevel&&session.current.mode==='x01'&&session.current.game.turn===1)||e.ctrlKey||e.altKey||e.metaKey||!['x01','score'].includes(session.current.mode))return;if(inputMode==='board'&&(e.key==='Enter'||e.key===' ')&&document.activeElement?.matches('svg [data-action="dart"]')){e.preventDefault();document.activeElement.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(inputMode!=='total'){if(e.key==='Escape'){e.preventDefault();hits=[];multiplier=1;render();}else if(e.key==='Backspace'){e.preventDefault();hits=hits.slice(0,-1);multiplier=1;render();}else if(e.key==='Enter'&&(document.activeElement===document.body||document.activeElement?.id==='main-content')){e.preventDefault();submit();}return;}if(/^[0-9]$/.test(e.key)){e.preventDefault();inputKey(e.key);}else if(e.key==='Backspace'){e.preventDefault();inputKey('⌫');}else if(e.key==='Escape'){e.preventDefault();inputKey('C');}else if(e.key==='Enter'&&((document.activeElement===document.body||document.activeElement?.id==='main-content')||document.activeElement?.matches('[data-action="key"],[data-action="quick"]'))){e.preventDefault();submit();}});
window.addEventListener('pagehide',closeCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeCamera();});
window.addEventListener('offline',()=>online.networkLost());
window.addEventListener('online',()=>{if(screen==='online')online.reconnect();});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e as typeof installPrompt;if(showInstall){if(screen==='game'&&setup)readSetup();render();}});
if(screen==='online')online.enter();else render();if(screen==='account'&&accountId)void account.sync();
function setOfflineStatus(ready:boolean, state:string) {
  offlineReady=ready;offlineState=state;
  const status=document.querySelector('#offline-state');
  if(status)status.textContent=tr(ready?'● Offline-valmis':state);
  if(showInstall){if(screen==='game'&&setup)readSetup();render();}
}
function verifyOffline() {
  const worker=navigator.serviceWorker.controller;
  if(!worker){setOfflineStatus(false,'Offline: odota valmistumista');return;}
  const channel=new MessageChannel();
  const timeout=window.setTimeout(()=>{channel.port1.close();setOfflineStatus(false,'Offline: ei vahvistettu');},5000);
  channel.port1.onmessage=e=>{
    clearTimeout(timeout);channel.port1.close();
    if(worker!==navigator.serviceWorker.controller)return;
    const current=e.data?.version===VERSION;
    setOfflineStatus(current&&e.data?.ready===true,current?'Offline: välimuisti puuttuu':'Offline: avaa sovellus uudelleen');
  };
  worker.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);
}
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.addEventListener('controllerchange',verifyOffline);
  navigator.serviceWorker.register(assetPath('sw.js'),{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(verifyOffline)
    .catch(()=>{if(navigator.serviceWorker.controller)verifyOffline();else setOfflineStatus(false,'Offline ei käytössä');});
  window.addEventListener('pageshow',()=>{if(navigator.serviceWorker.controller)verifyOffline();});
} else {setOfflineStatus(false,'Offline ei käytössä');}
