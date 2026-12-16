import {useEffect,useRef,useState} from 'react';
import {X,Play,RotateCcw,MapPin,GitBranch,Check,BookOpen,Search,List,MousePointer2,Minimize2,Maximize2} from 'lucide-react';
import {TOUR,CHAPTERS} from './tour';
import PassengerJourney from './PassengerJourney';
import TimeCostNote from './TimeCostNote';
function TourDiagram({kind}:{kind:string}){
 const [abstract,setAbstract]=useState(false);
 useEffect(()=>{setAbstract(false);if(kind==='morph'){const t=setTimeout(()=>setAbstract(true),1000);return()=>clearTimeout(t);}},[kind]);
 if(kind==='paper')return <div className="tour-benchmark"><span>Reported by Repolho et al. · Table 4</span><strong>€336,126<span> / day</span></strong><div className="corridor-mini"><i/> Lisbon <b/> Leiria <b/> Coimbra <b/> Oliveira de Azeméis <b/> Porto <i/></div><p>Published result · not an independently recreated COR8 solution</p></div>;
 if(kind==='journey')return <div className="journey-diagram"><div><span>01</span><MapPin/><b>Reach a station</b><small>Access + transfer</small></div><i/><div><span>02</span><GitBranch/><b>Ride the line</b><small>Moving + stop delay</small></div><i/><div><span>03</span><MapPin/><b>Reach your destination</b><small>Transfer + exit</small></div></div>;
 if(kind==='roadmap')return <div className="guide-roadmap"><div><BookOpen/><b>Understand the question</b><span>Access, delay, and station choices</span></div><div><Search/><b>Read the research</b><span>What the paper and our demo show</span></div><div><MapPin/><b>Try the real controls</b><span>Edit, run, compare, and watch</span></div></div>;
 if(kind==='example')return <div className="guide-example"><div><span>5 people save 8 minutes</span><strong>40 min saved</strong></div><div><span>50 people lose 1 minute</span><strong>50 min added</strong></div><p>Illustrative numbers: overall, 10 more minutes are spent traveling.</p></div>;
 if(kind==='passenger-map')return <PassengerJourney/>;
 if(kind==='time-cost')return <TimeCostNote/>;
 const morph=kind==='morph';
 return <div className={`tour-visual ${morph?'morph-visual':''}`}>
  <svg viewBox="0 0 650 200" aria-label={morph?'Map turning into a graph':'Fewer and more stops compared'}>
   {morph?<><g className={abstract?'fade-roads':'tour-roads'}>{['M30 60 Q160 20 310 110 T620 40','M40 180 L210 70 L620 150','M150 0 L250 200','M460 0 L400 200'].map(d=><path key={d} d={d} fill="none" stroke="#d8ded8" strokeWidth="14"/>)}<text x="540" y="185" fill="#9aaaab">THE REGION</text></g>
   <path d={abstract?'M100 100 L310 60 L550 130':'M90 70 L330 130 L530 60'} className="morph-line"/>
   {[['Campus',90,70,100,100],['Downtown',330,130,310,60],['Airport',530,60,550,130]].map(([name,x,y,ax,ay])=><g key={name} className="morph-point" style={{transform:`translate(${abstract?ax:x}px,${abstract?ay:y}px)`}}><circle r="12" fill="white" stroke="#147b83" strokeWidth="3"/><text y="32" textAnchor="middle">{name}</text></g>)}{abstract&&<text x="200" y="55" className="fade-in">6 min</text>}</>:
   <><text x="25" y="55" className="tour-svg-label">FEWER STOPS</text><text x="25" y="145" className="tour-svg-label">MORE STOPS</text><path d="M180 50 H610 M180 140 H610" stroke="#b8cacc" strokeWidth="3"/>{[180,395,610].map(x=><circle key={'a'+x} cx={x} cy="50" r="10" fill="white" stroke="#147b83" strokeWidth="3"/>)}{[180,266,352,438,524,610].map(x=><circle key={'b'+x} cx={x} cy="140" r="10" fill="white" stroke="#147b83" strokeWidth="3"/>)}<circle r="7" fill="#d49b40" className="tour-train fast"><animate attributeName="cx" values="180;395;395;610;610" dur="6s" repeatCount="indefinite"/><animate attributeName="cy" values="50;50" dur="6s" repeatCount="indefinite"/></circle><circle r="7" fill="#d49b40" className="tour-train"><animate attributeName="cx" values="180;266;266;352;352;438;438;524;524;610" dur="9s" repeatCount="indefinite"/><animate attributeName="cy" values="140;140" dur="9s" repeatCount="indefinite"/></circle></>}
  </svg>
  {morph?<button className="text-button" onClick={()=>setAbstract(v=>!v)}><RotateCcw size={14}/>{abstract?'Back to geography':'Simplify into a graph'}</button>:<span className="visual-caption">More access. More stops. Different journeys.</span>}
 </div>;
}

