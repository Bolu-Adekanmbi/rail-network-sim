import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {USD_RATE} from '../src/Currency';

for(const mobile of [false,true])test(`code tab traces real calculations and exposes source ${mobile?'mobile':'desktop'}`,async({page})=>{
 if(mobile)await page.setViewportSize({width:390,height:844});
 await page.goto('/');await page.getByRole('button',{name:'Explore on my own',exact:true}).click();
 await page.getByRole('button',{name:'Code',exact:true}).click();
 await expect(page.getByRole('heading',{name:'What happens behind Run?',exact:true})).toBeVisible();
 await expect(page.getByTestId('code-trace-total')).toHaveText('€77.20');
 await page.getByRole('slider',{name:/Intermediate stops in the code example/}).focus();await page.keyboard.press('ArrowRight');
 await expect(page.getByTestId('code-trace-total')).toHaveText('€79.00');
 await page.getByText('See how one station plan is scored',{exact:true}).click();
 await expect(page.locator('pre').filter({hasText:'export function scoreSmallPlan('})).toBeVisible();
 await expect(page.locator('pre').filter({hasText:'export function rebuildSmallCase('})).toContainText('scoreSmallPlan(mask');
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download paper model source',exact:true}).click();
 const file=await pending;expect(file.suggestedFilename()).toBe('paperModel.ts');
 expect(fs.readFileSync((await file.path())!,'utf8')).toBe(fs.readFileSync('src/paperModel.ts','utf8'));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.screenshot({path:`test-results/code-${mobile?'mobile':'desktop'}.png`,fullPage:true});
});

for(const mobile of [false,true])test(`currency display preserves EUR calculations ${mobile?'mobile':'desktop'}`,async({page})=>{
 if(mobile)await page.setViewportSize({width:390,height:844});
 await page.goto('/');await page.getByRole('button',{name:'Explore on my own',exact:true}).click();
 await expect(page.locator('.paper-result')).toContainText('€77.20');
 await page.getByRole('button',{name:'US dollars (USD)',exact:true}).click();
 await expect(page.locator('.paper-result')).toContainText(`$${(77.2*USD_RATE).toFixed(2)}`);
 await expect(page.getByRole('button',{name:'US dollars (USD)',exact:true})).toBeInViewport();
 await page.locator('.currency-bar summary').click();await page.locator('.currency-bar').screenshot({path:`test-results/currency-${mobile?'mobile':'desktop'}.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.getByRole('button',{name:'Rebuild the published checks',exact:true}).click();
 await expect(page.locator('.rebuild-checks')).toContainText('€46.88');
 await page.getByRole('button',{name:'Run all 32 plans',exact:true}).click();
 await expect(page.getByRole('button',{name:/Best of all 32/})).toContainText('$3,735.20');
 await page.getByRole('button',{name:'Playground',exact:true}).click();
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Export scenario',exact:true}).click();
 const download=await pending;const result=JSON.parse(fs.readFileSync((await download.path())!,'utf8'));
 expect(result.currency).toBe('EUR');expect(result.settings.value).toBe(12);
 await page.getByRole('button',{name:'Euros (EUR)',exact:true}).click();
 await page.getByRole('button',{name:'The paper',exact:true}).click();
 await expect(page.locator('.paper-result')).toContainText('€77.20');
});
