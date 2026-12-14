import test from 'node:test';
import assert from 'node:assert/strict';
import {paperRoute,paperComparison,trainPositions,km,evaluate,DEFAULTS,CANDIDATES,candidateBest,combinations,inside,placementAdvice} from './model';
import {publishedChecks,effectiveMass,gravityDemand,smallJourney,scoreSmallPlan,rebuildSmallCase,SMALL_SITES,SMALL_SETTINGS} from './paperModel';

test('published case-study fare range and two-stop time loss are independently recalculated',()=>{
 for(const c of publishedChecks())assert.ok(Math.abs(c.computed-c.reported)<1e-9);
});
test('paper accessibility weights decay to zero and gravity demand falls when cost rises',()=>{
 assert.equal(effectiveMass(100,0,50),100);assert.equal(effectiveMass(100,25,50),50);
 assert.equal(effectiveMass(100,50,50),0);assert.equal(effectiveMass(100,60,50),0);
 assert.equal(gravityDemand(0,20,10),0);assert.ok(gravityDemand(100,100,20)>gravityDemand(100,100,30));
});
test('a two-city case matches a separately worked objective, including both directions',()=>{
 const cities=[{id:'x',name:'X',km:0,mass:10},{id:'y',name:'Y',km:100,mass:20}];
 const r=scoreSmallPlan(0,{},cities);
 // Hand calculation: fare 16 + cruise time 4.8 + endpoint loss .6 + transfers 4.8 = 26.2.
 const road=130*.16478+130/90*12;
 const demand=.35*10*20/26.2**1.2;
 assert.equal(r.journeys.length,1);assert.ok(Math.abs(r.journeys[0].cost-26.2)<1e-9);
 assert.ok(Math.abs(r.score-2*(road-26.2)*demand)<1e-9);
});
test('paper route screening rejects short rides and nonimproving journeys, and counts only interior stops',()=>{
 const a={id:'a',name:'A',km:0,mass:20},b={id:'b',name:'B',km:100,mass:20},middle={id:'m',name:'M',km:50,mass:1};
 const plain=smallJourney(a,b,a,b,[a,b],SMALL_SETTINGS)!;
 const stopped=smallJourney(a,b,a,b,[a,middle,b],SMALL_SETTINGS)!;
 assert.equal(plain.stops,0);assert.equal(stopped.stops,1);assert.ok(Math.abs(stopped.cost-plain.cost-1.8)<1e-9);
 assert.ok(stopped.demand<plain.demand);
 assert.equal(smallJourney(a,b,a,b,[a,b],{...SMALL_SETTINGS,minRide:101}),null);
 assert.equal(smallJourney(a,b,a,b,[a,b],{...SMALL_SETTINGS,fare:2}),null);
 assert.equal(scoreSmallPlan(1,{},[a,{...middle,km:30},b]).valid,false);
});
test('search covers every optional subset and the result changes when stopping becomes costly',()=>{
 const r=rebuildSmallCase();assert.equal(r.plans.length,32);assert.equal(new Set(r.plans.map(p=>p.mask)).size,32);
 for(const p of r.plans){assert.ok(p.selected.includes('a')&&p.selected.includes('g'));assert.ok(p.score<=r.best.score+1e-9);}
 assert.deepEqual(r.best.selected,['a','c','d','e','g']);
 assert.ok(r.best.score>r.allStops.score&&r.best.score>r.endpoints.score);
 assert.ok(r.plans.some(p=>p.journeys.some(t=>t.access>0||t.egress>0)));
 assert.equal(rebuildSmallCase({stop:0}).best.selected.length,SMALL_SITES.length);
 assert.ok(rebuildSmallCase({stop:18}).best.selected.length<r.best.selected.length);
});
test('Eq 1 converts hours and minutes once, with two transfers',()=>{
 const r=paperRoute(4,60,3,12,12,9,3);
 assert.equal(r.transferCost,4.8);assert.equal(r.stopCost,5.4);assert.ok(Math.abs(r.total-77.2)<1e-10);
 assert.ok(Math.abs(paperRoute(4,60,3,12,12,9,4).total-r.total-1.8)<1e-10);
});
test('published ridership totals recreate the reported rounded comparison',()=>{
 const r=paperComparison();assert.equal(r.additional,1676);assert.equal(r.percent.toFixed(1),'6.8');
});
test('service positions stay on an edge and respect intermediate stop delay',()=>{
 const stations=CANDIDATES.slice(0,3).sort((a,b)=>b.lat-a.lat);
 const firstLeg=km(stations[0],stations[1])*1.05/DEFAULTS.speed*60;
 const stopped=trainPositions(stations,DEFAULTS,360+firstLeg+DEFAULTS.stop/2);
 assert.equal(stopped[0].from,1);assert.equal(stopped[0].fraction,0);
 for(let t=360;t<1320;t+=.7)for(const p of trainPositions(stations,DEFAULTS,t))assert.ok(p.fraction>=0&&p.fraction<=1&&p.from!==p.to);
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
