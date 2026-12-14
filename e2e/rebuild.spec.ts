import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {TOUR_KEY} from '../src/tour';

for(const mobile of [false,true])test(`paper reconstruction recalculates and exports ${mobile?'mobile':'desktop'}`,async({page})=>{
 if(mobile)await page.setViewportSize({width:390,height:844});
 await page.addInitScript(key=>localStorage.setItem(key,'complete'),TOUR_KEY);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.getByRole('button',{name:'Explore on my own',exact:true}).click();
 await page.getByRole('button',{name:'Rebuild the published checks',exact:true}).click();
 await expect(page.locator('.check-match')).toHaveCount(3);
 await expect(page.locator('.check-match').nth(0)).toHaveText('€46.88');await expect(page.locator('.check-match').nth(2)).toHaveText('18 min');
 await page.getByRole('button',{name:'Run all 32 plans',exact:true}).click();
 await expect(page.getByRole('heading',{name:'The best plan keeps 3 intermediate stops.'})).toBeVisible();
 await expect(page.getByRole('button',{name:/Best of all 32/})).toContainText('€3,480.11');
 await page.locator('.rebuild-output').screenshot({path:`test-results/rebuild-result-${mobile?'mobile':'desktop'}.png`});
 await page.getByRole('button',{name:'Show all 32 plans',exact:true}).click();await expect(page.locator('.plan-table tbody tr')).toHaveCount(32);
 await page.getByLabel('Inspect a tested plan').selectOption('0');await expect(page.locator('.rebuild-line')).toHaveAttribute('aria-label','Selected example stations: A, G');
 const stop=page.getByRole('slider',{name:/Delay at each intermediate stop/});await stop.focus();await stop.press('Home');
 await expect(page.getByText('Inputs changed. Run again to update the result.')).toBeVisible();await page.getByRole('button',{name:'Run all 32 plans',exact:true}).click();
 await expect(page.getByRole('heading',{name:'The best plan keeps 5 intermediate stops.'})).toBeVisible();
 await expect(page.getByRole('button',{name:/Best of all 32/})).toContainText('€5,063.72');
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download rebuilt results',exact:true}).click();const file=await pending;
 expect(file.suggestedFilename()).toBe('paper-rebuild-results.json');const data=JSON.parse(fs.readFileSync((await file.path())!,'utf8'));expect(data.plans).toHaveLength(32);expect(data.data.settings.stop).toBe(0);expect(data.bestMask).toBe(31);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();expect(errors).toEqual([]);
});
