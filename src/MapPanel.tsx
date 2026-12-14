import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import {LocateFixed,Plus,MapPin} from 'lucide-react';
import {PLACES,ordered,trainPositions,type Settings,type Station,type Footprint,type Point} from './model';
export type MapData={type:'FeatureCollection';features:Footprint[]};
type Props={stations:Station[];settings:Settings;selected:string|null;onSelect:(id:string)=>void;onMove:(id:string,p:Point)=>void;onAdd:(p:Point)=>void;adding:boolean;onAdding:()=>void;data:MapData|null;highlight?:string[];clock:number;playing:boolean;focus?:boolean};
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export default function MapPanel(props:Props){
 const host=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),stationLayer=useRef<L.LayerGroup|null>(null),contextLayer=useRef<L.LayerGroup|null>(null),trainLayer=useRef<L.LayerGroup|null>(null);
 const latest=useRef(props);latest.current=props;const [tilesFailed,setTilesFailed]=useState(false);
 useEffect(()=>{
  if(!host.current)return;
  const m=L.map(host.current,{zoomControl:false,minZoom:11,maxZoom:18,attributionControl:true}).setView([37.198,-80.419],12);
  map.current=m;L.control.zoom({position:'bottomleft'}).addTo(m);
  if(latest.current.stations.length>1)m.fitBounds(L.latLngBounds(latest.current.stations.map(s=>[s.lat,s.lng])),{padding:[60,65],maxZoom:14});
  const tile=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m);
  tile.on('tileerror',()=>setTilesFailed(true));
  contextLayer.current=L.layerGroup().addTo(m);stationLayer.current=L.layerGroup().addTo(m);trainLayer.current=L.layerGroup().addTo(m);
  for(const p of PLACES){
   L.circle([p.lat,p.lng],{radius:170+Math.sqrt(p.population)*3,color:'#619399',weight:1,fillColor:'#88b7ba',fillOpacity:.12}).addTo(contextLayer.current).bindTooltip(`${p.name}<br>${p.population.toLocaleString()} simulated residents`,{direction:'top'});
   L.circleMarker([p.lat,p.lng],{radius:3,color:'#8c9ca0',fillOpacity:1}).addTo(contextLayer.current);
  }
  m.on('click',(e:L.LeafletMouseEvent)=>{if(latest.current.adding)latest.current.onAdd({lat:e.latlng.lat,lng:e.latlng.lng});});
  const observer=new ResizeObserver(()=>m.invalidateSize());observer.observe(host.current);
  return()=>{observer.disconnect();m.remove();map.current=null;};
 },[]);
 useEffect(()=>{
  if(!map.current||!props.data)return;
  const data=L.geoJSON(props.data as unknown as GeoJSON.GeoJsonObject,{style:f=>f?.properties.kind==='building'?{color:'#bac7c6',weight:1,fillColor:'#d8e0dc',fillOpacity:.5}:{color:'#e1c7a0',weight:1.5,opacity:.6},interactive:false}).addTo(map.current);
  return()=>{data.remove();};
 },[props.data]);
 useEffect(()=>{
  const layer=stationLayer.current;if(!layer)return;layer.clearLayers();const line=ordered(props.stations);
  if(line.length>1)L.polyline(line.map(p=>[p.lat,p.lng] as L.LatLngTuple),{color:'#137b83',weight:4,opacity:.8,dashArray:'8 5',interactive:false}).addTo(layer);
  props.stations.forEach(s=>{
   const isSelected=props.selected===s.id,lit=props.highlight?.includes(s.id);
   const icon=L.divIcon({className:'station-marker-host',html:`<div class="station-marker ${isSelected?'selected':''} ${lit?'lit':''}"><span></span></div><span class="station-map-label">${escape(s.name)}</span>`,iconSize:[22,22],iconAnchor:[11,11]});
   L.marker([s.lat,s.lng],{icon,draggable:true,keyboard:true,title:`${s.name}. Drag to move or click to inspect.`}).addTo(layer).on('click',(e)=>{L.DomEvent.stopPropagation(e);latest.current.onSelect(s.id);}).on('dragend',(e)=>{const p=e.target.getLatLng();latest.current.onMove(s.id,{lat:p.lat,lng:p.lng});}).bindTooltip('Drag to move. Click to inspect.',{direction:'top',offset:[0,-12]});
  });
 },[props.stations,props.selected,props.highlight]);
 useEffect(()=>{
  const layer=trainLayer.current;if(!layer)return;layer.clearLayers();const line=ordered(props.stations);if(line.length<2)return;
  for(const {from,to,fraction:f} of trainPositions(line,props.settings,props.clock)){
   const p={lat:line[from].lat+(line[to].lat-line[from].lat)*f,lng:line[from].lng+(line[to].lng-line[from].lng)*f};
   L.marker([p.lat,p.lng],{icon:L.divIcon({className:'train-marker',html:'<span></span>',iconSize:[13,13]}),interactive:false}).addTo(layer);
  }
 },[props.clock,props.playing,props.stations,props.settings]);
 return <section className={`visual-panel map-panel ${props.focus?'focused-panel':''}`} data-tour="map" aria-label="Geographic map">
  <div className="panel-heading"><span><MapPin size={15}/> The region</span><span className="panel-meta">BLACKSBURG · CHRISTIANSBURG</span></div>
  <div ref={host} className={`leaflet-host ${props.adding?'add-cursor':''}`}/>
  <div className="map-badge"><i/> Real streets · theoretical rail</div>
  <div className="map-actions"><button title="Fit all stations" aria-label="Fit all stations" onClick={()=>{if(props.stations.length)map.current?.fitBounds(L.latLngBounds(props.stations.map(p=>[p.lat,p.lng])),{padding:[70,70],maxZoom:14});else map.current?.setView([37.198,-80.419],12);}}><LocateFixed size={17}/></button><button className={props.adding?'active':''} onClick={props.onAdding} title="Add a station by clicking the map" aria-label="Add a station"><Plus size={18}/></button></div>
  <div className="map-legend"><span><i className="line-key"/> Proposed line</span><span><i className="population-key"/> Simulated residents</span></div>
  {props.adding&&<div className="map-instruction">Click anywhere to place a station, or <button onClick={()=>{const p=map.current?.getCenter();if(p)props.onAdd({lat:p.lat,lng:p.lng});}}>Place at map center</button><button onClick={props.onAdding}>Cancel</button></div>}
  {tilesFailed&&<div className="tile-note">Some street tiles did not load. Cached campus roads are still shown.</div>}
 </section>;
}
