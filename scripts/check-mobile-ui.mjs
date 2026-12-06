import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';
const root=resolve('.');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});
    res.end(await readFile(file));
  }catch{res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/#lesson=w01-d01&session=am');
 const visible=async selector=>assert(await page.locator(selector).isVisible(),selector+' should be visible');
 const hidden=async selector=>assert(!(await page.locator(selector).isVisible()),selector+' should be hidden');
 const button=name=>page.getByRole('button',{name,exact:true});
 const fit=async label=>{
   const size=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}));
   assert(size.w<=size.vw+1,label+' horizontal overflow '+JSON.stringify(size));
   assert(size.h<=size.vh*3,label+' exceeds two viewport scrolls '+JSON.stringify(size));
 };
 await visible('#topic-select'); await hidden('#sessions');await hidden('#packet-example');
 assert.equal(await page.locator('#topic-select option').count(),12);
 assert(!(await page.locator('.hero').innerText()).includes('2026.11.30'));
 const names=['개념','시각화','퀴즈','쇼츠','실습'];
 const keys=await page.locator('#topic-select option').evaluateAll(opts=>opts.map(x=>x.value));
 for(const key of keys){
   await page.locator('#topic-select').selectOption(key);
   await page.waitForFunction(k=>document.querySelector('#topic-select').value===k&&location.hash.includes('lesson='+k.split('/')[0]),key);
   await page.waitForTimeout(70);
   for(const name of names){
     await button(name).click();await fit(key+' '+name);
     assert.equal(await page.locator('.mastery-tabs button[aria-pressed=true]').count(),1);
   }
 }
 await page.locator('#topic-select').selectOption(keys[0]);await page.waitForTimeout(100);
 await button('쇼츠').click();
 const card=page.locator('.mastery-short'), counter=page.locator('.mastery-card-count');
 const cdp=await page.context().newCDPSession(page);
 const swipe=async(dx,dy=0)=>{
   await card.scrollIntoViewIfNeeded();
   const box=await card.boundingBox();
   assert(box&&box.width>220);
   const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   await send('touchStart',[{x,y}]);
   for(let i=1;i<=5;i++)await send('touchMove',[{x:x+dx*i/5,y:y+dy*i/5}]);
   await send('touchEnd',[]);
 };
 const cardNumber=async()=>Number((await counter.innerText()).split('/')[0].trim());
 assert.equal(await cardNumber(),1);
 await swipe(100);assert.equal(await cardNumber(),1,'first card cannot go back');
 await swipe(-100);assert.equal(await cardNumber(),2,'right-to-left swipe advances');
 await swipe(100);assert.equal(await cardNumber(),1,'left-to-right swipe returns');
 await swipe(20);assert.equal(await cardNumber(),1,'short swipe does not advance');
 await swipe(0,-65);assert.equal(await cardNumber(),1,'vertical swipe does not advance');
 const cardControls=page.locator('.mastery-card-controls');
 await cardControls.getByRole('button',{name:'다음 →',exact:true}).click();assert.equal(await cardNumber(),2);
 await cardControls.getByRole('button',{name:'← 이전',exact:true}).click();assert.equal(await cardNumber(),1);
 await card.focus();await card.press('ArrowRight');assert.equal(await cardNumber(),2);
 await card.press('ArrowLeft');assert.equal(await cardNumber(),1);
 const last=await page.locator('.mastery-card-dots button').count();
 await page.locator('.mastery-card-dots button').last().click();
 assert.equal(await cardNumber(),last);
 await swipe(-100);assert.equal(await cardNumber(),last,'last card cannot advance');
 await swipe(100);assert.equal(await cardNumber(),last-1);
 await cdp.detach();
 await button('시각화').click();await button('ping 프레임').click();await visible('#packet-example');
 await button('개념').click();await hidden('#packet-example');
 await button('시각화').click();await button('ping 프레임').click();await visible('#packet-example');
 await button('인터랙티브 HTML').click();assert((await page.getByRole('link',{name:'Visualize · 인터랙티브 HTML 열기'}).getAttribute('href')).startsWith('visualizations/week-01-interactive.html'));
 await button('개념').click();await button('✓ 개념 이해했어요').click();
 await button('용어집').click();await visible('#glossary-sheet');
 const term=await page.locator('#glossary-root .su-term').innerText();
 await button('한국어 → 영어').click();assert.notEqual(await page.locator('#glossary-root .su-term').innerText(),term);
 await page.locator('#glossary-root .su-flip').click();
 assert.equal(await page.locator('#glossary-root .su-answer').innerText(),term);
 await button('☆ 즐겨찾기').click();assert(await page.evaluate(()=>localStorage.getItem('networklms-study-v1').includes('"star":true')));
 await page.locator('#glossary-sheet [data-close-sheet]').click();await hidden('#glossary-sheet');
 await button('AI 질문').click();await visible('#ai-sheet');await page.locator('#chat-question').fill('ARP 동작 원리');assert((await page.locator('#chat-prompt').inputValue()).includes('ARP 동작 원리'));
 await button('학습로그').click();await visible('#chat-history');await hidden('#ai-question');
 await button('설정').click();await visible('#ai-settings');await hidden('#chat-history');
 await page.locator('#ai-sheet [data-close-sheet]').click();await hidden('#ai-sheet');
 await button('퀴즈').click();
 for(let i=0;i<20;i++){
   const correct=page.locator('#concept-mastery .su-choice[data-correct=yes]');
   if(await correct.count())await correct.click();else break;
   const record=button('학습 기록 확인');
   if(await record.count()){await record.click();await visible('#record-sheet');await visible('#score');await page.locator('#record-sheet [data-close-sheet]').click();break;}
   const next=button('다음 문제 →');if(await next.count())await next.click();else break;
 }
 assert(await page.locator('#score').textContent(),'legacy grading result missing');
 await page.reload();await visible('#topic-select');
 assert((await page.locator('#concept-mastery').innerText()).includes('이해했어요'));
 // Architecture course must use the same shared mastery template, with bounded mobile scroll.
 await page.goto('http://127.0.0.1:'+server.address().port+'/#view=home&track=architecture');
 await visible('#academy-dashboard');
 assert.equal(await page.locator('#track-links a').count(),3);
 const courseLinks=page.locator('#dashboard-content .review-links a[href*="unit="]');
 assert.equal(await courseLinks.count(),9);
 const courseHrefs=await courseLinks.evaluateAll(links=>links.map(a=>a.hash));
 // Seed legacy data and verify one-time migration without losing progress.
 await page.evaluate(()=>{localStorage.setItem('academy-architecture-v1',JSON.stringify({done:['02'],ratings:{'02-0':'help'},words:['NAS']}));localStorage.removeItem('academy-architecture-migrated-v2');});
 await page.reload();
 const scope=page.locator('.architecture-lesson .mastery-panel');
 const modes=['개념','시각화','카드학습','퀴즈','쇼츠','용어집','실습'];
 for(const hash of courseHrefs){
   await page.evaluate(h=>location.hash=h,hash);
   await page.waitForFunction(h=>location.hash===h&&document.querySelector('#dashboard-content .dashboard-card h2')?.textContent.startsWith(h.split('unit=')[1]+' · '),hash);
   assert.equal(await scope.locator('.mastery-tabs button').count(),7);
   for(const name of modes){
     await scope.getByRole('button',{name,exact:true}).click();
     await fit(hash+' '+name);
     assert.equal(await scope.locator('.mastery-tabs button[aria-pressed=true]').count(),1);
   }
   await scope.getByRole('button',{name:'개념',exact:true}).click();
   assert.equal(await scope.locator('.mastery-note').count(),1);
   const first=await scope.locator('.mastery-note h4').textContent();
   await scope.getByRole('button',{name:'다음 →',exact:true}).click();
   assert.notEqual(await scope.locator('.mastery-note h4').textContent(),first);
 }
 await page.evaluate(()=>location.hash='#view=topics&track=architecture&unit=01');
 await scope.getByRole('button',{name:'✓ 개념 이해했어요',exact:true}).click();
 await scope.getByRole('button',{name:'카드학습',exact:true}).click();
 await scope.locator('.su-flip').click();
 assert.equal(await scope.locator('.su-flip').getAttribute('aria-pressed'),'true');
 await scope.getByRole('button',{name:'퀴즈',exact:true}).click();
 await scope.getByRole('textbox',{name:'내 답'}).fill('가상 답안');
 await scope.getByRole('button',{name:'모범 답 확인',exact:true}).click();
 await scope.getByRole('button',{name:'스스로 맞힘',exact:true}).click();
 await scope.getByRole('button',{name:'쇼츠',exact:true}).click();
 const short=scope.locator('.mastery-short'),num=scope.locator('.mastery-card-count');
 const archCdp=await page.context().newCDPSession(page);
 const archSwipe=async dx=>{await short.scrollIntoViewIfNeeded();const b=await short.boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await archCdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=5;i++)await archCdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y}]});await archCdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 await archSwipe(-100);assert((await num.textContent()).startsWith('2 /'));
 await archSwipe(100);assert((await num.textContent()).startsWith('1 /'));await archCdp.detach();
 await scope.getByRole('button',{name:'용어집',exact:true}).click();await scope.locator('.su-flip').click();assert(await scope.locator('.su-full').textContent());
 await page.reload();await scope.getByRole('button',{name:'✓ 개념 이해했어요',exact:true}).waitFor();
 const arch=await page.evaluate(()=>JSON.parse(localStorage.getItem('networklms-study-v1')).items);
 assert.equal(arch['architecture:concepts::architecture/01'].status,'known');
 assert.equal(arch['architecture:concepts::architecture/02'].status,'known');
 assert.equal(arch['architecture:concepts:questions::01-0'].status,'known');
 assert.equal(arch['architecture:concepts:questions::02-0'].status,'review');
 assert.equal(arch['architecture:words::word:nas'].status,'known');
 await page.evaluate(()=>location.hash='#view=home&track=certification');
 await page.waitForFunction(()=>document.querySelector('#crumb').textContent==='정보처리기사');
 await page.evaluate(()=>location.hash='#view=home&track=network');
 await page.waitForFunction(()=>document.querySelector('#crumb').textContent==='네트워크 엔지니어 (CCNA)');
 assert.deepEqual(errors,[]);
 console.log('Mobile UI: 375x812, 12 topics, five tabs, sheet interactions, grading, storage and no page errors passed');
}finally{await browser.close();await new Promise(r=>server.close(r));}
