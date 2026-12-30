import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {languages,translate} from '../src/i18n.ts';
import {homeDescriptions,finnishHomeTitle,englishHomeTitle,aboutLabels} from '../src/seo.ts';
const dir=new URL('../dist/assets/',import.meta.url);
const js=await readFile(new URL((await readdir(dir)).find(f=>f.endsWith('.js'))!,dir),'utf8');
// A small DOM facade exercises the built bundle's event handlers and rendered HTML.
// This is not a real browser or a visual test.
function mount(initial:Record<string,string>={},transport:Record<string,unknown>={},startPath='/',basePath='/'){
 const timers=new Map<number,Function>();let timerId=0;
 const handlers=new Map<string,Function>();const windowHandlers=new Map<string,Function>();const documentHandlers=new Map<string,Function>();let current=new URL(startPath,'https://darts.bid');let routeIndex=0;const routes=[current.href];const data=new Map(Object.entries(initial));const nodes=new Map<string,any>();
 const app={innerHTML:'',addEventListener:(type:string,handler:Function)=>handlers.set(type,handler)};
 let form:Record<string,string|string[]>={mode:'x01',start:'501',doubleOut:'on',player:['A','B'],format:'single'};
 const rootAttrs=new Map<string,string>();
 nodes.set('link[rel="manifest"]',{href:'https://darts.bid'+basePath+'manifest.webmanifest',setAttribute(){}});
 const document={title:'',documentElement:{lang:'fi',setAttribute:(k:string,v:string)=>rootAttrs.set(k,v)},createElement:()=>({relList:{supports:()=>true}}),querySelector:(id:string)=>{if(id==='#app')return app;if(id==='#setup-form')return {id:'setup-form'};if(!nodes.has(id))nodes.set(id,{textContent:'',disabled:false,hidden:true,setAttribute:(k:string,v:string)=>nodes.get(id)[k]=v,focus:()=>{}});return nodes.get(id);},addEventListener:(type:string,handler:Function)=>documentHandlers.set(type,handler)};
 const localStorage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)};
 class FormData {get(k:string){return form[k]??null;}has(k:string){return k in form;}getAll(k:string){const v=form[k];return Array.isArray(v)?v:v?[v]:[];}}
 runInNewContext(js,{document,URL,window:{location:{get hash(){return current.hash;},get pathname(){return current.pathname;},get search(){return current.search;}},history:{pushState:(_a:unknown,_b:unknown,v:string)=>{routes.splice(routeIndex+1);current=new URL(v,current.href);routes.push(current.href);routeIndex++;},replaceState:(_a:unknown,_b:unknown,v:string)=>{current=new URL(v,current.href);routes[routeIndex]=current.href;}},addEventListener:(type:string,handler:Function)=>windowHandlers.set(type,handler),setTimeout:(fn:Function)=>{timers.set(++timerId,fn);return timerId;},clearTimeout:(id:number)=>timers.delete(id)},navigator:{},localStorage,FormData,confirm:()=>true,alert:(s:string)=>{throw Error(s);},...transport});
 const click=(action:string,extra:Record<string,string>={})=>handlers.get('click')!({target:{closest:()=>({dataset:{action,...extra}})}});
 return {app,data,click,nodes,rootAttrs,title:()=>document.title,outside:()=>documentHandlers.get('click')?.({target:{closest:()=>null}}),hash:()=>current.hash,path:()=>current.pathname,search:()=>current.search,back:()=>{if(routeIndex>0){current=new URL(routes[--routeIndex]);windowHandlers.get('popstate')?.();}},forward:()=>{if(routeIndex<routes.length-1){current=new URL(routes[++routeIndex]);windowHandlers.get('popstate')?.();}},key:(key:string)=>documentHandlers.get('keydown')?.({key,preventDefault:()=>{}}),tick:()=>{const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn());},setForm:(f:typeof form)=>form=f,change:(name:string,value?:string)=>handlers.get('change')!({target:{name,value}}),submit:(id='setup-form')=>handlers.get('submit')!({target:{id},preventDefault:()=>{}})};
}
test('built UI: X01 match, checkout confirmation, stats, undo and restore',()=>{
 const m=mount();assert.match(m.app.innerHTML,/Kellokierros/);m.setForm({mode:'x01',start:'101',doubleOut:'on',player:['A','B'],format:'legs',legs:'2'});m.submit();assert.match(m.app.innerHTML,/LOPETUSHEITTO/);m.click('input-mode',{value:'total'});m.click('quick',{value:'100'});m.click('submit');assert.match(m.app.innerHTML,/Yliheitto/);m.click('undo');m.click('key',{value:'1'});m.click('key',{value:'0'});m.click('key',{value:'1'});m.click('submit');assert.match(m.app.innerHTML,/viimeinen tikka tupla/);m.click('finish',{value:'2'});assert.match(m.app.innerHTML,/LEGI VOITETTU/);m.click('next');assert.match(m.app.innerHTML,/Legi 2/);m.click('stats');assert.match(m.app.innerHTML,/Paras lopetus/);const saved=Object.fromEntries(m.data);const restored=mount(saved);assert.match(restored.app.innerHTML,/Legi 2/);
});
test('built UI: cricket and practice event wiring',()=>{
 const m=mount();m.setForm({mode:'cricket',player:['A','B'],format:'single'});m.submit();assert.match(m.app.innerHTML,/cricket-board/);m.click('cricket',{target:'20',value:'3'});assert.match(m.app.innerHTML,/⊗/);m.click('stats');assert.match(m.app.innerHTML,/MPR/);m.click('setup');m.setForm({mode:'clock',player:['A','B'],format:'single'});m.change('mode');m.submit();assert.match(m.app.innerHTML,/Tähtää: 1/);m.click('clock',{value:'hit'});assert.match(m.app.innerHTML,/Tähtää: 2/);m.click('setup');m.setForm({mode:'score',player:['A'],format:'single'});m.submit();m.click('input-mode',{value:'total'});m.click('quick',{value:'180'});m.click('submit');assert.match(m.app.innerHTML,/180 pistettä/);
});
test('built UI: separate darts sum automatically, correction, accept, restore and finish',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();assert.match(m.app.innerHTML,/Tikka kerrallaan/);
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});m.click('multiplier',{value:'2'});m.click('dart',{target:'20'});m.click('dart',{target:'5'});assert.match(m.app.innerHTML,/<output[^>]*>105<\/output>/);assert.match(m.app.innerHTML,/Jäljellä 396 pistettä/);
 m.click('undo-dart');assert.match(m.app.innerHTML,/<output[^>]*>100<\/output>/);m.click('dart',{target:'0',value:'0'});m.click('submit');assert.match(m.app.innerHTML,/class="remaining">401</);const saved=Object.fromEntries(m.data);assert.match(mount(saved).app.innerHTML,/class="remaining">401</);
 m.click('setup');m.setForm({mode:'x01',start:'101',doubleOut:'on',player:['A'],format:'single'});m.submit();m.click('multiplier',{value:'3'});m.click('dart',{target:'17'});m.click('dart',{target:'25',value:'2'});assert.match(m.app.innerHTML,/Lopetus onnistui/);assert.match(m.app.innerHTML,/Hyväksy lopetus/);m.click('submit');assert.match(m.app.innerHTML,/OTTELU PÄÄTTYI/);
});
test('built UI: early bust locks the third dart, correction restores it',()=>{
 const m=mount();m.setForm({mode:'x01',start:'101',doubleOut:'on',player:['A'],format:'single'});m.submit();m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});m.click('multiplier',{value:'2'});m.click('dart',{target:'20'});assert.match(m.app.innerHTML,/Kirjaa yliheitto/);m.click('dart',{target:'0',value:'0'});assert.match(m.app.innerHTML,/<output[^>]*>100<\/output>/);m.click('undo-dart');assert.match(m.app.innerHTML,/Jäljellä 41 pistettä/);m.click('dart',{target:'1'});m.click('multiplier',{value:'2'});m.click('dart',{target:'20'});assert.match(m.app.innerHTML,/Hyväksy lopetus/);m.click('submit');assert.match(m.app.innerHTML,/OTTELU PÄÄTTYI/);
});
test('built UI: board input, completed archive, profile stats, undo and restore',()=>{
 const m=mount();m.setForm({mode:'x01',start:'101',doubleOut:'on',player:['A','B'],format:'single'});m.submit();m.click('input-mode',{value:'board'});assert.match(m.app.innerHTML,/dartboard-svg/);m.click('dart',{target:'17',value:'3'});m.click('dart',{target:'25',value:'2'});m.click('submit');assert.match(m.app.innerHTML,/OTTELU PÄÄTTYI/);m.click('screen',{value:'history'});assert.match(m.app.innerHTML,/A voitti/);m.click('screen',{value:'profiles'});assert.match(m.app.innerHTML,/tallennettua ottelua/);m.click('screen',{value:'statistics'});assert.match(m.app.innerHTML,/Keskiarvon kehitys/);assert.match(m.app.innerHTML,/151,50/);const restored=mount(Object.fromEntries(m.data));restored.click('screen',{value:'history'});assert.match(restored.app.innerHTML,/A voitti/);restored.click('screen',{value:'game'});restored.click('undo');restored.click('screen',{value:'history'});assert.match(restored.app.innerHTML,/Ei vielä päättyneitä pelejä/);
});
test('built UI: bot configuration, legal bot visit, no bot profile',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single',botLevel:'5'});m.submit();m.click('input-mode',{value:'total'});m.click('quick',{value:'60'});m.click('submit');assert.match(m.app.innerHTML,/Tietokoneen vuoro/);m.tick();assert.match(m.app.innerHTML,/Heittovuoron pisteet/);const stored=JSON.parse(m.data.get('darts-pwa.data.v3')!);assert.equal(stored.archive.profiles.length,1);assert.equal(stored.session.events.length,2);assert.equal(stored.session.config.botLevel,5);m.click('undo');assert.match(m.app.innerHTML,/Vuoro odottaa/);m.tick();assert.match(m.app.innerHTML,/Vuoro odottaa/);m.click('bot-throw');assert.match(m.app.innerHTML,/Heittovuoron pisteet/);
});
test('built UI: pre-v0.3 session migration preserves events and archives completed match only once',()=>{
 const raw=JSON.stringify({schema:2,config:{mode:'x01',start:101,doubleOut:true,names:['Vanha A','Vanha B'],format:'single',legs:2,sets:2},events:[{type:'x01-darts',hits:[{target:17,mult:3},{target:25,mult:2}]}]});
 const m=mount({'darts-pwa.session.v2':raw});assert.match(m.app.innerHTML,/OTTELU PÄÄTTYI/);assert.equal(m.data.get('darts-pwa.session.v2'),raw);m.click('screen',{value:'history'});assert.match(m.app.innerHTML,/Vanha A voitti/);const next=mount(Object.fromEntries(m.data));const v3=JSON.parse(next.data.get('darts-pwa.data.v3')!);assert.equal(v3.archive.matches.length,1);assert.equal(v3.archive.profiles.length,2);
});

