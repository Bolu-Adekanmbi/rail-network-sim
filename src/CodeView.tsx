import {useState} from 'react';
import {Download,ExternalLink} from 'lucide-react';
import samples from './generated/codeSamples.json';
import paperSource from './paperModel.ts?raw';
import {paperRoute,euro} from './model';

const REPO='https://github.com/Bolu-Adekanmbi/rail-network-sim';
type Sample=keyof typeof samples;
function SourceBlock({file,sample}:{file:'model.ts'|'paperModel.ts';sample:Sample}){
 const [copied,setCopied]=useState(false),[copyFailed,setCopyFailed]=useState(false);
 const source=samples[sample];
 const copy=async()=>{try{await navigator.clipboard.writeText(source.text);setCopied(true);setCopyFailed(false);setTimeout(()=>setCopied(false),2000);}catch{setCopyFailed(true);}};
 return <div className="source-block"><div className="source-toolbar"><span>TypeScript · src/{file}</span><div><button className="text-button" onClick={copy}>{copied?'Copied':'Copy code'}</button><a href={`${REPO}/blob/main/src/${file}`} target="_blank" rel="noreferrer">Open file on GitHub <ExternalLink size={14}/></a></div></div><pre className="syntax-source" tabIndex={0} aria-label={`Source code from ${file}`}><code>{source.lines.map((line,i)=><span className="source-line" key={i}><span className="source-line-number" aria-hidden="true">{i+1}</span><span className="source-line-text">{line.length?line.map((token,j)=><span key={j} className={'syntax-'+token.kind}>{token.text}</span>):'\u00a0'}</span></span>)}</code></pre><small className="source-format-note" role="status">{copyFailed?'Select the code to copy it.':'Formatted for reading. Source links and downloads keep the original file.'}</small></div>;
}
function downloadSource(){
 const blob=new Blob([paperSource],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='paperModel.ts';a.click();URL.revokeObjectURL(url);
}
export default function CodeView(){
 const [stops,setStops]=useState(3);
 const trace=paperRoute(4,60,3,12,12,9,stops);
 return <main id="main-content" className="code-page">
  <section className="code-overview" data-tour="code-overview"><span className="eyebrow">PEEL BACK THE CURTAIN</span><h1>What happens behind Run?</h1><p>You do not have to read code to use this site. This page connects the buttons and scores to the actual functions that run them. The excerpts below come straight from the source files bundled with this version of the website.</p><div className="code-flow"><span>Places + station choices</span><span>Journey costs</span><span>Saving × trips</span><span>Compare plans</span></div><p>The paper reconstruction and the local playground use separate models. Both compute results in your browser. There is no hidden results server, and the moving train markers do not change the daily score.</p></section>

  <section className="code-card"><span className="eyebrow">START WITH ONE JOURNEY</span><h2>From Equation (1) to a function.</h2><p>The single-journey panel passes access, rail, and exit costs into <code>paperRoute</code>. Time inputs are in minutes and the value of time is euros/hour, so dividing by 60 keeps the units consistent. Transfers happen at two ends; the stop penalty applies only to intermediate stations.</p>
   <SourceBlock file="model.ts" sample="paperRoute"/>
   <div className="code-trace"><h3>Follow an actual function call</h3><label>Intermediate stops in the code example <input type="range" min="0" max="6" step="1" value={stops} onChange={e=>setStops(+e.target.value)}/><b>{stops} stops</b></label><code>paperRoute(4, 60, 3, 12, 12, 9, {stops})</code><ol><li>Transfers: 2 × 12 × 12/60 = <b>{euro(trace.transferCost,2)}</b> of valued time.</li><li>Intermediate stops: {stops} × 12 × 9/60 = <b>{euro(trace.stopCost,2)}</b> of valued time.</li><li>Total: 4 + 60 + 3 + {trace.transferCost.toFixed(2)} + {trace.stopCost.toFixed(2)} = <b data-testid="code-trace-total">{euro(trace.total,2)}</b>.</li></ol><p>This calls the same function as the paper panel. The route inputs are illustrative, and the worked arithmetic stays in euros even if score display is set to dollars.</p></div>
   <small>Paper connection: <a href="https://doi.org/10.1287/trsc.1120.0425" target="_blank" rel="noreferrer">Repolho et al.</a>, Equation (1), p. 333; time assumptions, p. 337.</small>
  </section>

  <section className="code-card"><span className="eyebrow">THE PAPER RECONSTRUCTION</span><h2>How do we find the best of 32 plans?</h2><p>The seven-place example has two fixed ends and five optional stations. Each optional station is either kept or skipped, giving 2⁵ = 32 choices. In the code, a <code>mask</code> is simply a number used to record those five yes-or-no decisions.</p><p><code>scoreSmallPlan</code> checks each pair of places and their possible boarding and exit stations. It calls <code>smallJourney</code> to calculate route cost, access weights, demand, and saving. It keeps a qualifying route with the greatest saving-times-demand contribution for that pair. Because only one direction of each pair was checked, the sum is doubled for the assumed symmetric return direction.</p>
   <details><summary>See the route scoring and demand calculations</summary><SourceBlock file="paperModel.ts" sample="paperMethods"/></details>
   <details><summary>See how one station plan is scored</summary><SourceBlock file="paperModel.ts" sample="scoreSmallPlan"/></details>
   <p>Finally, <code>rebuildSmallCase</code> scores every subset, removes plans that break the spacing rule, and sorts by saving. The first entry is the computed winner. The published €336,126 COR8 figure is not an input to this search.</p>
   <SourceBlock file="paperModel.ts" sample="rebuildSmallCase"/>
   <small>This is an exhaustive search on our invented inputs, not the paper's full mixed-integer solve. Paper links: cost (1), objective (2), demand (10), access weights (11). Full input notes are in The paper and <a href={`${REPO}/blob/main/REPRODUCTION.md`} target="_blank" rel="noreferrer">REPRODUCTION.md</a>.</small>
  </section>

  <section className="code-card"><span className="eyebrow">THE BLACKSBURG-CHRISTIANSBURG PLAYGROUND</span><h2>What changes when you move a station?</h2><p>The map updates the station coordinates. Run comparison then calls <code>evaluate</code> with those stations and the settings. It estimates distances, tries boarding and exit pairs, and lets each trip keep the cheaper road or rail option.</p><p>Here demand stays fixed at 1,000 expected daily trips. The total saving adds each pair's saving per trip multiplied by its expected trip count. Train movement is a separate illustration, so pressing Play cannot improve a plan's score.</p>
   <details><summary>See the local journey and savings calculation</summary><SourceBlock file="model.ts" sample="evaluate"/></details>
   <p>The candidate comparison below the map tries all same-size subsets among seven suggested sites. For three stations, that gives 35 combinations. It is best among those tested sites, not among every possible point on the map.</p><SourceBlock file="model.ts" sample="candidateSearch"/>
   <small>The local line is ordered north to south. These functions enumerate boarding and exit choices along a chain; they do not run Dijkstra over the whole street map. Population and trips are synthetic, and road distances are estimates.</small>
  </section>

  <section className="code-card"><span className="eyebrow">TRY IT YOURSELF</span><h2>Get the code and run the same checks.</h2><p>The website uses React and TypeScript, with Vite for building and Leaflet for the map. The repository has the source, assumptions, tests, and instructions. With Node.js 22 and Git installed, open a terminal and run:</p><pre tabIndex={0} aria-label="Local setup commands"><code>{`git clone ${REPO}.git\ncd rail-network-sim\nnpm ci\nnpm run dev`}</code></pre><p>Open the local address printed in the terminal. To repeat the model tests and paper reconstruction, run these from the same folder:</p><pre tabIndex={0} aria-label="Reproduction and test commands"><code>{`npm test\nnpm run reproduce\nnpm run build`}</code></pre><p><code>npm run reproduce</code> prints the three published checks and the 32-plan winner, and writes the full input/result record to <code>.local/paper-rebuild-results.json</code>. No account or API key is needed. Online street tiles need an internet connection.</p><div className="code-links"><a className="secondary" href={REPO} target="_blank" rel="noreferrer">Open repository <ExternalLink size={15}/></a><button className="secondary" onClick={downloadSource}><Download size={15}/>Download paper model source</button></div></section>
 </main>;
}
