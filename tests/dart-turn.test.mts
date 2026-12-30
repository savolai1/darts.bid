import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateTurn,dartLabel,validDart} from '../src/dart-turn.ts';
import {newSession,defaults,applyEvent,restoreSession,undoEvent,playerStats} from '../src/session.ts';
import {checkoutRoutes} from '../src/checkout.ts';
const d=(target:number,mult=1)=>({target,mult});
test('singles, doubles, triples, bulls and misses sum correctly',()=>{
 assert.deepEqual(evaluateTurn([d(20,3),d(20,2),d(5)],501,true),{points:105,remaining:396,status:'score'});
 assert.equal(evaluateTurn([d(25,2),d(25),d(0,0)]).points,75);assert.equal(dartLabel(d(25,2)),'Bull');assert.equal(dartLabel(d(20,3)),'T20');
 for(const bad of [d(25,3),d(21),d(0,1),d(20,4),d(19.5)])assert.equal(validDart(bad),false);
 assert.throws(()=>evaluateTurn([d(20),d(20),d(20),d(20)]));
});
test('double out stops on bust or finish and validates actual sequence',()=>{
 assert.equal(evaluateTurn([d(20,2)],40,true).status,'win');assert.equal(evaluateTurn([d(20)],20,true).status,'bust');assert.equal(evaluateTurn([d(25)],25,false).status,'win');assert.equal(evaluateTurn([d(25,2)],50,true).status,'win');
 assert.deepEqual(evaluateTurn([d(20,3)],61,true),{points:60,remaining:61,status:'bust'});assert.throws(()=>evaluateTurn([d(20,3),d(0,0)],61,true));assert.throws(()=>evaluateTurn([d(20,2),d(0,0)],40,true));
});
test('dart visits persist mixed old scores and new individual throws, accurate finish stats, undo',()=>{
 let s=newSession({...defaults(),start:101,names:['A']});s=applyEvent(s,{type:'x01',points:61});s=applyEvent(s,{type:'x01-darts',hits:[d(20,2)]});assert.equal(s.winner,0);assert.equal(playerStats(s,0).darts,4);assert.deepEqual(restoreSession(JSON.stringify(s)),s);assert.equal(undoEvent(s).winner,null);
 let b=newSession({...defaults(),start:101,names:['A','B']});b=applyEvent(b,{type:'x01-darts',hits:[d(20,3),d(20,2)]});assert.equal(b.current.mode==='x01'&&b.current.game.players[0].remaining,101);assert.equal(playerStats(b,0).busts,1);assert.equal(b.current.mode==='x01'&&b.current.game.turn,1);
 assert.throws(()=>applyEvent(b,{type:'x01-darts',hits:[d(10)]}));
});
test('individual wrong double checkout bust, score practice and remaining-dart checkout limit',()=>{
 let s=newSession({...defaults(),start:101,names:['A']});s=applyEvent(s,{type:'x01',points:81});s=applyEvent(s,{type:'x01-darts',hits:[d(20)]});assert.equal(s.winner,null);assert.equal(playerStats(s,0).busts,1);
 let p=newSession({...defaults(),mode:'score',names:['A']});p=applyEvent(p,{type:'score-darts',hits:[d(20,3),d(20,3),d(20,3)]});assert.equal(p.current.mode==='score'&&p.current.visits[0],180);assert.throws(()=>applyEvent(p,{type:'score-darts',hits:[d(20)]}));
 assert.equal(checkoutRoutes(170,true,2,2).length,0);assert.equal(checkoutRoutes(40,true,2,1)[0].length,1);
});
