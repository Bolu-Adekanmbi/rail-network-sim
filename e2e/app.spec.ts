import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {inside} from '../src/model';
test('guided opening reaches the simulator and exposes the paper scope',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('dialog')).toBeVisible();
 await page.screenshot({path:'test-results/welcome.png',fullPage:false});
 await page.getByRole('button',{name:'Start the walkthrough'}).click();await expect(page.getByText('Same region. A different way to see it.')).toBeVisible();
 for(let i=0;i<5;i++)await page.getByRole('button',{name:'Next',exact:true}).click();
 await page.getByRole('button',{name:'Try the simulator',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('heading',{name:'A stop closer. A trip slower?'})).toBeVisible();
 await page.screenshot({path:'test-results/playground.png',fullPage:true});expect(errors).toEqual([]);
});
test.beforeEach(async({page},info)=>{if(!info.title.startsWith('guided'))await page.addInitScript(()=>localStorage.setItem('rail-tour-done','1'));});
test('paper method reruns Eq 1 and keeps the benchmark labeled',async({page})=>{
 await page.goto('/');await expect(page.getByText('€77.20',{exact:true})).toBeVisible();
 const slider=page.getByRole('slider',{name:/Intermediate stops/});await slider.focus();await slider.press('ArrowRight');await page.getByRole('button',{name:'Run calculation'}).click();await expect(page.getByText('€79.00',{exact:true})).toBeVisible();
 await expect(page.getByText(/full COR8 optimization has not been independently reproduced/)).toBeVisible();await page.screenshot({path:'test-results/paper.png',fullPage:true});
 await page.getByRole('button',{name:'Recalculate the comparison'}).click();await expect(page.getByText('+6.8%',{exact:true})).toBeVisible();await expect(page.getByText('1,676 additional riders / day')).toBeVisible();
});
test('free station placement updates the model only after running',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Playground',exact:true}).click();
 await page.getByRole('button',{name:'Add a station',exact:true}).first().click();const map=page.locator('.leaflet-host');const box=(await map.boundingBox())!;await page.mouse.click(box.x+box.width*.55,box.y+box.height*.76);
 await expect(page.locator('.station-row')).toHaveCount(4);await expect(page.getByText('Changes waiting to run')).toBeVisible();await expect(page.getByRole('button',{name:'Play simulated day',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Run comparison',exact:true}).click();await expect(page.getByText('Results up to date')).toBeVisible();await page.getByRole('button',{name:'Play simulated day',exact:true}).click();await expect(page.getByRole('button',{name:'Pause simulated day',exact:true})).toBeVisible();await page.getByRole('button',{name:'Pause simulated day',exact:true}).click();
 await page.reload();await page.getByRole('button',{name:'Playground',exact:true}).click();await expect(page.locator('.station-row')).toHaveCount(4);
});
test('building overlap is advisory and suggested location can be applied',async({page})=>{
 const data=JSON.parse(fs.readFileSync('public/data/region.json','utf8'));
 let p:{lat:number;lng:number}|null=null;
 for(const feature of data.features){if(feature.properties.kind!=='building')continue;const ring=feature.geometry.coordinates[0] as number[][];const n=ring.length-1;const mid={lat:ring.slice(0,n).reduce((a,b)=>a+b[1],0)/n,lng:ring.slice(0,n).reduce((a,b)=>a+b[0],0)/n};if(inside(mid,ring)){p=mid;break;}}
 expect(p).not.toBeNull();await page.goto('/');await page.getByRole('button',{name:'Playground',exact:true}).click();await page.locator('.station-row').first().click();
 await page.getByLabel('Latitude',{exact:true}).fill(p!.lat.toFixed(5));await page.getByLabel('Longitude',{exact:true}).fill(p!.lng.toFixed(5));
 await expect(page.getByText('This point overlaps a mapped building. You can still experiment here.')).toBeVisible();await expect(page.getByRole('button',{name:'Run comparison',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:/Try near/}).click();await expect(page.getByLabel('Latitude',{exact:true})).toBeVisible();
});
test('candidate benchmark, sources, and export work',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Playground',exact:true}).click();await expect(page.getByText('35 candidate plans checked')).toBeVisible();await page.getByRole('button',{name:'Try the best candidate plan'}).click();await expect(page.getByText(/Your plan matches the candidate benchmark/)).toBeVisible();
 await page.getByRole('button',{name:'Methods and sources',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByText(/not street routing/)).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export scenario'}).click();const download=await downloadPromise;expect(download.suggestedFilename()).toBe('rail-scenario.json');
});
test('mobile remains usable without horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Playground',exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();await page.screenshot({path:'test-results/mobile.png',fullPage:true});
 await page.getByRole('button',{name:'The paper',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();await page.screenshot({path:'test-results/paper-mobile.png',fullPage:true});
});
test('dragging a station changes both views, and paused trains keep their position',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Playground',exact:true}).click();
 const marker=page.locator('.station-marker-host').first();const b=(await marker.boundingBox())!;
 const before=await page.locator('.station-row').first().innerText();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+25,b.y+b.height/2+35,{steps:12});await page.mouse.up();
 await expect(page.locator('.station-row').first()).not.toHaveText(before);await expect(page.getByText('Changes waiting to run')).toBeVisible();await expect(page.getByRole('button',{name:'Try the best candidate plan'})).toBeDisabled();
 await page.getByRole('button',{name:'Run comparison',exact:true}).click();await page.getByRole('button',{name:'Geographic',exact:true}).click();await page.getByRole('button',{name:'Network',exact:true}).click();
 await page.getByRole('button',{name:'Restart simulated day'}).click();await page.getByRole('button',{name:'Play simulated day',exact:true}).click();await expect(page.locator('.day-controls strong')).not.toHaveText('06:00');await page.getByRole('button',{name:'Pause simulated day',exact:true}).click();
 const paused=await page.locator('.day-controls strong').innerText();await page.waitForTimeout(350);await expect(page.locator('.day-controls strong')).toHaveText(paused);await expect(page.locator('.train-marker').first()).toBeVisible();
});