test('built UI: training persists and can resume after reload',()=>{
 const m=mount();m.click('screen',{value:'training'});m.setForm({player:'A',program:'doubles'});m.submit('train-form');assert.match(m.app.innerHTML,/Tähtää: D1/);m.click('train-dart',{target:'1',value:'2'});m.click('train-dart',{target:'0',value:'0'});m.click('train-dart',{target:'0',value:'0'});assert.match(m.app.innerHTML,/Tähtää: D2/);const n=mount(Object.fromEntries(m.data));n.click('screen',{value:'training'});assert.match(n.app.innerHTML,/Tähtää: D2/);n.click('train-undo');assert.match(n.app.innerHTML,/Tähtää: D1/);
});
test('built UI: tournament fixtures launch a game, persist result and prevent undo of confirmed result',()=>{
 const m=mount();m.click('screen',{value:'tournaments'});m.setForm({name:'Cup',players:'A\nB',format:'knockout',start:'101',firstTo:'1'});m.submit('tournament-form');assert.match(m.app.innerHTML,/Pelaa ottelu/);m.click('t-play',{value:'k-1-0'});m.click('multiplier',{value:'3'});m.click('dart',{target:'17'});m.click('dart',{target:'25',value:'2'});m.click('submit');assert.match(m.app.innerHTML,/Tallenna turnaustulos/);m.click('t-save');assert.match(m.app.innerHTML,/Turnauksen voittaja: A/);let e=JSON.parse(m.data.get('darts-pwa.extras.v4')!);assert.equal(e.tournaments[0].results['k-1-0'].a,1);m.click('screen',{value:'game'});m.click('undo');assert.match(m.app.innerHTML,/OTTELU PÄÄTTYI/);const n=mount(Object.fromEntries(m.data));n.click('screen',{value:'tournaments'});n.change('tournament-select',e.tournaments[0].id);assert.match(n.app.innerHTML,/Turnauksen voittaja: A/);
});
test('built UI: English persists and names remain unchanged',()=>{
 const m=mount();m.setForm({mode:'x01',start:'101',doubleOut:'on',player:['Peli','B'],format:'single'});m.submit();m.click('language');m.click('choose-language',{value:'en'});assert.match(m.app.innerHTML,/New game/);assert.match(m.app.innerHTML,/Peli/);const n=mount(Object.fromEntries(m.data));assert.match(n.app.innerHTML,/New game/);n.click('screen',{value:'training'});assert.match(n.app.innerHTML,/Training/);
});

