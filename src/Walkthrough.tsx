import {useEffect,useRef,useState} from 'react';
import {X,Play,RotateCcw,MapPin,GitBranch,Check} from 'lucide-react';
const STEPS=[
 {tag:'THE QUESTION',title:'One more stop. A better journey?',text:'A station closer to home sounds like a win. But every extra stop slows the people already on the train. Where is the balance?',kind:'stops'},
 {tag:'FROM PLACES TO CONNECTIONS',title:'Same region. A different way to see it.',text:'The map tells us where places are. Its graph keeps the places as vertices and the connections as edges. A number on an edge can tell us how long a trip takes.',kind:'morph'},
 {tag:'THE PAPER’S APPROACH',title:'Compare the whole journey.',text:'The Lisbon-Porto study compares travel on the existing network with a journey using a new railway. Getting to the station, the train ride, transfers, and extra stops all count.',kind:'cost'},
 {tag:'THE AUTHORS’ BENCHMARK',title:'A result to investigate.',text:'Of nine corridor scenarios, the authors report the greatest travel cost savings for COR8, with stops at Leiria, Coimbra, and Oliveira de Azeméis. Our app reruns a smaller route-cost calculation, not this full optimization.',kind:'paper'},
 {tag:'YOUR TURN · THE MAP',title:'Try a line closer to home.',text:'This is a theoretical Blacksburg-Christiansburg line on real streets. Drag stations wherever you like. If a point overlaps a mapped building, we’ll suggest an alternative, but you can keep experimenting.',kind:'map'},
 {tag:'YOUR TURN · THE GRAPH',title:'Watch the network change with you.',text:'The same stations appear here as vertices. Edges show moving time along our theoretical line. Click a station to inspect it. Use the layout switch to see the map simplify into a network.',kind:'graph'},
 {tag:'RUN, COMPARE, EXPLORE',title:'Make a change. See who benefits.',text:'Run your plan, compare travel savings, then play the simulated day. Try adding a stop near a neighborhood. Does the extra access make up for the delay?',kind:'finish'},
];
function TourDiagram({kind}:{kind:string}){
 const [abstract,setAbstract]=useState(false),[running,setRunning]=useState(false);
 useEffect(()=>{setAbstract(false);if(kind==='morph'){const t=setTimeout(()=>setAbstract(true),1000);return()=>clearTimeout(t);}},[kind]);
 if(kind==='paper')return <div className="tour-benchmark"><span>Reported by Repolho et al. · Table 4</span><strong>€336,126<span> / day</span></strong><div className="corridor-mini"><i/> Lisbon <b/> Leiria <b/> Coimbra <b/> Oliveira de Azeméis <b/> Porto <i/></div><p>Published result · not an independently recreated COR8 solution</p></div>;
 if(kind==='cost')return <div className="journey-diagram"><div><span>01</span><MapPin/><b>Reach a station</b><small>Access + transfer</small></div><i/><div><span>02</span><GitBranch/><b>Ride the line</b><small>Moving + stop delay</small></div><i/><div><span>03</span><MapPin/><b>Reach your destination</b><small>Transfer + exit</small></div></div>;
 const morph=kind==='morph';
 return <div className={`tour-visual ${morph?'morph-visual':''}`}>
  <svg viewBox="0 0 650 200" aria-label={morph?'Map turning into a graph':'Fewer and more stops compared'}>
   {morph?<><g className={abstract?'fade-roads':'tour-roads'}>{['M30 60 Q160 20 310 110 T620 40','M40 180 L210 70 L620 150','M150 0 L250 200','M460 0 L400 200'].map(d=><path key={d} d={d} fill="none" stroke="#d8ded8" strokeWidth="14"/>)}<text x="540" y="185" fill="#9aaaab">THE REGION</text></g>
   <path d={abstract?'M100 100 L310 60 L550 130':'M90 70 L330 130 L530 60'} className="morph-line"/>
   {[['Campus',90,70,100,100],['Downtown',330,130,310,60],['Airport',530,60,550,130]].map(([name,x,y,ax,ay])=><g key={name} className="morph-point" style={{transform:`translate(${abstract?ax:x}px,${abstract?ay:y}px)`}}><circle r="12" fill="white" stroke="#147b83" strokeWidth="3"/><text y="32" textAnchor="middle">{name}</text></g>)}{abstract&&<text x="200" y="55" className="fade-in">6 min</text>}</>:
   <><text x="25" y="55" className="tour-svg-label">FEWER STOPS</text><text x="25" y="145" className="tour-svg-label">MORE STOPS</text><path d="M180 50 H610 M180 140 H610" stroke="#b8cacc" strokeWidth="3"/>{[180,395,610].map(x=><circle key={'a'+x} cx={x} cy="50" r="10" fill="white" stroke="#147b83" strokeWidth="3"/>)}{[180,266,352,438,524,610].map(x=><circle key={'b'+x} cx={x} cy="140" r="10" fill="white" stroke="#147b83" strokeWidth="3"/>)}<circle r="7" fill="#d49b40" className="tour-train fast"><animate attributeName="cx" values="180;395;395;610;610" dur="6s" repeatCount="indefinite"/><animate attributeName="cy" values="50;50" dur="6s" repeatCount="indefinite"/></circle><circle r="7" fill="#d49b40"><animate attributeName="cx" values="180;266;266;352;352;438;438;524;524;610" dur="9s" repeatCount="indefinite"/><animate attributeName="cy" values="140;140" dur="9s" repeatCount="indefinite"/></circle></>}
  </svg>
  {morph?<button className="text-button" onClick={()=>setAbstract(v=>!v)}><RotateCcw size={14}/>{abstract?'Back to geography':'Simplify into a graph'}</button>:<span className="visual-caption">More access. More stops. Different journeys.</span>}
  {running&&null}
 </div>;
}
export default function Walkthrough({step,onStep,onClose,onFinish}:{step:number;onStep:(n:number)=>void;onClose:()=>void;onFinish:()=>void}){
 const ref=useRef<HTMLDivElement>(null),s=STEPS[step];
 useEffect(()=>{const el=ref.current;if(!el)return;el.focus();const key=(e:KeyboardEvent)=>{
  if(e.key==='Escape'){onClose();return;}
  if(e.key==='Tab'){const all=el.querySelectorAll<HTMLElement>('button,[href],input');const first=all[0],last=all[all.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===el)){last?.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first?.focus();e.preventDefault();}}
 };el.addEventListener('keydown',key);return()=>el.removeEventListener('keydown',key);},[step,onClose]);
 const focused=step>=4;
 return <><div className={`tour-scrim ${focused?'spotlight-scrim':''}`}/><div ref={ref} tabIndex={-1} className={`tour-dialog ${focused?'tour-compact':''} ${step===4?'tour-right':step===5?'tour-left':''}`} role="dialog" aria-modal="true" aria-labelledby="tour-title">
  <div className="tour-top"><span className="eyebrow">A SMALL RAIL EXPERIMENT</span><button aria-label="Close walkthrough" className="icon-button" onClick={onClose}><X size={20}/></button></div>
  <div className="tour-copy"><span className="step-kicker">{s.tag}</span><h1 id="tour-title">{s.title}</h1><p>{s.text}</p></div>
  {!focused&&<TourDiagram kind={s.kind}/>}
  {step===6&&<div className="tour-final-note"><Play size={21}/><span>The cost score comes from the calculation. The animated timetable is an illustration.</span></div>}
  <div className="tour-bottom"><div className="tour-progress" aria-label={`Step ${step+1} of ${STEPS.length}`}>{STEPS.map((t,i)=><button key={t.tag} className={i===step?'current':i<step?'complete':''} onClick={()=>onStep(i)} aria-label={`Go to step ${i+1}: ${t.title}`} title={t.title}/>)}</div><div className="tour-buttons">{step===0?<button className="text-button" onClick={onClose}>Explore on my own</button>:<button className="text-button" onClick={()=>onStep(step-1)}>Back</button>}<button className="primary" onClick={()=>step===STEPS.length-1?onFinish():onStep(step+1)}>{step===0?'Start the walkthrough':step===STEPS.length-1?<><Check size={16}/>Try the simulator</>:'Next'}</button></div></div>
  {step===3&&<a className="tour-source" href="https://doi.org/10.1287/trsc.1120.0425" target="_blank" rel="noreferrer">Source: Repolho, Antunes & Church · Transportation Science, 2013</a>}
 </div></>;
}
