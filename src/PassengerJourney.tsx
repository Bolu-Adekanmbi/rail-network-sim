import {useState} from 'react';

export default function PassengerJourney(){
 const [extra,setExtra]=useState(true);
 return <figure className="passenger-example">
  <figcaption><b>Example: one stop, two different travelers</b><span>A schematic map, not an actual railway or street route.</span></figcaption>
  <svg viewBox="0 0 640 265" role="img" aria-label={`A through passenger boards at West town and exits at East town. ${extra?'The added neighborhood station delays that passenger but helps nearby residents board.':'The train passes the neighborhood without stopping.'}`}>
   <rect width="640" height="265" rx="8" fill="#f1f6f3"/>
   <path d="M0 65 H640 M0 205 H640 M115 0 V265 M335 0 V265 M535 0 V265" stroke="#fff" strokeWidth="15"/>
   <path d="M0 65 H640 M0 205 H640 M115 0 V265 M335 0 V265 M535 0 V265" stroke="#d9e3df" strokeWidth="1"/>
   <path d="M420 0 Q380 65 430 125 T445 265" fill="none" stroke="#c8dfe6" strokeWidth="18"/>
   <path d="M70 150 Q200 115 315 150 T570 150" fill="none" stroke="#147b83" strokeWidth="5"/>
   <path d="M320 68 V136" fill="none" stroke="#b58137" strokeDasharray="5 4" strokeWidth="2"/>
   <g fill="#dce7dc" stroke="#b9cbbb"><rect x="260" y="26" width="28" height="24"/><rect x="300" y="26" width="28" height="24"/><rect x="340" y="26" width="28" height="24"/></g>
   <g fill="white" stroke="#147b83" strokeWidth="3"><circle cx="70" cy="150" r="10"/><circle cx="570" cy="150" r="10"/>{extra&&<circle cx="315" cy="150" r="10"/>}</g>
   <g fontSize="15" fill="#294f5b" textAnchor="middle"><text x="80" y="112">Board: West town</text><text x="550" y="112">Exit: East town</text><text x="320" y="84">Nearby homes</text><text x="315" y="190">{extra?'Added station':'No station here'}</text><text x="320" y="238">Through passenger rides the whole line</text></g>
   <circle r="6" fill="#c18a32"><animateMotion dur={extra?'8s':'6s'} repeatCount="indefinite" path="M70 150 Q200 115 315 150 T570 150" keyPoints={extra?'0;.5;.5;1':'0;1'} keyTimes={extra?'0;.4;.6;1':'0;1'} calcMode="linear"/></circle>
  </svg>
  <button className="secondary" aria-pressed={extra} onClick={()=>setExtra(v=>!v)}>{extra?'Compare without the added stop':'Add the neighborhood stop'}</button>
  <div className="traveler-notes"><p><b>Nearby traveler:</b> the new station can shorten the trip from home to the train. In our example, five people save eight minutes each.</p><p><b>Through traveler:</b> someone who stays on board while passing this neighborhood. They still wait through the stop, even though they do not board or exit here. Fifty people lose one minute each.</p></div>
  <small>Illustrative trip counts and times. The animation shows the idea, not a timetable.</small>
 </figure>;
}
