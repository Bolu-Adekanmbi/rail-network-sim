import {test,expect,type Page} from '@playwright/test';
import {TOUR,TOUR_KEY} from '../src/tour';
import {INITIAL} from '../src/model';

async function practice(page:Page,task:string){
 switch(task){
  case 'paper-checks':await page.getByRole('button',{name:'Rebuild the published checks',exact:true}).click();break;
  case 'paper-search':await page.getByRole('button',{name:'Run all 32 plans',exact:true}).click();break;
  case 'open-paper':await page.getByRole('button',{name:'The paper',exact:true}).click();break;
  case 'paper-edit':await page.getByRole('slider',{name:/Intermediate stops/}).focus();await page.keyboard.press('ArrowRight');break;
  case 'paper-component':await page.getByRole('button',{name:/Extra stops/}).click();break;
  case 'paper-run':await page.getByRole('button',{name:'Run calculation',exact:true}).click();break;
  case 'paper-recalc':await page.getByRole('button',{name:'Recalculate the comparison',exact:true}).click();break;
  case 'open-lab':await page.getByRole('button',{name:'Playground',exact:true}).click();break;
  case 'graph-layout':await page.getByRole('button',{name:'Geographic',exact:true}).click();break;
  case 'station-select':await page.locator('.station-row').first().click();break;
  case 'station-move':await page.getByLabel('Latitude',{exact:true}).fill('37.23150');break;
  case 'station-add-mode':await page.locator('[data-tour="add-station"]').click();break;
  case 'station-added':{if(page.viewportSize()!.width<850){await page.getByRole('button',{name:'Focus the highlighted control'}).click();await expect(page.getByRole('button',{name:'Place at map center',exact:true})).toBeFocused();await page.keyboard.press('Enter');}else{const b=(await page.locator('.leaflet-host').boundingBox())!;await page.mouse.click(b.x+b.width*.35,b.y+b.height*.28);}break;}
  case 'station-remove':await page.getByRole('button',{name:'Remove this station',exact:true}).click();break;
  case 'settings-open':await page.getByRole('button',{name:'Experiment settings',exact:true}).click();break;
  case 'settings-edit':await page.getByRole('slider',{name:/Stop delay/}).focus();await page.keyboard.press('ArrowRight');break;
  case 'lab-run':await page.getByRole('button',{name:'Run comparison',exact:true}).click();break;
  case 'candidate':await page.getByRole('button',{name:'Try the best candidate plan',exact:true}).click();break;
  case 'journey':await page.locator('.trip-rows button').first().click();break;
  case 'play':await page.getByRole('button',{name:'Play simulated day',exact:true}).click();break;
  case 'pause':await page.getByRole('button',{name:'Pause simulated day',exact:true}).click();break;
  case 'time-step':{const before=+(await page.getByRole('slider',{name:'Simulation time',exact:true}).inputValue());await page.getByRole('button',{name:'Step forward 5 simulated minutes',exact:true}).click();await expect(page.getByRole('slider',{name:'Simulation time',exact:true})).toHaveValue(String(before+5));break;}
  case 'export':{const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Export scenario',exact:true}).click();expect((await pending).suggestedFilename()).toBe('rail-scenario.json');break;}
  case 'reset':await page.getByRole('button',{name:'Reset',exact:true}).click();break;
  case 'open-code':await page.getByRole('button',{name:'Code',exact:true}).click();break;
  case 'open-sources':await page.getByRole('button',{name:'Sources',exact:true}).click();break;
  default:throw Error('Untested practice action: '+task);
 }
}

for(const mobile of [false,true])test(`complete guided learning and real practice ${mobile?'mobile':'desktop'}`,async({page})=>{
 test.setTimeout(150000);
 if(mobile)await page.setViewportSize({width:390,height:844});
 const saved=INITIAL.map((s,i)=>i===0?{...s,lat:37.23003}:s);
 await page.addInitScript(stations=>localStorage.setItem('rail-scenario',JSON.stringify({stations})),saved);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('dialog')).toBeVisible();
 await page.screenshot({path:`test-results/guide-welcome-${mobile?'mobile':'desktop'}.png`});
 for(let index=0;index<TOUR.length;index++){
  const s=TOUR[index],guide=page.locator('.learning-guide');
  await expect(guide).toHaveAttribute('data-guide-step',s.id);
  await page.waitForTimeout(180); // Allow the deliberate focus/scroll transition before interacting.
  if(s.task){
   await expect(guide.getByRole('button',{name:'Next',exact:true})).toBeDisabled();
   await practice(page,s.task);
   await expect(guide.locator('.guide-task')).toHaveClass(/task-done/);
   if(s.id==='place-station')await page.waitForTimeout(200);
   if(['play','pause','time-step'].includes(s.id)){
    await expect(guide).toHaveClass(/guide-minimized/);await page.waitForTimeout(230);
    const graph=(await page.locator('[data-tour="graph"]').boundingBox())!;
    expect(graph.y).toBeGreaterThanOrEqual(0);expect(graph.y+graph.height).toBeLessThan(mobile?650:900);
    await expect(page.getByRole('button',{name:'Expand walkthrough'})).toBeVisible();
   }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  if(['paper-edit','place-station','read-scores','play'].includes(s.id))await page.screenshot({path:`test-results/guide-${s.id}-${mobile?'mobile':'desktop'}.png`});
  expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('rail-scenario')))! ).stations).toEqual(saved);
  await guide.getByRole('button',{name:index===0?'Start learning':index===TOUR.length-1?'Open my playground':'Next',exact:true}).click();
 }
 await expect(page.locator('.learning-guide')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'A stop closer. A trip slower?'})).toBeVisible();
 await expect(page.locator('.station-row').first()).toContainText('37.2300');
 expect(await page.evaluate(key=>localStorage.getItem(key),TOUR_KEY)).toBe('complete');expect(errors).toEqual([]);
});