type Rect={top:number;left:number;width:number;height:number};
type Props={step:number;completed:boolean;onStep:(n:number)=>void;onClose:()=>void;onFinish:()=>void;observation:string};
export default function Walkthrough({step,completed,onStep,onClose,onFinish,observation}:Props){
 const s=TOUR[step],ref=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 const [rect,setRect]=useState<Rect|null>(null),[contents,setContents]=useState(false),[minimized,setMinimized]=useState(false),[moreReading,setMoreReading]=useState(false);
 const reading=useRef<HTMLDivElement>(null);
 const action=!!s.target,last=step===TOUR.length-1,ready=!s.task||completed;
 const targetName=completed&&s.id==='place-station'?'station-detail':completed&&['play','pause','time-step'].includes(s.id)?'visuals':s.target;
 useEffect(()=>{document.documentElement.classList.toggle('guided-practice',action);return()=>document.documentElement.classList.remove('guided-practice');},[action]);
 useEffect(()=>{
  setContents(false);setMinimized(false);if(reading.current)reading.current.scrollTop=0;ref.current?.focus();
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();close.current();}
   if(!s.target&&e.key==='Tab'){
    const nodes=ref.current?.querySelectorAll<HTMLElement>('button,a');if(!nodes?.length)return;
    const first=nodes[0],end=nodes[nodes.length-1];
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===ref.current)){end.focus();e.preventDefault();}
    else if(!e.shiftKey&&document.activeElement===end){first.focus();e.preventDefault();}
   }
  };document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);
 },[step,s.target]);
 const checkReading=()=>{const el=reading.current;setMoreReading(!!el&&el.scrollHeight-el.clientHeight-el.scrollTop>12);};
 useEffect(()=>{const el=reading.current;if(!el)return;const observer=new ResizeObserver(checkReading);observer.observe(el);checkReading();return()=>observer.disconnect();},[step,contents,completed,minimized]);
 useEffect(()=>{
  if(!completed||!['play','pause','time-step'].includes(s.id))return;
  setMinimized(true);
  const t=setTimeout(()=>{const el=document.querySelector('[data-tour="graph"]');if(el){const b=el.getBoundingClientRect();window.scrollTo({top:Math.max(0,scrollY+b.top-24),behavior:'instant'});}},180);
  return()=>clearTimeout(t);
 },[step,completed,s.id]);
 useEffect(()=>{
  setRect(null);if(!targetName)return;
  const target=()=>document.querySelector<HTMLElement>('[data-tour="'+(s.id==='move-station'&&innerWidth<850?'station-detail':targetName)+'"]');
  const measure=()=>{const el=target();if(!el){setRect(null);return;}const b=el.getBoundingClientRect();const next={top:b.top-6,left:b.left-6,width:b.width+12,height:b.height+12};setRect(prev=>prev&&Object.keys(next).every(k=>Math.abs(prev[k as keyof Rect]-next[k as keyof Rect])<1)?prev:next);};
  const scroll=setTimeout(()=>{const el=target();if(el){const b=el.getBoundingClientRect();window.scrollTo({top:Math.max(0,scrollY+b.top-24),behavior:'instant'});}measure();},120);
  const tick=setInterval(measure,400);window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure);
  return()=>{clearTimeout(scroll);clearInterval(tick);window.removeEventListener('scroll',measure);window.removeEventListener('resize',measure);};
 },[step,targetName,s.id]);
 const next=()=>last?onFinish():onStep(step+1);
 const focusTarget=()=>{
  const selectors:Record<string,string>={'paper-run':'.paper-inputs .primary','local-graph':'.segmented button:nth-child(2)','move-station':'.station-detail input','place-station':'.map-instruction button','journey':'.trip-rows button','time-step':'[aria-label="Step forward 5 simulated minutes"]','export':'.workspace-footer button:last-child'};
  const exact=selectors[s.id]?document.querySelector<HTMLElement>(selectors[s.id]):null;
  const el=document.querySelector<HTMLElement>('[data-tour="'+s.target+'"]');const control=exact||(el?.matches('button,input,select')?el:el?.querySelector<HTMLElement>('button,input,select,[tabindex="0"]'));control?.focus();
 };
 return <>
  {!action&&<div className="learning-scrim"/>}
  {action&&rect&&<div className="guide-highlight" aria-hidden="true" style={{top:rect.top,left:rect.left,width:rect.width,height:rect.height}}/>}
  <div ref={ref} tabIndex={-1} role={action?'region':'dialog'} aria-modal={action?undefined:true} aria-labelledby="guide-title" data-guide-step={s.id} className={'learning-guide '+(action?'guide-coach':'guide-lesson')+(action&&rect&&rect.top>innerHeight*.5&&!minimized?' coach-top':'')+(action&&!minimized&&(s.id==='export'||s.id==='paper-search-result'||!!rect&&rect.left>innerWidth*.45)?' coach-left':'')+(minimized?' guide-minimized':'')}>
   <header className="guide-header"><span>GUIDED TOUR · PART {s.chapter+1} OF {CHAPTERS.length}</span><div>{action&&<button className="icon-button" aria-label={minimized?'Expand walkthrough':'Minimize walkthrough'} onClick={()=>setMinimized(v=>!v)}>{minimized?<Maximize2 size={17}/>:<Minimize2 size={17}/>}</button>}<button className="icon-button" aria-label="Walkthrough contents" aria-expanded={contents} onClick={()=>{setContents(v=>!v);setMinimized(false);}}><List size={19}/></button><button className="icon-button" aria-label="Close walkthrough" onClick={onClose}><X size={20}/></button></div></header>
   {contents&&<nav className="guide-contents" aria-label="Walkthrough chapters">{CHAPTERS.map((name,i)=><button key={name} onClick={()=>onStep(TOUR.findIndex(t=>t.chapter===i))} aria-current={i===s.chapter?'step':undefined}><span>Part {i+1}</span>{name}</button>)}</nav>}
   <div className="guide-reading" ref={reading} onScroll={checkReading}><span className="eyebrow">{CHAPTERS[s.chapter]}</span><h1 id="guide-title">{s.title}</h1>{s.paragraphs.map(p=><p key={p}>{p}</p>)}
    {s.visual&&<TourDiagram kind={s.visual}/>}
    {s.id==='read-scores'&&<div className="guide-observation"><b>Your current run</b><p>{observation}</p></div>}
   </div>
   {moreReading&&!minimized&&<div className="guide-scroll-hint">Scroll inside this explanation to read the rest.</div>}
   {minimized&&<p className="guide-mini-summary">{completed?s.learned:s.title}</p>}
   {s.task&&<div className={'guide-task '+(completed?'task-done':'')} aria-live="polite">{completed?<Check size={20}/>:<MousePointer2 size={20}/>}<div><b>{completed?'Done. Here is what changed:':'Try it on the page'}</b><p>{completed?s.learned:s.instruction}</p></div></div>}
   <footer className={'guide-footer'+(step===0?' guide-welcome-footer':'')}><div className="guide-progress"><span>{step+1} of {TOUR.length}</span><progress max={TOUR.length} value={step+1} aria-label="Walkthrough progress"/></div><div className="guide-navigation">{step===0?<button className="secondary" onClick={onClose}>Explore on my own</button>:<button className="text-button" onClick={()=>onStep(step-1)}>Back</button>}<button className="primary" onClick={next} disabled={!ready}>{step===0?'Start learning':last?'Open my playground':'Next'}</button></div></footer>
   {s.task&&!completed&&<div className="guide-shortcuts"><button className="text-button" onClick={focusTarget}>Focus the highlighted control</button><button className="text-button" onClick={next}>Skip this practice</button></div>}
   {!action&&step!==0&&<button className="guide-skip" onClick={onClose}>Explore on my own</button>}
   {s.chapter>=2&&<small className="guide-practice-note">Separate practice plan. Your saved stations return when this guide ends.</small>}
  </div>
 </>;
}
