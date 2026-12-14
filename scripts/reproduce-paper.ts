import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {publishedChecks,rebuildSmallCase,PAPER_SOURCE,SMALL_SITES} from '../src/paperModel';

const result=rebuildSmallCase();
const checks=publishedChecks();
for(const c of checks){
 if(Math.abs(c.computed-c.reported)>1e-9)throw Error(`Published check failed: ${c.id}`);
 console.log(`${c.label}: computed ${c.computed}, reported ${c.reported} ${c.unit}`);
}
console.log(`Evaluated ${result.plans.length} station plans.`);
console.log(`Best stations: ${result.best.selected.map(id=>id.toUpperCase()).join(', ')}`);
console.log(`Example savings: endpoints ${result.endpoints.score.toFixed(2)}, best ${result.best.score.toFixed(2)}, all stops ${result.allStops.score.toFixed(2)}.`);
const output=resolve('.local/paper-rebuild-results.json');mkdirSync(resolve('.local'),{recursive:true});
writeFileSync(output,JSON.stringify({source:PAPER_SOURCE,scope:'Bounded reconstruction with invented small-case inputs; full COR8 optimization not reproduced.',checks,sites:SMALL_SITES,...result},null,2));
console.log(`Full inputs, journeys, and all plans saved to ${output}`);
