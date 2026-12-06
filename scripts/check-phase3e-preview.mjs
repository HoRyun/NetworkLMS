import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('phase3e-preview'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');const f=resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();const b=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'}).end(b);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port+'/#lesson=w01-d01&session=am');
 const pick=page.locator('#topic-select');await pick.waitFor();const keys=await pick.locator('option').evaluateAll(opts=>opts.map(o=>o.value));assert.equal(keys.length,12);
 const btn=n=>page.getByRole('button',{name:n,exact:true});
 const lab=page.locator('.phase3e-lab');
 for(const k of keys){await pick.selectOption(k);await page.waitForFunction(k=>document.querySelector('#topic-select').value===k&&location.hash.includes('lesson='+k.split('/')[0]),k);await page.waitForTimeout(75);
  await btn('실습').click();await lab.waitFor();assert((await lab.innerText()).includes('미검증 미리보기'));
  await btn('정상 / 장애').click();await lab.getByRole('button',{name:'정상',exact:true}).click();assert((await lab.innerText()).includes('DELIVERED'));
  await lab.getByRole('button',{name:'장애',exact:true}).click();assert((await lab.innerText()).includes('BLACKHOLE'));
  await btn('패킷 캡처').click();assert(await btn('PCAP 다운로드').isVisible());
  await lab.getByRole('button',{name:'왼쪽 ARP + Echo',exact:true}).click();await lab.getByRole('button',{name:'icmp.type == 8',exact:true}).click();assert((await lab.innerText()).includes('1 / 4개 표시'));
  await lab.getByRole('button',{name:'전체',exact:true}).click();assert((await lab.innerText()).includes('4 / 4개 표시'));
  await btn('설정 / 확인').click();assert((await lab.innerText()).includes('ip routing'));
  await btn('결과 정리').click();await btn('모범 답안 확인').click();assert((await lab.innerText()).includes('모범 답안 · 자체 확인용'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+k);
  await btn('실습 자료').click();assert(await page.locator('#activity-section').isVisible());}
 await btn('가상 실습').click();await btn('패킷 캡처').click();await lab.getByRole('button',{name:'왼쪽 ARP + Echo',exact:true}).click();
 const pending=page.waitForEvent('download');await btn('PCAP 다운로드').click();const dl=await pending;assert.equal(dl.suggestedFilename(),'week01-v01-left.pcap');assert.deepEqual(await readFile(await dl.path()),await readFile(root+'/labs/week01-v01-left.pcap'));
 assert.equal(await page.locator('meta[name="academy-notion-worker"]').count(),0);assert.deepEqual(errors,[]);
 console.log('12 lab tabs at 375px, normal/failure, filter, downloadable PCAP, self-check, existing lab access.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
