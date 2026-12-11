// Mobile smoke check for the 정보처리기사 실기 study pages (cert/jeongcheogi-practical/).
// At 375x812: no horizontal scroll on any tab, no console or page errors, quiz mounts,
// board and shorts move with buttons and keys, and a right-to-left swipe goes to the next card.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { chromium } from 'playwright';
const root=resolve('.');
const base='cert/jeongcheogi-practical';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{
  try{
    let pathname=new URL(req.url,'http://localhost').pathname;
    if(pathname.endsWith('/'))pathname+='index.html';
    const file=resolve(root,'.'+decodeURIComponent(pathname));
    if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});
    res.end(body);
  }catch{res.writeHead(404).end();}
});
const units=[];
for(const name of await readdir(base)){
  const p=join(base,name,'index.html');
  try{ if((await stat(p)).isFile()) units.push(name); }catch{ /* not a unit folder */ }
}
assert(units.length>=1,'no unit pages found');
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});
const noHScroll=async(page,where)=>{
  const [sw,cw]=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
  assert(sw<=cw,`${where}: horizontal scroll (${sw} > ${cw})`);
};
try{
  const open=async path=>{
    const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
    page.on('response',r=>{ if(r.status()>=400) errors.push(r.status()+' '+r.url()); });
    await page.goto(origin+path,{waitUntil:'load'});
    return {page,errors};
  };
  {
    const {page,errors}=await open(base+'/');
    await noHScroll(page,'hub');
    for(const u of units) assert(await page.locator(`a[href="${u}/"]`).count()>0,`hub links to ${u}`);
    assert.deepEqual(errors,[],'hub errors');
    await page.close();
  }
  for(const u of units){
    const {page,errors}=await open(`${base}/${u}/`);
    const where=t=>`${u}/${t}`;
    assert.equal(await page.getAttribute('#tab-quiz','aria-selected'),'true',where('opens on quiz'));
    assert(await page.locator('#lessonQuizApp *').count()>0,where('quiz mounted'));
    for(const tab of ['quiz','concept','viz','shorts','lab']){
      await page.click('#tab-'+tab);
      assert(await page.locator('#panel-'+tab).isVisible(),where(tab+' visible'));
      await noHScroll(page,where(tab));
      if(tab==='viz'){
        const cur=()=>page.locator('#boardApp [aria-current="step"]').innerText();
        const first=await cur();
        await page.locator('#boardApp .board-nav button',{hasText:'다음'}).click();
        assert.notEqual(await cur(),first,where('board next'));
        await page.keyboard.press('ArrowLeft');
        await noHScroll(page,where('board'));
      }
      if(tab==='shorts'){
        const title=()=>page.locator('#shortTitle').innerText();
        const t0=await title();
        const box=await page.locator('#shortCard').boundingBox();
        const y=box.y+box.height/2;
        await page.locator('#shortCard').dispatchEvent('pointerdown',{pointerId:7,clientX:box.x+box.width-20,clientY:y});
        await page.locator('#shortCard').dispatchEvent('pointerup',{pointerId:7,clientX:box.x+20,clientY:y});
        const t1=await title();
        assert.notEqual(t1,t0,where('swipe right-to-left goes next'));
        await page.locator('#shortCard').dispatchEvent('pointerdown',{pointerId:8,clientX:box.x+20,clientY:y});
        await page.locator('#shortCard').dispatchEvent('pointerup',{pointerId:8,clientX:box.x+box.width-20,clientY:y});
        assert.equal(await title(),t0,where('swipe left-to-right goes back'));
        await page.click('#shortNext');
        assert.equal(await title(),t1,where('next button'));
      }
    }
    assert.deepEqual(errors,[],where('errors'));
    await page.close();
  }
  console.log(`Cert mobile UI: hub and ${units.length} unit pages at 375x812 passed (no horizontal scroll, no errors, quiz, board, shorts swipe)`);
}finally{
  await browser.close();
  server.close();
}
