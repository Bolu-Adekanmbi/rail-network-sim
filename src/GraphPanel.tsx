import {useState} from 'react';
import {GitBranch,Layers,Map as MapIcon} from 'lucide-react';
import {ordered,km,trainPositions,type Station,type Settings} from './model';
type Props={stations:Station[];settings:Settings;selected:string|null;onSelect:(id:string)=>void;onLayout?:()=>void;highlight:string[];clock:number;playing:boolean;focus?:boolean};
export default function GraphPanel(p:Props){
 const [geographic,setGeographic]=useState(false);const line=ordered(p.stations);
 const west=Math.min(...line.map(s=>s.lng)),east=Math.max(...line.map(s=>s.lng)),north=Math.max(...line.map(s=>s.lat)),south=Math.min(...line.map(s=>s.lat));
 const pts=line.map((s,i)=>({...s,x:geographic?170+(s.lng-west)/Math.max(.005,east-west)*230:280+Math.sin(i*1.85)*95,y:geographic?100+(north-s.lat)/Math.max(.005,north-south)*300:100+i*300/Math.max(1,line.length-1)}));
 return <section className={`visual-panel graph-panel ${p.focus?'focused-panel':''}`} data-tour="graph" aria-label="Network graph">
  <div className="panel-heading"><span><GitBranch size={15}/> The network</span><span className="panel-meta">{line.length} VERTICES · {Math.max(0,line.length-1)} EDGES</span></div>
  <div className="graph-toolbar"><div className="segmented"><button className={!geographic?'active':''} onClick={()=>{setGeographic(false);p.onLayout?.();}} title="Simplify the map into a graph"><GitBranch size={13}/> Network</button><button className={geographic?'active':''} onClick={()=>{setGeographic(true);p.onLayout?.();}} title="Keep nodes in geographic positions"><MapIcon size={13}/> Geographic</button></div><span><Layers size={13}/> Time-weighted edges</span></div>
  <svg viewBox="0 0 570 490" className="network-svg" role="img" aria-label="Proposed stations as vertices joined by rail edges">
   <defs><pattern id="dotgrid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#dce4e7"/></pattern></defs>
   <rect width="570" height="490" fill="url(#dotgrid)"/>
   {pts.slice(1).map((b,i)=>{const a=pts[i],lit=p.highlight.includes(a.id)&&p.highlight.includes(b.id),x=(a.x+b.x)/2,y=(a.y+b.y)/2;return <g key={a.id+b.id}>
    <path d={`M${a.x},${a.y} L${b.x},${b.y}`} className={`graph-edge ${lit?'route-lit':''}`}><title>{a.name} to {b.name}: {(km(a,b)*1.05).toFixed(1)} theoretical rail km</title></path>
    <g style={{transform:`translate(${x}px,${y}px)`,transition:'transform 800ms'}}><rect x="-27" y="-11" width="54" height="22" rx="5" fill="white" stroke="#dde6e7"/><text textAnchor="middle" y="4" className="edge-time">{(km(a,b)*1.05/p.settings.speed*60).toFixed(1)} min</text></g>
   </g>;})}
   {pts.map((s,i)=><g key={s.id} className={`graph-node ${p.selected===s.id?'is-selected':''}`} style={{transform:`translate(${s.x}px,${s.y}px)`,transition:'transform 800ms'}} onClick={()=>p.onSelect(s.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();p.onSelect(s.id);}}} tabIndex={0} role="button" aria-label={`Inspect ${s.name}`}>
    <circle className="node-halo" r="24"/><circle className="node-ring" r="15"/><circle r="5" className="node-center"/><text x={i%2===0?-30:30} y="-4" textAnchor={i%2===0?'end':'start'} className="node-label">{s.name.length>22?s.name.slice(0,21)+'…':s.name}</text><text x={i%2===0?-30:30} y="14" textAnchor={i%2===0?'end':'start'} className="node-sub">Station {i+1}</text><title>Click to inspect this station. Move it on the map.</title>
   </g>)}
   {trainPositions(line,p.settings,p.clock).map(({from,to,fraction:f},i)=>{const pos={x:pts[from].x+(pts[to].x-pts[from].x)*f,y:pts[from].y+(pts[to].y-pts[from].y)*f};return <g key={i} transform={`translate(${pos.x},${pos.y})`}><circle r="11" fill="#e5a647" opacity=".22"/><rect x="-6" y="-9" width="12" height="18" rx="4" fill="#c78a2a" stroke="white" strokeWidth="2"/></g>;})}
   {!pts.length&&<text x="285" y="240" textAnchor="middle" fill="#6f828c">Add a station on the map to begin.</text>}
  </svg>
  <div className="graph-footer"><span><i className="line-key"/> Theoretical rail links</span><span>Edge labels show moving time; stop delays are added separately.</span></div>
 </section>;
}