test('built UI: online room creation, WebSocket state, scoring and archive while local match stays intact',async()=>{
 const {createRoom,joinRoom,roomAction,snapshot}=await import('../src/room.ts');
 const code='ABCDEF0123456789',token='a'.repeat(64),credentials={code,memberId:'a',token};let room=joinRoom(createRoom(code,'A',{start:101,doubleOut:true,legs:1},'a','ha'),'B','b','hb');
 const sockets:any[]=[];let calls=0;
 class WS {onopen:any;onmessage:any;onclose:any;onerror:any;constructor(url:string){sockets.push(this);}send(s:string){assert.equal(JSON.parse(s).token,token);this.onmessage({data:JSON.stringify({type:'state',room:snapshot(room)})});}close(){}}
 const transport={WebSocket:WS,AbortSignal,fetch:async(url:string,opts:any)=>{calls++;if(url.endsWith('/action')){const b=JSON.parse(opts.body);room=roomAction(room,'a',b.version,b.action);for(const ws of sockets)ws.onmessage?.({data:JSON.stringify({type:'state',room:snapshot(room)})});}return new Response(JSON.stringify({credentials,room:snapshot(room)}));}};
 const m=mount({},transport);m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['Local'],format:'single'});m.submit();assert.equal(calls,0);m.click('screen',{value:'online'});assert.match(m.app.innerHTML,/Luo huone/);m.setForm({name:'A',start:'101',doubleOut:'on',legs:'1'});m.submit('online-create');await new Promise(r=>setImmediate(r));sockets[0].onopen();await new Promise(r=>setImmediate(r));assert.match(m.app.innerHTML,/Reaaliaikainen yhteys/);assert.match(m.app.innerHTML,/ABCD-EF01-2345-6789/);m.click('online-start');await new Promise(r=>setImmediate(r));assert.match(m.app.innerHTML,/Sinun vuorosi/);
 m.click('online-mult',{value:'3'});m.click('online-dart',{target:'17'});m.click('online-dart',{target:'25',value:'2'});m.click('online-submit');await new Promise(r=>setImmediate(r));assert.match(m.app.innerHTML,/A voitti!/);m.click('online-save');assert.equal(JSON.parse(m.data.get('darts-pwa.data.v3')!).archive.matches.length,1);m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/Local/);assert.match(m.app.innerHTML,/class="remaining">501/);
 const n=mount(Object.fromEntries(m.data),transport);n.click('screen',{value:'online'});await new Promise(r=>setImmediate(r));sockets.at(-1).onopen();assert.match(n.app.innerHTML,/Tallennettu historiaan/);
});