test('every launch opens the guide with a visible choice to explore',async({page})=>{
 await page.addInitScript(key=>localStorage.setItem(key,'complete'),TOUR_KEY);
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 for(let launch=0;launch<2;launch++){
  await expect(page.locator('.learning-guide')).toHaveAttribute('data-guide-step','welcome');
  const explore=page.getByRole('button',{name:'Explore on my own',exact:true});
  await expect(explore).toBeInViewport();await expect(page.getByRole('button',{name:'Start learning',exact:true})).toBeInViewport();
  await explore.click();await expect(page.locator('.learning-guide')).toHaveCount(0);
  if(launch===0)await page.reload();
 }
});

test('chapter jump, skip, replay, and close preserve a saved plan',async({page})=>{
 await page.addInitScript(key=>localStorage.setItem(key,'dismissed'),TOUR_KEY);await page.goto('/');await page.getByRole('button',{name:'Explore on my own',exact:true}).click();
 await page.getByRole('button',{name:'Playground',exact:true}).click();await page.locator('.station-row').first().click();await page.getByLabel('Latitude',{exact:true}).fill('37.23555');
 const saved=await page.evaluate(()=>localStorage.getItem('rail-scenario'));
 await page.getByRole('button',{name:'Walkthrough',exact:true}).click();await page.getByRole('button',{name:'Walkthrough contents'}).click();await page.getByRole('button',{name:/Part 4.*Keep exploring/}).click();
 await expect(page.locator('.learning-guide')).toHaveAttribute('data-guide-step','play');await expect(page.getByRole('button',{name:'Play simulated day',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Skip this practice',exact:true}).click();await expect(page.locator('.learning-guide')).toHaveAttribute('data-guide-step','pause');
 await page.getByRole('button',{name:'Walkthrough',exact:true}).click();await expect(page.locator('.learning-guide')).toHaveAttribute('data-guide-step','welcome');await page.keyboard.press('Escape');
 await expect(page.locator('.learning-guide')).toHaveCount(0);await page.getByRole('button',{name:'Playground',exact:true}).click();await page.locator('.station-row').first().click();await expect(page.getByLabel('Latitude',{exact:true})).toHaveValue('37.23555');expect(await page.evaluate(()=>localStorage.getItem('rail-scenario'))).toBe(saved);
});
