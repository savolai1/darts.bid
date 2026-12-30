import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyArchive,createProfile,renameProfile,beginMatch,syncMatch,decodeStore,encodeStore,profileStats,recordSession} from '../src/archive.ts';
import {defaults,newSession,applyEvent,undoEvent} from '../src/session.ts';
import {boardHit,boardSvg,order} from '../src/board.ts';
import {botVisit} from '../src/bot.ts';
import {evaluateTurn,validDart} from '../src/dart-turn.ts';
const d=(target:number,mult=1)=>({target,mult});
test('profile identities persist across rename; archive updates once, undo removes, rematch distinct',()=>{
 const a=emptyArchive();const p=createProfile(a,'A',1,'a');assert.throws(()=>createProfile(a,'a'));let s=newSession({...defaults(),start:101,names:['A','B']});const active=beginMatch(a,s.config,2,'m1');assert.equal(active.profiles[0],p.id);assert.equal(a.profiles.length,2);
 s=applyEvent(s,{type:'x01-darts',hits:[d(17,3),d(25,2)]});syncMatch(a,active,s,3);syncMatch(a,active,s,4);assert.equal(a.matches.length,1);assert.equal(a.matches[0].endedAt,3);assert.equal(profileStats(a,'a').wins,1);assert.equal(profileStats(a,'a').average,151.5);assert.equal(profileStats(a,'a').recorded,2);assert.equal(profileStats(a,'a').sectors[25],1);
 renameProfile(a,'a','Jonni');assert.equal(profileStats(a,'a').matches,1);assert.equal(recordSession(a.matches[0])?.config.names[0],'A');assert.equal(beginMatch(a,{...s.config,names:['Jonni','B']},5,'m2').profiles[0],'a');
 const loaded=decodeStore(encodeStore(a,active,s))!;assert.equal(loaded.archive.profiles[0].name,'Jonni');assert.deepEqual(loaded.session,s);syncMatch(a,active,undoEvent(s),6);assert.equal(a.matches.length,0);assert.equal(profileStats(a,'a').wins,0);
});
test('completed matches aggregate weighted X01 average, competitive wins and recorded misses',()=>{
 const a=emptyArchive();let s=newSession({...defaults(),start:101,names:['A','B']});const active=beginMatch(a,s.config,1,'one');s=applyEvent(s,{type:'x01-darts',hits:[d(20,3),d(1),d(0,0)]});s=applyEvent(s,{type:'x01',points:0});s=applyEvent(s,{type:'x01-darts',hits:[d(20,2)]});syncMatch(a,active,s,10);
 let t=newSession({...defaults(),start:101,names:['A','B']});const another=beginMatch(a,t.config,2,'two');t=applyEvent(t,{type:'x01',points:0});t=applyEvent(t,{type:'x01',points:101,finish:'double',darts:2});syncMatch(a,another,t,20);
 const st=profileStats(a,active.profiles[0]!);assert.equal(st.competitive,2);assert.equal(st.wins,1);assert.equal(st.average,303/7);assert.equal(st.hits,3);assert.equal(st.recorded,4);assert.equal(st.trend.length,2);assert.equal(st.checkout,40);
});
test('bot never creates a human profile and all levels generate legal visits',()=>{
 const a=emptyArchive();const config={...defaults(),names:['A','Tietokone 4'],botLevel:4};const active=beginMatch(a,config);assert.equal(active.profiles[1],null);assert.equal(a.profiles.length,1);assert.throws(()=>newSession({...config,botLevel:11}));assert.throws(()=>newSession({...config,mode:'cricket'}));
 let seed=123456;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let level=1;level<=10;level++)for(const r of [2,3,40,50,61,101,170,501])for(let n=0;n<10;n++){const hits=botVisit(r,true,level,random);assert.ok(hits.every(validDart));assert.notEqual(evaluateTurn(hits,r,true).status,'open');}
 assert.deepEqual(botVisit(40,true,10,()=>0),[d(20,2)]);assert.deepEqual(botVisit(170,true,10,()=>0),[d(20,3),d(20,3),d(25,2)]);
});
test('dartboard geometry has all 20 actual sectors and scoring rings',()=>{
 for(let i=0;i<20;i++)for(const [r,m] of [[165,2],[103,3],[130,1],[50,1]]){const a=(-90+i*18)*Math.PI/180;assert.deepEqual(boardHit(200+r*Math.cos(a),200+r*Math.sin(a)),d(order[i],m));}
 assert.deepEqual(boardHit(200,200),d(25,2));assert.deepEqual(boardHit(210,200),d(25));assert.deepEqual(boardHit(390,200),d(0,0));assert.equal((boardSvg(true).match(/data-action="dart"/g)??[]).length,82);assert.equal((boardSvg(false).match(/data-action="dart"/g)??[]).length,0);
});
