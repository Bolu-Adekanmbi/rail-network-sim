/** A bounded reconstruction of Repolho et al. (2013), Eqs. (1), (2), (10), (11).
 * Paper settings and published checks are separate from the invented small case.
 * No values from Table 4 are used by the search.
 */
export const PAPER_SOURCE='https://doi.org/10.1287/trsc.1120.0425';
export const PAPER_SETTINGS={speed:250,fare:.16,value:12,transfer:12,stop:9,alpha:.35,beta:1.2,catchment:50,minRide:50,minSpacing:30,vehicleRate:.16478};
export const CORRIDOR_LENGTHS=[302,297,302,298,293,299,298,293,298];

export function publishedChecks(){
 const fares=CORRIDOR_LENGTHS.map(km=>km*PAPER_SETTINGS.fare);
 return [
  {id:'fare-low',label:'Lowest end-to-end ticket price',source:'Model Data, p. 337; lengths in Table 3',calculation:'293 km × €0.16/km',computed:Math.min(...fares),reported:46.88,unit:'EUR'},
  {id:'fare-high',label:'Highest end-to-end ticket price',source:'Model Data, p. 337; lengths in Table 3',calculation:'302 km × €0.16/km',computed:Math.max(...fares),reported:48.32,unit:'EUR'},
  {id:'two-stops',label:'Two-stop delay compared with nonstop',source:'Model Data, p. 337, citing SDG (2009)',calculation:'2 stops × 9 minutes/stop',computed:2*PAPER_SETTINGS.stop,reported:18,unit:'min'},
 ];
}

export type SmallSite={id:string;name:string;km:number;mass:number};
/** Invented corridor and population weights, supplied openly for a complete small run.
 * Mass is a dimensionless teaching weight, not an observed municipality population.
 */
export const SMALL_SITES:SmallSite[]=[
 {id:'a',name:'West end',km:0,mass:90},
 {id:'b',name:'Small town',km:35,mass:12},
 {id:'c',name:'Market town',km:70,mass:25},
 {id:'d',name:'Central city',km:105,mass:45},
 {id:'e',name:'East neighborhood',km:140,mass:15},
 {id:'f',name:'Village',km:175,mass:10},
 {id:'g',name:'East end',km:210,mass:90},
];
export type SmallSettings=typeof PAPER_SETTINGS & {roadSpeed:number;accessSpeed:number;roadFactor:number;endpointLoss:number;toll:number};
export const SMALL_SETTINGS:SmallSettings={...PAPER_SETTINGS,roadSpeed:90,accessSpeed:60,roadFactor:1.3,endpointLoss:3,toll:0};
export type PaperJourney={origin:string;destination:string;board:string;exit:string;stops:number;cost:number;existingCost:number;demand:number;saving:number;contribution:number;access:number;rail:number;egress:number;transferCost:number;stopCost:number;accessMass:number;exitMass:number};
export type SmallPlan={mask:number;selected:string[];valid:boolean;reason:string;score:number;trips:number;journeys:PaperJourney[]};

export function effectiveMass(mass:number,distance:number,catchment:number){
 if(catchment<=0||distance<0)return 0;
 return mass*Math.max(0,1-distance/catchment);
}
export function gravityDemand(a:number,b:number,cost:number,alpha=PAPER_SETTINGS.alpha,beta=PAPER_SETTINGS.beta){
 return cost>0&&a>0&&b>0?alpha*a*b/Math.pow(cost,beta):0;
}
/** Eqs. (1), (10), (11), with road estimates documented as our own small-case inputs. */
export function smallJourney(origin:SmallSite,destination:SmallSite,board:SmallSite,exit:SmallSite,selected:SmallSite[],s:SmallSettings):PaperJourney|null{
 const distance=Math.abs(exit.km-board.km);
 if(board.id===exit.id||distance<s.minRide)return null;
 const accessDistance=Math.abs(origin.km-board.km)*s.roadFactor,exitDistance=Math.abs(destination.km-exit.km)*s.roadFactor;
 const accessMass=effectiveMass(origin.mass,accessDistance,s.catchment),exitMass=effectiveMass(destination.mass,exitDistance,s.catchment);
 if(accessMass<=0||exitMass<=0)return null;
 const lo=Math.min(board.km,exit.km),hi=Math.max(board.km,exit.km);
 const stops=selected.filter(site=>site.km>lo&&site.km<hi).length;
 const access=accessDistance*(s.vehicleRate+s.value/s.accessSpeed),egress=exitDistance*(s.vehicleRate+s.value/s.accessSpeed);
 const rail=distance*s.fare+(distance/s.speed+s.endpointLoss/60)*s.value;
 const transferCost=2*s.value*s.transfer/60,stopCost=stops*s.value*s.stop/60;
 const cost=access+rail+egress+transferCost+stopCost;
 const roadDistance=Math.abs(destination.km-origin.km)*s.roadFactor;
 const existingCost=roadDistance*(s.vehicleRate+s.value/s.roadSpeed)+s.toll;
 const saving=existingCost-cost;
 // Paper preprocessing discards routes with no positive saving or demand.
 if(saving<=0)return null;
 const demand=gravityDemand(accessMass,exitMass,cost,s.alpha,s.beta);
 return {origin:origin.id,destination:destination.id,board:board.id,exit:exit.id,stops,cost,existingCost,demand,saving,contribution:saving*demand,access,rail,egress,transferCost,stopCost,accessMass,exitMass};
}
/** Conditional on a station subset, Eq. (3) allows at most one route per OD pair.
 * The objective in Eq. (2) therefore chooses the greatest saving*demand contribution.
 * This is not generally the cheapest route when demand is route-dependent.
 */
export function scoreSmallPlan(mask:number,settings:Partial<SmallSettings>={},sites:SmallSite[]=SMALL_SITES):SmallPlan{
 const s={...SMALL_SETTINGS,...settings};
 const selected=sites.filter((_,i)=>i===0||i===sites.length-1||!!(mask&(1<<(i-1))));
 const names=selected.map(p=>p.id);
 for(let i=1;i<selected.length;i++)if(selected[i].km-selected[i-1].km<=s.minSpacing)return {mask,selected:names,valid:false,reason:`Neighboring stations must be more than ${s.minSpacing} km apart in this case.`,score:0,trips:0,journeys:[]};
 const journeys:PaperJourney[]=[];
 for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++){
  let best:PaperJourney|null=null;
  for(const board of selected)for(const exit of selected){
   const route=smallJourney(sites[i],sites[j],board,exit,selected,s);
   if(route&&(!best||route.contribution>best.contribution))best=route;
  }
  if(best)journeys.push(best);
 }
 // Only i<j was evaluated. The paper's symmetric two-direction objective doubles it.
 return {mask,selected:names,valid:true,reason:'',score:2*journeys.reduce((n,t)=>n+t.contribution,0),trips:2*journeys.reduce((n,t)=>n+t.demand,0),journeys};
}
export function rebuildSmallCase(settings:Partial<SmallSettings>={},sites:SmallSite[]=SMALL_SITES){
 const plans=Array.from({length:2**Math.max(0,sites.length-2)},(_,mask)=>scoreSmallPlan(mask,settings,sites));
 const ranked=plans.filter(p=>p.valid).sort((a,b)=>b.score-a.score||a.mask-b.mask);
 return {plans,ranked,best:ranked[0],endpoints:plans[0],allStops:plans.at(-1)!,settings:{...SMALL_SETTINGS,...settings},sites};
}