test('v0.6: all sections in logical order, history navigation and partial visit survives',()=>{
 const m=mount();const nav=m.app.innerHTML.match(/<nav[\s\S]*?<\/nav>/)![0];
 assert.deepEqual([...nav.matchAll(/data-value="([^"]+)"/g)].map(x=>x[1]),['game','online','training','tournaments','profiles','history','statistics','source']);
 assert.match(nav,/aria-current="page"/);assert.match(m.app.innerHTML,/DARTS<span>\.bid<\/span>/);
 m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 m.click('screen',{value:'history'});assert.equal(m.hash(),'#history');assert.match(m.app.innerHTML,/Pelihistoria/);
 m.click('screen',{value:'statistics'});assert.equal(m.hash(),'#statistics');m.back();assert.match(m.app.innerHTML,/Pelihistoria/);m.back();assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 m.forward();assert.match(m.app.innerHTML,/Pelihistoria/);
 m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
});
test('v0.6: language picker lists both native names, allows explicit selection, and escape closes',()=>{
 const m=mount();assert.match(m.app.innerHTML,/data-value="fi" lang="fi" aria-current="page"/);assert.match(m.app.innerHTML,/>English<.*>Suomi</);m.click('language');assert.equal(m.nodes.get('#language-options').hidden,false);m.key('Escape');assert.equal(m.nodes.get('#language-options').hidden,true);
 m.click('choose-language',{value:'en'});assert.match(m.app.innerHTML,/data-value="en" lang="en" aria-current="page"/);assert.match(m.app.innerHTML,/aria-label="Language"/);assert.equal(m.data.get('darts-pwa.lang'),'en');
 m.click('choose-language',{value:'invalid'});assert.equal(m.data.get('darts-pwa.lang'),'en');
 m.click('choose-language',{value:'fi'});assert.equal(m.data.get('darts-pwa.lang'),'fi');
});
test('v0.7: guest play does not call account API, account scope does not expose guest history',()=>{
 const guest=mount();guest.setForm({mode:'x01',start:'101',doubleOut:'on',player:['Guest name'],format:'single'});guest.submit();guest.click('multiplier',{value:'3'});guest.click('dart',{target:'17'});guest.click('dart',{target:'25',value:'2'});guest.click('submit');
 const raw=Object.fromEntries(guest.data);const id='a'.repeat(64);
 const account=mount({...raw,'darts-pwa.account.v7':id});
 account.click('screen',{value:'history'});assert.match(account.app.innerHTML,/Ei vielä päättyneitä pelejä/);assert.doesNotMatch(account.app.innerHTML,/Guest name/);
 account.click('screen',{value:'game'});account.setForm({mode:'x01',start:'501',doubleOut:'on',player:['Account name'],format:'single'});account.submit();
 assert.equal(account.data.get('darts-pwa.data.v3'),raw['darts-pwa.data.v3']);assert.match(account.data.get('darts-pwa.data.v3.account.'+id)!,/Account name/);
 const restored=mount(Object.fromEntries(account.data));assert.match(restored.app.innerHTML,/Account name/);
 guest.click('screen',{value:'account'});assert.match(guest.app.innerHTML,/Luo tili/);assert.match(guest.app.innerHTML,/Tiliavain/);
});

test('v0.8: only game and More visible; all seven links in disclosure',()=>{
 const m=mount();const nav=m.app.innerHTML.match(/<nav[\s\S]*?<\/nav>/)![0];
 const top=nav.match(/<div class="nav-top">([\s\S]*?)<\/div>/)![1];
 assert.deepEqual([...top.matchAll(/data-value="([^"]+)"/g)].map(x=>x[1]),['game']);
 assert.match(top,/data-action="more" aria-controls="more-options" aria-expanded="false"/);
 const options=nav.match(/<div id="more-options" class="more-options" hidden>([\s\S]*?)<\/div>/)![1];
 assert.deepEqual([...options.matchAll(/data-value="([^"]+)"/g)].map(x=>x[1]),['online','training','tournaments','profiles','history','statistics','source']);
 m.click('more');assert.equal(m.nodes.get('#more-options').hidden,false);assert.equal(m.nodes.get('.more-toggle')['aria-expanded'],'true');
 m.click('more');assert.equal(m.nodes.get('#more-options').hidden,true);
 m.click('more');m.outside();assert.equal(m.nodes.get('#more-options').hidden,true);
 m.click('more');m.click('language');assert.equal(m.nodes.get('#more-options').hidden,true);assert.equal(m.nodes.get('#language-options').hidden,false);
 m.click('more');assert.equal(m.nodes.get('#language-options').hidden,true);
 m.key('Escape');assert.equal(m.nodes.get('#more-options').hidden,true);assert.equal(m.nodes.get('.more-toggle')['aria-expanded'],'false');
 m.click('more');m.click('screen',{value:'history'});assert.match(m.app.innerHTML,/more-toggle selected/);assert.match(m.app.innerHTML,/data-value="history" aria-current="page"/);assert.match(m.app.innerHTML,/id="more-options" class="more-options" hidden/);
 m.click('screen',{value:'game'});assert.doesNotMatch(m.app.innerHTML,/more-toggle selected/);
 m.click('language');m.click('choose-language',{value:'en'});assert.match(m.app.innerHTML,/<span>More<\/span>/);
});
test('v0.8: opening and dismissing More does not reset a partial visit',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 m.click('more');m.key('Escape');assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 m.click('more');m.click('screen',{value:'history'});m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
});

test('v0.9: theme toggle is next to language, updates root and toolbar instantly, persists across reload',()=>{
 const m=mount();assert.equal(m.rootAttrs.get('data-theme'),'dark');
 assert.match(m.app.innerHTML,/class="language-picker"[\s\S]*?<button type="button" class="header-tool theme-tool" data-action="theme" aria-pressed="true" aria-label="Tumma teema" title="Vaihda vaaleaan teemaan"/);
 const initial=m.app.innerHTML;
 m.click('theme');assert.equal(m.rootAttrs.get('data-theme'),'light');assert.equal(m.data.get('darts-pwa.theme'),'light');
 assert.equal(m.nodes.get('meta[name="theme-color"]').content,'#f3eddf');
 assert.equal(m.nodes.get('.theme-tool')['aria-pressed'],'false');assert.equal(m.nodes.get('.theme-tool').title,'Vaihda tummaan teemaan');
 assert.equal(m.app.innerHTML,initial,'theme does not replace DOM or unsaved form inputs');
 const restored=mount(Object.fromEntries(m.data));assert.equal(restored.rootAttrs.get('data-theme'),'light');assert.match(restored.app.innerHTML,/data-action="theme" aria-pressed="false"/);
 restored.click('language');restored.click('choose-language',{value:'en'});assert.match(restored.app.innerHTML,/aria-label="Dark mode" title="Switch to dark mode"/);
 restored.click('theme');assert.equal(restored.rootAttrs.get('data-theme'),'dark');assert.equal(restored.nodes.get('.theme-tool').title,'Switch to light mode');
 assert.equal(restored.nodes.get('meta[name="theme-color"]').content,'#171716');
 assert.equal(restored.data.get('darts-pwa.theme'),'dark');
 assert.equal(mount({'darts-pwa.theme':'invalid'}).rootAttrs.get('data-theme'),'dark');
});
test('v0.9: theme changes do not replace an active score input or reset it across navigation',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 const current=m.app.innerHTML;const saved=m.data.get('darts-pwa.data.v3');m.click('theme');
 assert.equal(m.app.innerHTML,current);assert.equal(m.data.get('darts-pwa.data.v3'),saved);
 m.click('screen',{value:'history'});m.click('screen',{value:'game'});
 assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 assert.match(m.app.innerHTML,/data-action="theme" aria-pressed="false"/);
});
test('v0.9: both palettes meet 4.5:1 for normal text and primary action labels',async()=>{
 const css=await readFile(new URL('../src/style.css',import.meta.url),'utf8');
 const palettes=[css.match(/:root\{([^}]+)\}/)![1],css.match(/:root\[data-theme="light"\]\{([^}]+)\}/)![1]];
 const luminance=(hex:string)=>{const a=hex.replace('#','').match(/../g)!.map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);return a[0]*0.2126+a[1]*0.7152+a[2]*0.0722;};
 const contrast=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
 for(const palette of palettes){
  const vars=Object.fromEntries([...palette.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/g)].map(m=>[m[1],m[2]]));
  for(const bg of ['base','panel','surface','raised'])for(const fg of ['ink','muted','green','red-text','cream'])assert.ok(contrast(vars[bg],vars[fg])>=4.5,fg+' on '+bg+' '+contrast(vars[bg],vars[fg]));
  for(const bg of ['action','red'])assert.ok(contrast(vars[bg],vars['on-action'])>=4.5,'action label '+bg);
  for(const [bg,fg] of [['green-surface','green'],['red-surface','red-text']])assert.ok(contrast(vars[bg],vars[fg])>=4.5);
 }
});

