import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, decide, applyVisit, undo, restore } from '../src/game.ts';
test('all start scores and 1–8 players',()=>{
 for (const n of [101,301,501,701] as const) for(const count of [1,2,8]) {
  const g=newGame(n,true,Array.from({length:count},(_,i)=>'Pelaaja '+i));
  assert.equal(g.players.length,count);assert.ok(g.players.every(p=>p.remaining===n));
 }
});
test('alternate turns and score zero',()=>{
 let g=newGame(501,true,['A','B']);
 g=applyVisit(g,180);assert.equal(g.players[0].remaining,321);assert.equal(g.turn,1);
 g=applyVisit(g,0);assert.equal(g.players[1].remaining,501);assert.equal(g.turn,0);
});
test('invalid total and value',()=>{
 const g=newGame(501,true,['A']);
 for(const n of [179,178,176,175,173,172,169,166,163,-1,181,1.5,NaN]) assert.equal(decide(g,n),'invalid');
 for(const n of [0,1,25,50,159,162,165,168,170,171,174,177,180]) assert.notEqual(decide(g,n),'invalid');
});
test('double out checkout and undo',()=>{
 let g=newGame(301,true,['A']);g=applyVisit(g,180);g=applyVisit(g,81);
 assert.equal(decide(g,40),'confirm');
 assert.throws(()=>applyVisit(g,40));
 const win=applyVisit(g,40,'double');assert.equal(win.winner,0);assert.equal(win.players[0].remaining,0);
 assert.deepEqual(undo(win),g);
 const bust=applyVisit(g,40,'not-double');assert.equal(bust.players[0].remaining,40);assert.equal(bust.visits.at(-1)?.bust,true);
});
test('bust on one, overscore, impossible double finish',()=>{
 let g=newGame(301,true,['A']);g=applyVisit(g,180);g=applyVisit(g,81);
 for(const n of [39,41]) {const b=applyVisit(g,n);assert.equal(b.players[0].remaining,40);assert.equal(b.visits.at(-1)?.credited,0);}
 g=applyVisit(newGame(301,true,['A']),142);assert.equal(g.players[0].remaining,159);assert.equal(decide(g,159),'bust');
});
test('straight out permits remaining 1 and single finish',()=>{
 let g=newGame(301,false,['A']);g=applyVisit(g,180);g=applyVisit(g,120);
 assert.equal(g.players[0].remaining,1);g=applyVisit(g,1);assert.equal(g.winner,0);
});
test('inner bull and 170 checkout',()=>{
 for(const r of [50,170]) {
  let g=newGame(301,true,['A']);
  g=applyVisit(g,r===50?180:131); if(r===50)g=applyVisit(g,71);
  assert.equal(decide(g,r),'confirm');assert.equal(applyVisit(g,r,'double').winner,0);
 }
});
test('persistence replays visits and rejects invalid records',()=>{
 let g=newGame(301,true,['A','B']);g=applyVisit(g,180);g=applyVisit(g,100);g=applyVisit(g,120);
 assert.deepEqual(restore(JSON.stringify(g)),g);assert.equal(restore('{'),null);
 g.visits[0].credited=179;assert.equal(restore(JSON.stringify(g)),null);
});
