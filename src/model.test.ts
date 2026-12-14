import test from 'node:test';
import assert from 'node:assert/strict';
import {paperRoute,km,evaluate,DEFAULTS,CANDIDATES,candidateBest,combinations,inside,placementAdvice} from './model';
test('Eq 1 converts hours and minutes once, with two transfers',()=>{
 const r=paperRoute(4,60,3,12,12,9,3);
 assert.equal(r.transferCost,4.8);assert.equal(r.stopCost,5.4);assert.ok(Math.abs(r.total-77.2)<1e-10);
 assert.ok(Math.abs(paperRoute(4,60,3,12,12,9,4).total-r.total-1.8)<1e-10);
});
test('road-only baseline and impossible rail plans cannot invent a saving',()=>{
 const r=evaluate([],DEFAULTS);assert.equal(r.saving,0);assert.equal(r.railTrips,0);assert.equal(r.cost,r.baselineCost);
 assert.equal(evaluate([CANDIDATES[0]],DEFAULTS).saving,0);
 assert.ok(Math.abs(r.trips.reduce((n,t)=>n+t.count,0)-1000)<1e-8);
});
test('candidate optimum actually dominates every feasible candidate plan',()=>{
 const b=candidateBest(3,DEFAULTS);assert.equal(b.count,35);assert.ok(b.best);
 for(const s of combinations(CANDIDATES,3))assert.ok(evaluate(s,DEFAULTS).saving<=b.best!.result.saving+1e-8);
});
test('more stop delay cannot improve fixed-demand monetary savings',()=>{
 const s=CANDIDATES,r=evaluate(s,{...DEFAULTS,stop:0}),slower=evaluate(s,{...DEFAULTS,stop:8});assert.ok(r.saving>=slower.saving);
});
test('geometry is symmetric and warnings use actual footprint intersection',()=>{
 assert.equal(km(CANDIDATES[0],CANDIDATES[0]),0);assert.equal(km(CANDIDATES[0],CANDIDATES[1]),km(CANDIDATES[1],CANDIDATES[0]));
 const ring=[[0,0],[2,0],[2,2],[0,2],[0,0]];assert.ok(inside({lat:1,lng:1},ring));assert.ok(!inside({lat:3,lng:3},ring));
 assert.equal(placementAdvice({lat:1,lng:1},[{geometry:{type:'Polygon',coordinates:[ring]},properties:{kind:'building'}}])?.kind,'building');
});