test('v0.11: each language persists, translates all section links and preserves user names and game input',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['Peli','Muut'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 for(const {code,label} of languages){
  m.click('language');m.click('choose-language',{value:code});
  assert.equal(m.data.get('darts-pwa.lang'),code==='fi'&&!m.data.has('darts-pwa.lang')?undefined:code);
  assert.match(m.app.innerHTML,new RegExp('data-value="'+code+'" lang="'+code+'" aria-current="page"'));
  for(const l of languages)assert.ok(m.app.innerHTML.includes('<span dir="auto">'+l.label+'</span>'),code+' '+l.label);
  for(const key of ['Peli','Muut','Verkkopeli','Harjoittelu','Turnaukset','Pelaajat','Historia','Tilastot'])assert.ok(m.app.innerHTML.includes('<span>'+translate(key,code)+'</span>'),code+' '+key);
  assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
  assert.match(m.app.innerHTML,/class="score-name">Peli<\/[^>]+>/);
  assert.ok(m.app.innerHTML.includes(translate('Hyväksy pisteet',code)));
  const restored=mount(Object.fromEntries(m.data));assert.match(restored.app.innerHTML,new RegExp('data-value="'+code+'" lang="'+code+'" aria-current="page"'));assert.equal(m.rootAttrs.get('dir'),code==='ar'?'rtl':'ltr');assert.equal(restored.rootAttrs.get('dir'),code==='ar'?'rtl':'ltr');
  for(const [screen,heading] of [['profiles','Pelaajat'],['history','Pelihistoria'],['statistics','Tilastot'],['training','Harjoitusohjelma'],['tournaments','Turnaukset'],['online','Verkkopeli'],['account','Oma tili']]){
    m.click('screen',{value:screen});assert.ok(m.app.innerHTML.includes(translate(heading,code)),code+' '+screen);
  }
  m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 }
});

