import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkoutRoutes,finishCounts} from '../src/checkout.ts';
import {newCricket,cricketDart,targets} from '../src/cricket.ts';
import {defaults,newSession,applyEvent,undoEvent,migrateLegacy,restoreSession,playerStats,cricketStats,legWinner} from '../src/session.ts';
import {newGame,applyVisit} from '../src/game.ts';
test('checkout routes are legal and available for every attainable double finish',()=>{
 for(let points=1;points<=180;points++){
  const routes=checkoutRoutes(points,true);
  assert.equal(routes.length>0,finishCounts(points,true).length>0,`score ${points}`);
  for(const r of routes){assert.ok(r.length<=3);assert.equal(r.reduce((a,b)=>a+b.value,0),points);assert.ok(r.at(-1)?.double);}
 }
 assert.deepEqual(checkoutRoutes(170,true,1)[0].map(d=>d.label),['T20','T20','Bull']);
 assert.deepEqual(checkoutRoutes(40,true,1)[0].map(d=>d.label),['D20']);
 for(const n of [169,168,166,165,163,162,159])assert.deepEqual(checkoutRoutes(n,true),[]);
 assert.equal(checkoutRoutes(180,false,1)[0].length,3);assert.deepEqual(finishCounts(1,false),[1,2,3]);assert.deepEqual(finishCounts(170,true),[3]);
});
test('101 and actual finishing darts produce correct statistics',()=>{
 let s=newSession({...defaults(),start:101,names:['A']});
 s=applyEvent(s,{type:'x01',points:61});s=applyEvent(s,{type:'x01',points:40,finish:'double',darts:1});
 assert.equal(s.winner,0);assert.equal(playerStats(s,0).average,75.75);assert.equal(playerStats(s,0).checkout,40);assert.equal(playerStats(s,0).darts,4);
 assert.equal(undoEvent(s).winner,null);
 assert.throws(()=>applyEvent(newSession({...defaults(),start:101,names:['A']}),{type:'x01',points:101,finish:'double',darts:1}));
});
test('leg match alternates starters and stops at target',()=>{
 let s=newSession({...defaults(),start:101,format:'legs',legs:2});
 s=applyEvent(s,{type:'x01',points:101,finish:'double',darts:2});assert.equal(s.winner,null);assert.deepEqual(s.legWins,[1,0]);
 s=applyEvent(s,{type:'next'});assert.equal(s.current.mode==='x01'&&s.current.game.turn,1);
 s=applyEvent(s,{type:'x01',points:0});s=applyEvent(s,{type:'x01',points:101,finish:'double',darts:2});assert.equal(s.winner,0);assert.deepEqual(s.totalLegs,[2,0]);assert.equal(playerStats(s,0).points,202);assert.throws(()=>applyEvent(s,{type:'next'}));assert.equal(undoEvent(s).winner,null);
});
test('set match resets leg totals only at set boundaries; restore and undo',()=>{
 let s=newSession({...defaults(),start:101,format:'sets',legs:2,sets:2});
 for(let i=0;i<4;i++){
  if(i%2)s=applyEvent(s,{type:'x01',points:0});
  s=applyEvent(s,{type:'x01',points:101,finish:'double',darts:2});
  if(i<3)s=applyEvent(s,{type:'next'});
  if(i===1){assert.deepEqual(s.setWins,[1,0]);assert.deepEqual(s.legWins,[0,0]);}
 }
 assert.equal(s.winner,0);assert.deepEqual(s.setWins,[2,0]);assert.deepEqual(s.totalLegs,[4,0]);assert.deepEqual(restoreSession(JSON.stringify(s)),s);assert.equal(undoEvent(s).winner,null);assert.deepEqual(undoEvent(s).setWins,[1,0]);
});
test('cricket closes targets, scores only excess against open opponents, rejects invalid bull',()=>{
 let g=newCricket(['A','B']);g=cricketDart(g,{target:20,mult:2});g=cricketDart(g,{target:20,mult:3});assert.equal(g.players[0].marks[0],3);assert.equal(g.players[0].points,40);
 g=cricketDart(g,{target:0,mult:0});assert.equal(g.turn,1);
 g=cricketDart(g,{target:20,mult:3});g=cricketDart(g,{target:20,mult:3});assert.equal(g.players[1].points,0);
 assert.throws(()=>cricketDart(g,{target:25,mult:3}));
});
test('cricket all targets and bull close, tied score can win, match undo and statistics',()=>{
 let s=newSession({...defaults(),mode:'cricket'});
 const hit=(target:number,mult:number)=>{s=applyEvent(s,{type:'cricket',hit:{target,mult}});};
 for(const t of targets.slice(0,3))hit(t,3);for(let n=0;n<3;n++)hit(0,0);
 for(const t of targets.slice(3,6))hit(t,3);for(let n=0;n<3;n++)hit(0,0);
 hit(25,2);hit(25,1);assert.equal(s.winner,0);assert.equal(cricketStats(s,0).marks,21);assert.equal(cricketStats(s,0).darts,8);assert.equal(undoEvent(s).winner,null);assert.deepEqual(restoreSession(JSON.stringify(s)),s);
});
test('cricket behind on points must continue after closing all targets',()=>{
 let g=newCricket(['A','B']);for(const t of [20,19,18])g=cricketDart(g,{target:t,mult:3});
 for(const t of [17,17,17])g=cricketDart(g,{target:t,mult:3}); // B closes and scores 102
 for(const t of [17,16,15])g=cricketDart(g,{target:t,mult:3});
 for(let n=0;n<3;n++)g=cricketDart(g,{target:0,mult:0});
 g=cricketDart(g,{target:25,mult:2});g=cricketDart(g,{target:25,mult:1});assert.equal(g.winner,null);assert.ok(g.players[0].marks.every(n=>n===3));
 g=cricketDart(g,{target:20,mult:3});assert.equal(g.winner,null);for(let n=0;n<3;n++)g=cricketDart(g,{target:0,mult:0});g=cricketDart(g,{target:20,mult:3});assert.equal(g.winner,0);
});
test('clock and score training complete, undo, and validate totals',()=>{
 let s=newSession({...defaults(),mode:'clock',names:['A']});s=applyEvent(s,{type:'clock',hit:false});for(let i=0;i<21;i++)s=applyEvent(s,{type:'clock',hit:true});assert.equal(legWinner(s.current),0);assert.equal(s.events.length,22);assert.equal(undoEvent(s).winner,null);
 let p=newSession({...defaults(),mode:'score',names:['A']});assert.throws(()=>applyEvent(p,{type:'score',points:179}));for(let i=0;i<10;i++)p=applyEvent(p,{type:'score',points:100});assert.equal(p.winner,0);assert.equal(p.current.mode==='score'&&p.current.visits.reduce((a,b)=>a+b,0),1000);
});
test('old v1 save is migrated without losing play; invalid events rejected',()=>{
 let old=newGame(501,true,['A','B']);old=applyVisit(old,180);old=applyVisit(old,60);const raw=JSON.parse(JSON.stringify(old));for(const v of raw.visits)delete v.darts;
 const migrated=migrateLegacy(JSON.stringify(raw))!;assert.equal(migrated.current.mode==='x01'&&migrated.current.game.players[0].remaining,321);assert.equal(migrated.events.length,2);assert.equal(playerStats(migrated,0).max,1);assert.equal(restoreSession(JSON.stringify({...migrated,events:[{type:'next'}]})),null);
});
