export type Point = {lat:number; lng:number};
export type Station = Point & {id:string; name:string};
export type Place = Point & {id:string; name:string; population:number; kind:string};
export type Settings = {speed:number; stop:number; transfer:number; fare:number; value:number; accessSpeed:number; carSpeed:number; roadRate:number};
export const DEFAULTS:Settings={speed:70,stop:1.5,transfer:1,fare:0.08,value:12,accessSpeed:20,carSpeed:35,roadRate:0.17};
export const PLACES:Place[]=[
 {id:'north',name:'North Blacksburg',lat:37.247,lng:-80.417,population:1800,kind:'Residential'},
 {id:'campus',name:'Central campus',lat:37.2298,lng:-80.4236,population:2600,kind:'Campus'},
 {id:'downtown',name:'Downtown Blacksburg',lat:37.2296,lng:-80.4139,population:1400,kind:'Shopping'},
 {id:'south',name:'South Main',lat:37.2115,lng:-80.404,population:1600,kind:'Residential'},
 {id:'airport',name:'Regional airport',lat:37.2075,lng:-80.4078,population:350,kind:'Airport'},
 {id:'uptown',name:'Uptown shopping',lat:37.1683,lng:-80.4258,population:1200,kind:'Shopping'},
 {id:'center',name:'Christiansburg',lat:37.1411,lng:-80.4095,population:2200,kind:'Downtown'},
];
export const CANDIDATES:Station[]=PLACES.map(p=>({id:p.id,name:p.name,lat:p.lat,lng:p.lng}));
export const INITIAL:Station[]=CANDIDATES.filter(p=>['campus','airport','center'].includes(p.id));
export function km(a:Point,b:Point):number{
 const rad=Math.PI/180, dlat=(b.lat-a.lat)*rad, dlng=(b.lng-a.lng)*rad;
 const h=Math.sin(dlat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlng/2)**2;
 return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
}
export const accessKm=(a:Point,b:Point)=>km(a,b)*1.3;
export function ordered(stations:Station[]){return [...stations].sort((a,b)=>b.lat-a.lat||a.id.localeCompare(b.id));}
export type Trip={from:Place;to:Place;count:number;cost:number;roadCost:number;minutes:number;savings:number;rail:boolean;board:number;exit:number;path:string[]};
export type Result={saving:number;cost:number;baselineCost:number;minutes:number;coverage:number;railTrips:number;trips:Trip[];line:Station[];lineKm:number};
/** Paper Eq. (1), with every time supplied in minutes and value in EUR/hour. */
export function paperRoute(access:number,rail:number,exit:number,value:number,transfer:number,stop:number,k:number){
 const transferCost=2*value*transfer/60, stopCost=k*value*stop/60;
 return {access,rail,exit,transferCost,stopCost,total:access+rail+exit+transferCost+stopCost};
}
/** Small local extension: fixed synthetic OD demand, estimated access distances, a theoretical line. */
export function evaluate(stations:Station[],settings:Settings,places:Place[]=PLACES):Result{
 const s=settings,line=ordered(stations),prefix=[0];
 for(let i=1;i<line.length;i++)prefix.push(prefix[i-1]+km(line[i-1],line[i])*1.05);
 const raw: {a:Place;b:Place;weight:number}[]=[];
 for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++)raw.push({a:places[i],b:places[j],weight:places[i].population*places[j].population});
 const totalWeight=raw.reduce((n,p)=>n+p.weight,0)||1;
 const trips:Trip[]=raw.map(({a,b,weight})=>{
  const road=accessKm(a,b),roadMinutes=road/s.carSpeed*60,roadCost=road*s.roadRate+roadMinutes*s.value/60;
  let best=roadCost,minutes=roadMinutes,board=-1,exit=-1;
  for(let i=0;i<line.length;i++)for(let j=0;j<line.length;j++){
   if(i===j)continue;
   const inKm=accessKm(a,line[i]),outKm=accessKm(b,line[j]);
   if(inKm>3||outKm>3)continue;
   const railKm=Math.abs(prefix[j]-prefix[i]),stops=Math.abs(i-j)-1;
   const time=(inKm+outKm)/s.accessSpeed*60+railKm/s.speed*60+2*s.transfer+stops*s.stop;
   const cost=(inKm+outKm)*s.roadRate+railKm*s.fare+time*s.value/60;
   if(cost<best){best=cost;minutes=time;board=i;exit=j;}
  }
  const path=board<0?[]:(board<exit?line.slice(board,exit+1):line.slice(exit,board+1).reverse()).map(p=>p.id);
  return {from:a,to:b,count:weight/totalWeight*1000,cost:best,roadCost,minutes,savings:roadCost-best,rail:board>=0,board,exit,path};
 });
 const pop=places.reduce((n,p)=>n+p.population,0)||1;
 return {saving:trips.reduce((n,t)=>n+t.savings*t.count,0),cost:trips.reduce((n,t)=>n+t.cost*t.count,0),baselineCost:trips.reduce((n,t)=>n+t.roadCost*t.count,0),minutes:trips.reduce((n,t)=>n+t.minutes*t.count,0)/1000,coverage:places.filter(p=>line.some(s=>accessKm(s,p)<=1)).reduce((n,p)=>n+p.population,0)/pop*100,railTrips:trips.filter(t=>t.rail).reduce((n,t)=>n+t.count,0),trips,line,lineKm:prefix.at(-1)||0};
}
export function combinations<T>(items:T[],count:number):T[][]{
 if(count===0)return [[]];if(count>items.length||count<0)return [];
 return items.flatMap((item,i)=>combinations(items.slice(i+1),count-1).map(t=>[item,...t]));
}
/** Exact only over these seven candidate points and the selected station count. */
export function candidateBest(count:number,settings:Settings){
 const options=combinations(CANDIDATES,count);let best: {stations:Station[];result:Result}|null=null;
 for(const stations of options){const result=evaluate(stations,settings);if(!best||result.saving>best.result.saving)best={stations,result};}
 return {best,count:options.length};
}
/** Illustrative two-direction service. Geometry and stop time follow the selected plan. */
export function trainPositions(stations:Station[],settings:Settings,clock:number){
 const line=ordered(stations),positions:{from:number;to:number;fraction:number}[]=[];
 if(line.length<2)return positions;
 for(const reverse of [false,true]){
  const ids=line.map((_,i)=>i);if(reverse)ids.reverse();
  const segments=ids.slice(1).map((to,i)=>({from:ids[i],to,moving:km(line[ids[i]],line[to])*1.05/settings.speed*60,delay:i>0?settings.stop:0}));
  const total=segments.reduce((n,s)=>n+s.moving+s.delay,0),offset=reverse?15:0,elapsed=clock-360-offset;
  const lastDeparture=Math.floor(elapsed/30);
  for(let n=lastDeparture;n>=Math.max(0,lastDeparture-Math.ceil(total/30));n--){
   let age=elapsed-n*30;if(age<0||age>total)continue;
   for(const s of segments){if(age<=s.delay+s.moving){positions.push({from:s.from,to:s.to,fraction:Math.max(0,Math.min(1,(age-s.delay)/Math.max(.00001,s.moving)))});break;}age-=s.delay+s.moving;}
  }
 }return positions;
}
export type Footprint={geometry:{type:string;coordinates:number[][][]};properties:{kind?:string;name?:string}};
export function inside(p:Point,ring:number[][]){
 let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [xi,yi]=ring[i],[xj,yj]=ring[j];
  if((yi>p.lat)!==(yj>p.lat)&&p.lng<(xj-xi)*(p.lat-yi)/(yj-yi)+xi)hit=!hit;
 }return hit;
}
export function placementAdvice(p:Point,features:Footprint[]){
 const nearest=[...CANDIDATES].sort((a,b)=>km(a,p)-km(b,p))[0];
 const building=features.find(f=>f.properties.kind==='building'&&inside(p,f.geometry.coordinates[0]));
 if(building)return {message:'This point overlaps a mapped building. You can still experiment here.',nearest,kind:'building'};
 if(km(p,nearest)>.45)return {message:'Away from our suggested sites. Land suitability has not been checked.',nearest,kind:'remote'};
 return null;
}
export const CORRIDORS=[291063,316069,287043,301673,325455,297849,310797,336126,306750];
/** Recalculate the reported ridership comparison, Results p.338, from published totals. */
export function paperComparison(){
 const cor8=26334,reference=24658;
 return {cor8,reference,additional:cor8-reference,percent:(cor8-reference)/reference*100};
}
export const euro=(n:number,digits=0)=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n);