test('v0.11: language menu is alphabetized in rendered UI and Arabic direction resets on switching back',()=>{
 const m=mount({'darts-pwa.lang':'ar'});
 assert.equal(m.rootAttrs.get('dir'),'rtl');
 assert.deepEqual([...m.app.innerHTML.matchAll(/data-action="choose-language" data-value="([^"]+)"/g)].map(x=>x[1]),languages.map(x=>x.code));
 m.click('theme');assert.equal(m.rootAttrs.get('dir'),'rtl');
 m.click('language');m.click('choose-language',{value:'fi'});
 assert.equal(m.rootAttrs.get('dir'),'ltr');assert.equal(m.data.get('darts-pwa.lang'),'fi');
 assert.equal(mount(Object.fromEntries(m.data)).rootAttrs.get('dir'),'ltr');
});
test('v0.13: Shanghai, new-mode history, statistics and period filter',()=>{
 const m=mount();assert.match(m.app.innerHTML,/Shanghai/);assert.match(m.app.innerHTML,/Killer/);assert.match(m.app.innerHTML,/Bob’s 27/);
 m.setForm({mode:'shanghai',player:['A','B'],format:'single'});m.change('mode');m.submit();
 assert.match(m.app.innerHTML,/Kierros 1/);
 for(const v of ['1','2','3'])m.click('special-dart',{target:'1',value:v});
 assert.match(m.app.innerHTML,/A voitti!/);
 m.click('screen',{value:'history'});assert.match(m.app.innerHTML,/Shanghai/);
 m.click('screen',{value:'statistics'});assert.match(m.app.innerHTML,/Osumakartta/);assert.match(m.app.innerHTML,/Ensimmäiset 9 tikkaa/);m.change('stats-period','30');assert.match(m.app.innerHTML,/value="30" selected/);
});
test('v0.13: daily/adaptive options and camera launcher in individual dart scoring',()=>{
 const m=mount();m.click('screen',{value:'training'});assert.match(m.app.innerHTML,/Päivähaaste/);assert.match(m.app.innerHTML,/Kehitysharjoitus/);
 m.setForm({mode:'x01',player:['A'],format:'single',start:'501',doubleOut:'on'});m.click('screen',{value:'game'});m.submit();assert.match(m.app.innerHTML,/Kamera \(beta\)/);
});

test('v0.14: public setup copy is visible in all seventeen languages, homepage title survives rendering',()=>{
 const home=mount();
 assert.equal(home.title(),finnishHomeTitle);
 for(const {code} of languages){
  home.click('choose-language',{value:code});
  assert.ok(home.app.innerHTML.includes(homeDescriptions[code]),code);
  assert.ok(home.app.innerHTML.includes(
    'href="/'+code+'/about/" target="_blank" rel="noopener">'
    +aboutLabels[code]),code);

  assert.match(home.title(),/501/);
 }
 home.click('choose-language',{value:'en'});
 assert.equal(home.title(),englishHomeTitle);
 home.click('screen',{value:'training'});
 assert.equal(home.title(),'Darts.bid – Training');
 home.click('screen',{value:'game'});
 assert.equal(home.title(),englishHomeTitle);
 home.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});
 home.submit();
 assert.doesNotMatch(home.app.innerHTML,/class="muted app-description"/);
 assert.equal(home.title(),englishHomeTitle);
});

