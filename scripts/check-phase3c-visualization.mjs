import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const html=await readFile(new URL('../visualizations/week-01-interactive.html',import.meta.url));
const server=createServer((req,res)=>{
  if(new URL(req.url,'http://localhost').pathname!='/visualizations/week-01-interactive.html'){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const origin='http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true,reducedMotion:'reduce'});
 // Deterministic offline test; do not claim real CDN PNG coverage.
 await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/visualizations/week-01-interactive.html?session=w01-d02%2Fam');
 const session=page.locator('#lessonSelect'),condition=page.locator('#conditionSelect'),flow=page.locator('#flow button');
 const next=page.locator('#next'),prev=page.locator('#prev'),counter=page.locator('#counter');
 const fit=async(label)=>{
   const metrics=await page.evaluate(()=>({
    viewport:innerWidth,scroll:document.documentElement.scrollWidth,
    over:[...document.querySelectorAll('#lessonSelect,#conditionSelect,#flow button,#detail,#summaryRows,#noteBody,#termList')].filter(e=>e.getClientRects().length).map(e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right})).filter(r=>r.left< -1||r.right>innerWidth+1)
   }));
   assert(metrics.scroll<=metrics.viewport+1,label+' document overflow '+JSON.stringify(metrics));
   assert.equal(metrics.over.length,0,label+' element overflow '+JSON.stringify(metrics));
 };
 assert.equal(await session.inputValue(),'w01-d02/am');
 const units=await session.locator('option').evaluateAll(els=>els.map(e=>e.value));
 assert.equal(units.length,18);
 const network=units.filter(k=>k.startsWith('w01-'));
 assert.equal(network.length,12);
 let conditions=0;
 for(const key of network){
   await session.selectOption(key);
   assert.equal(await condition.locator('option').count(),2);
   assert(await page.locator('#termGroup').isVisible());
   for(const c of ['0','1']){
     await condition.selectOption(c);conditions++;
     const n=await flow.count();assert(n>=3);
     assert.equal(await page.locator('#summaryRows tr').count(),n);
     assert.equal(await flow.first().getAttribute('aria-pressed'),'true');
     assert(await prev.isDisabled());assert.equal((await counter.innerText()).trim(),'1 / '+n);
     await next.click();assert.equal((await counter.innerText()).trim(),'2 / '+n);
     await prev.click();assert(await prev.isDisabled());
     await flow.first().focus();await flow.first().press('End');assert(await next.isDisabled());
     assert.equal(await flow.last().getAttribute('aria-pressed'),'true');
     await flow.last().press('Home');assert(await prev.isDisabled());
     await flow.last().click();assert(await next.isDisabled());
     assert.equal(await flow.last().getAttribute('aria-pressed'),'true');
     await fit(key+' '+c);
   }
   await page.locator('#conceptNotes > details > summary').click();
   assert(await page.locator('#noteBody').isVisible());
   await fit(key+' expanded');
   await page.locator('#conceptNotes > details > summary').click();
 }
 assert.equal(conditions,24);
 await session.selectOption('w01-d02/am');await condition.selectOption('0');
 assert((await flow.nth(2).innerText()).includes('Identifier'));
 await condition.selectOption('1');assert((await flow.nth(1).innerText()).includes('Offset > 0'));
 await page.locator('.viz-menu-toggle').click();
 const theme=await page.locator('html').getAttribute('class');
 await page.locator('#vizMenuDropdown button').first().click();
 assert.notEqual(await page.locator('html').getAttribute('class'),theme);
 await fit('alternate theme');
 await page.locator('#vizMenuDropdown button').first().click();
 assert.equal(await page.locator('html').getAttribute('class'),theme);
 await page.keyboard.press('Escape');
 assert(!(await page.locator('#vizMenuDropdown').getAttribute('class')).includes('open'));
 // Actual browser print output; no real network/credentials.
 await page.emulateMedia({media:'print'});assert(!(await page.locator('.viz-menu').isVisible()));
 const pdf=await page.pdf({format:'A4',printBackground:true});assert(pdf.length>1000);assert.equal(pdf.subarray(0,4).toString(),'%PDF');
 await page.emulateMedia({media:'screen'});
 // Missing CDN has an explicit fallback; exercise download plumbing with a stub.
 await page.locator('.viz-menu-toggle').click();await page.getByRole('button',{name:'Download PNG'}).click();
 assert((await page.locator('#exportStatus').innerText()).includes('라이브러리'));
 await page.evaluate(()=>{window.htmlToImage={toPng:async()=> 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xl2kAAAAASUVORK5CYII='}});
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download PNG'}).click();
 const download=await downloadPromise;assert(download.suggestedFilename().endsWith('.png'));assert.equal(await download.failure(),null);
 for(const key of units.filter(k=>k.startsWith('cert/'))){
   await session.selectOption(key);assert.equal(await flow.count(),4);
   assert(!(await page.locator('#conditionGroup').isVisible()));assert(!(await page.locator('#conceptNotes').isVisible()));
   assert((await page.locator('#back').getAttribute('href')).includes('track=certification'));await fit(key);
 }
 await page.goto(origin+'/visualizations/week-01-interactive.html?session=invalid');
 assert.equal(await session.inputValue(),network[0]);assert.deepEqual(errors,[]);
 console.log('Phase 3c browser: 12 units / 24 conditions, 6 certification sessions, keyboard, 375px fit, theme, print PDF, offline PNG fallback and mocked download passed; live CDN export not tested.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