test('v0.15: root launch respects saved language; explicit locale overrides stored choice',()=>{
 const legacy=mount({'darts-pwa.lang':'en'}, {}, '/?ref=old');
 assert.equal(legacy.path(),'/en/');assert.equal(legacy.search(),'?ref=old');assert.equal(legacy.title(),englishHomeTitle);
 const explicit=mount({'darts-pwa.lang':'en'}, {}, '/ar/#training');
 assert.equal(explicit.path(),'/ar/');assert.equal(explicit.hash(),'#training');assert.equal(explicit.rootAttrs.get('dir'),'rtl');
 assert.equal(explicit.data.get('darts-pwa.lang'),'ar');
 assert.equal(explicit.nodes.get('link[rel="canonical"]').href,'https://darts.bid/ar/');
 assert.equal(explicit.nodes.get('meta[name="description"]').content,homeDescriptions.ar);
 assert.match(explicit.app.innerHTML,/href="\/en\/#training" hreflang="en"/);
 assert.equal(JSON.parse(explicit.nodes.get('#app-schema').textContent)['@graph'][2].inLanguage,'ar');
});
test('v0.15: locale links change URLs without losing unsubmitted darts; history and shared storage still work',()=>{
 const m=mount({}, {}, '/fi/');
 m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 m.click('choose-language',{value:'de'});
 assert.equal(m.path(),'/de/');assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 assert.match(m.app.innerHTML,/src="\/icons\/icon-192.png"/);
 m.back();assert.equal(m.path(),'/fi/');assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 m.forward();assert.equal(m.path(),'/de/');assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 m.click('screen',{value:'history'});m.click('choose-language',{value:'en'});
 assert.equal(m.path(),'/en/');assert.equal(m.hash(),'#history');assert.match(m.app.innerHTML,/Match history/);
 m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 assert.equal(mount(Object.fromEntries(m.data),{},'/fr/').path(),'/fr/');
});
test('v0.15: app also retains shared assets and language links under a GitHub-style subdirectory',()=>{
 const m=mount({}, {}, '/darts-pwa/fr/','/darts-pwa/');
 assert.match(m.app.innerHTML,/src="\/darts-pwa\/icons\/icon-192.png"/);
 m.click('choose-language',{value:'nb'});
 assert.equal(m.path(),'/darts-pwa/nb/');
 assert.match(m.app.innerHTML,/href="\/darts-pwa\/en\/" hreflang="en"/);
});

test('v0.17: source page in all 17 languages, version-pinned links and no loss of current darts',()=>{
 const m=mount();m.setForm({mode:'x01',start:'501',doubleOut:'on',player:['A'],format:'single'});m.submit();
 m.click('multiplier',{value:'3'});m.click('dart',{target:'20'});
 for(const {code} of languages){
  m.click('choose-language',{value:code});m.click('screen',{value:'source'});
  assert.equal(m.hash(),'#source');assert.match(m.app.innerHTML,/data-value="source" aria-current="page"/);
  for(const key of ['Avoin lähdekoodi','Tarkastele lähdekoodia','Lataa lähdekoodi (ZIP)','Julkaistut versiot','Ilmoita ongelmasta','Lisenssi'])assert.ok(m.app.innerHTML.includes(translate(key,code)),code+' '+key);
  for(const path of ['/tree/v0.17.1','/archive/refs/tags/v0.17.1.zip','/releases','/issues','/blob/v0.17.1/LICENSE','']){
   assert.ok(m.app.innerHTML.includes('href="https://github.com/savolai1/darts.bid'+path+'" target="_blank" rel="noopener noreferrer"'),path);
  }
  m.click('theme');m.click('screen',{value:'game'});assert.match(m.app.innerHTML,/<output[^>]*>60<\/output>/);
 }
 const deep=mount({}, {}, '/en/#source');assert.equal(deep.title(),'Darts.bid – Open source');
});

test('v0.17: existing PWA installation instructions are still available from source screen',()=>{
 const m=mount();m.click('screen',{value:'source'});
 assert.match(m.app.innerHTML,/data-action="install"/);
 m.click('install');assert.match(m.app.innerHTML,/Asenna puhelimeen/);assert.match(m.app.innerHTML,/Android/);assert.match(m.app.innerHTML,/iPhone/);
 m.click('install');assert.doesNotMatch(m.app.innerHTML,/class="panel install-panel"/);
 assert.match(m.app.innerHTML,/Avoin lähdekoodi/);
});
