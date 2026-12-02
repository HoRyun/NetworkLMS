// Independent read-only browser navigation; loopback only, no Cloudflare or external requests.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {routeInventory,resolveRoute} from './routes.mjs';
const root=resolve('.'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
const report={urls:[],references:[],links:[],payloads:[],visualizations:[],external:'NOT RUN; blocked by offline policy'};
const pngURL='https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
let pngLibrary;try{pngLibrary=await readFile(resolve(root,'node_modules/html-to-image/dist/html-to-image.js'));}catch{}
let allowPinnedPNG=false;
const server=createServer(async(req,res)=>{
 try{const p=new URL(req.url,'http://localhost').pathname,f=resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
 if(!f.startsWith(root+sep)){res.writeHead(403).end();return;}
 const body=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'}).end(body);
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser,stage='launch';
try{
 browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():allowPinnedPNG&&pngLibrary&&route.request().url()===pngURL?route.fulfill({body:pngLibrary,contentType:'application/javascript'}):route.abort());
 const base=JSON.parse(await readFile('reports/baseline/study-contract.json','utf8')),lessons=base.tracks.network.lessons;
 const inventory=routeInventory(base,JSON.parse(await readFile('reports/baseline/other-contract.json','utf8')));
 const page=await ctx.newPage();page.setDefaultTimeout(5000);
 const scan=async label=>{
  const links=await page.locator('a[href]').evaluateAll(xs=>[...new Set(xs.map(x=>x.href))]);
  for(const l of links){
   if(!l.startsWith(origin+'/'))continue;
   const url=new URL(l);let valid=true;
   try{
    if(url.pathname==='/'||url.pathname==='/index.html'){
     const p=new URLSearchParams(url.hash.slice(1));
     if(p.has('lesson')||p.has('view'))valid=!!resolveRoute(url.hash,inventory);
     else if(url.hash)valid=await page.locator('[id]').evaluateAll((xs,id)=>xs.some(x=>x.id===id),decodeURIComponent(url.hash.slice(1)));
    }else{
     const r=await ctx.request.get(url.origin+url.pathname+url.search,{timeout:3000,maxRedirects:0});valid=r.ok();
     if(valid&&url.hash){const fragment=decodeURIComponent(url.hash.slice(1));valid=(r.headers()['content-type']??'').includes('text/html')&&await page.evaluate(({html,fragment})=>{const doc=new DOMParser().parseFromString(html,'text/html');return !!doc.getElementById(fragment)||[...doc.querySelectorAll('[name]')].some(e=>e.getAttribute('name')===fragment);},{html:await r.text(),fragment});}
    }
   }catch{valid=false;}
   // Strip ephemeral origin from deterministic output.
   report.links.push({label,path:url.pathname+url.search+url.hash,valid});
  }
 };
 // Prove the hidden-anchor detector on a synthetic, non-learner page.
 stage='hidden link probe';await page.setContent('<a hidden href="'+origin+'/__missing-verifier-probe__.html">hidden</a>');
 await scan('probe');report.hiddenLinkProbe=report.links.length===1&&report.links[0].valid===false;report.links=[];
 if(!report.hiddenLinkProbe)throw Error('Hidden link detector did not reject probe');
 const decodePNG=async bytes=>{
  if(bytes.length<=33||!bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))||bytes.readUInt32BE(16)===0||bytes.readUInt32BE(20)===0)return false;
  const decoded=await page.evaluate(async data=>{try{const bitmap=await createImageBitmap(new Blob([Uint8Array.from(data)],{type:'image/png'}));const out={width:bitmap.width,height:bitmap.height};bitmap.close();return out;}catch{return null;}},Array.from(bytes));
  return !!decoded&&decoded.width===bytes.readUInt32BE(16)&&decoded.height===bytes.readUInt32BE(20);
 };
 stage='PNG decoder probe';
 const fake=Buffer.alloc(40);Buffer.from('89504e470d0a1a0a','hex').copy(fake);fake.writeUInt32BE(1,16);fake.writeUInt32BE(1,20);
 const image=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;canvas.getContext('2d').fillRect(0,0,2,2);return canvas.toDataURL('image/png').split(',')[1];});
 report.pngProbe=!(await decodePNG(fake))&&await decodePNG(Buffer.from(image,'base64'));
 if(!report.pngProbe)throw Error('PNG decoder probe failed');
 // Verify aliases against actual browser navigation, not merely string whitelisting.
 stage='legacy route probes';await page.goto(origin+'/#lesson=w01-d01',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#topic-select')?.value==='w01-d01/am',{},{timeout:5000});
 const defaultLesson=!!resolveRoute('#lesson=w01-d01',inventory);
 await page.goto(origin+'/#view=evidence&track=network',{waitUntil:'domcontentloaded'});
 const evidence=page.locator('#rail-shortcuts a[aria-current="page"]');
 await evidence.waitFor({state:'attached'});
 const evidenceView=(await evidence.getAttribute('href'))==='#view=evidence&track=network'&&!!resolveRoute('#view=evidence&track=network',inventory);
 report.routeProbe=defaultLesson&&evidenceView;
 if(!report.routeProbe)throw Error('Legacy route probe failed');
 for(const l of lessons){
  stage='lesson navigation';await page.goto('about:blank');const errors=[];const onerror=e=>errors.push(e.message);page.on('pageerror',onerror);
  try{
   await page.goto(origin+'/'+l.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(id=>document.querySelector('#topic-select')?.value.replace(/\/$/,'')===id.replace(/\/$/,''),l.id,{timeout:5000});
   report.urls.push({id:l.id,pass:errors.length===0});
   const b=page.locator('#concept-mastery').getByRole('button',{name:'공식 출처',exact:true});
   if(await b.count()!==1)report.references.push({id:l.id,pass:false,reason:'REFERENCE_TAB_MISSING'});
   else{
    await b.click();const d=page.locator('#concept-mastery details.mastery-references'),summary=d.locator('summary');
    const initial=await d.evaluate(x=>!x.open);await summary.focus();await page.keyboard.press('Enter');const opened=await d.evaluate(x=>x.open);const count=await d.locator('a[href]').count();await page.keyboard.press('Enter');const closed=await d.evaluate(x=>!x.open);
    report.references.push({id:l.id,pass:initial&&opened&&closed&&count>0,initial,opened,closed,count});
   }
   await scan(l.id+'/references');
   // Exercise original form handler on all frozen sessions; capture the real frontend payload before any external call.
   const payload=await page.evaluate(async()=>{const [id,slot]=document.querySelector('#topic-select').value.split('/');const expected=window.academyNetworkQuiz.lesson(id,slot,window.academyWeek.lessons,window.academyCommute).questions.map(q=>q[4]);let sent=null;window.academyNotion.save=async(_,value)=>{sent=JSON.parse(JSON.stringify(value));return 'https://www.notion.so/synthetic';};const fieldsets=[...document.querySelectorAll('#questions fieldset')];fieldsets.forEach((f,i)=>{const input=f.querySelector('input[value="'+expected[i]+'"]');if(input)input.checked=true;});document.querySelector('#quiz').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));document.querySelector('#actual-minutes').value='23';document.querySelector('#understanding-level').value='3';document.querySelector('#study-note').value='synthetic';await document.querySelector('#learning-log').onsubmit({preventDefault(){}});const score=document.querySelector('#score').textContent;document.querySelector('#record-sheet').close();return {sent,expected,score};});
   const expectedKeys=['id','slot','date','selections','actualMinutes','understandingLevel','note'].sort();const [lessonId,slot]=l.id.split('/');const sent=payload.sent;
   report.payloads.push({id:l.id,pass:!!sent&&JSON.stringify(Object.keys(sent).sort())===JSON.stringify(expectedKeys)&&sent.id===lessonId&&sent.slot===slot&&/^\d{4}-\d{2}-\d{2}$/.test(sent.date)&&JSON.stringify(sent.selections)===JSON.stringify(payload.expected)&&sent.actualMinutes===23&&sent.understandingLevel===3&&sent.note==='synthetic'&&payload.score.includes('100%')});
   const viz=page.locator('#concept-mastery').getByRole('button',{name:'시각화',exact:true});
   if(await viz.count()===1){await viz.click();const b=page.locator('#concept-mastery').getByRole('button',{name:'인터랙티브 HTML',exact:true});if(await b.count()===1){await b.click();await scan(l.id+'/visualization');}}
  }catch(e){report.urls.push({id:l.id,pass:false,reason:'BROWSER_NAVIGATION_OR_INTERACTION_ERROR'});}
  finally{page.off('pageerror',onerror);}
 }
 stage='visualization navigation';await page.goto(origin+'/visualizations/week-01-interactive.html',{waitUntil:'domcontentloaded'});
 const options=await page.locator('#lessonSelect option').evaluateAll(xs=>xs.map(x=>x.value));
 const fallbackBySession=new Map();
 for(const session of options){await page.locator('#lessonSelect').selectOption(session);await page.evaluate(()=>downloadImage());fallbackBySession.set(session,(await page.locator('#exportStatus').textContent()).includes('PNG 라이브러리를 불러오지 못했습니다'));}
 allowPinnedPNG=true;await page.reload({waitUntil:'load'});
 const menu=page.getByRole('button',{name:'Menu',exact:true});
 const theme=page.locator('button[onclick="cycleTheme()"]');
 const expected={light:{color:'rgb(15, 23, 42)',background:'rgb(250, 250, 249)'},dark:{color:'rgb(237, 237, 237)',background:'rgb(10, 10, 10)'}};
 const waitColors=async(color,background)=>{try{await page.waitForFunction(({color,background})=>{const c=getComputedStyle(document.body);return c.color===color&&c.backgroundColor===background;},{color,background},{timeout:2500});return true;}catch{return false;}};
 for(const session of options){
  stage='visualization select';await page.locator('#lessonSelect').selectOption(session);
  const modes=[];
  for(const want of ['light','dark']){
   stage='theme control';
   if(!await page.locator('html').evaluate((x,t)=>x.classList.contains('theme-'+t),want)){if(!await theme.isVisible())await menu.click();await theme.click();}
   const stable=await waitColors(expected[want].color,expected[want].background);
   const layout=await page.evaluate(()=>({className:document.documentElement.className,width:innerWidth,scroll:document.documentElement.scrollWidth,body:getComputedStyle(document.body).color,background:getComputedStyle(document.body).backgroundColor}));
   modes.push({theme:want,pass:stable&&layout.className==='theme-'+want&&layout.width===375&&layout.scroll<=375,color:layout.body,background:layout.background});
  }
  stage='print style';await page.emulateMedia({media:'print'});
  const printStable=await waitColors('rgb(0, 0, 0)','rgb(255, 255, 255)');
  const printStyle=await page.evaluate(()=>({color:getComputedStyle(document.body).color,background:getComputedStyle(document.body).backgroundColor}));
  stage='pdf generation';const pdf=await page.pdf({format:'A4',printBackground:true});await page.emulateMedia({media:'screen'});await waitColors(expected.dark.color,expected.dark.background);
  stage='PNG export';let pngExport='NOT RUN: pinned library unavailable';
  if(pngLibrary){try{
   if(!await theme.isVisible())await menu.click();
   const pending=page.waitForEvent('download',{timeout:15000});
   const [download]=await Promise.all([pending,page.getByRole('button',{name:/Download PNG/}).click()]);
   const stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const bytes=Buffer.concat(chunks);
   pngExport=await decodePNG(bytes)?'PASS':'FAIL';
  }catch{pngExport='FAIL';}}
  const fallback=fallbackBySession.get(session)===true;
  report.visualizations.push({session,modes,themePass:modes.every(x=>x.pass)&&modes[0].color!==modes[1].color,printPass:printStable&&pdf.subarray(0,5).toString()==='%PDF-'&&pdf.length>1000&&printStyle.color==='rgb(0, 0, 0)'&&printStyle.background==='rgb(255, 255, 255)',pngFallbackPass:fallback,pngExport});
 }
 await ctx.close();
}catch(e){report.error='BROWSER_RUNTIME_ERROR:'+stage;console.error('Runtime browser error at '+stage+': '+String(e.message).split('\n')[0]);}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
report.status=report.error?'ERROR':'EXECUTED';
await writeFile('reports/phase1-runtime-browser.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,urls:report.urls.filter(x=>x.pass).length,references:report.references.filter(x=>x.pass).length,payloads:report.payloads.filter(x=>x.pass).length,links:report.links.length,broken:report.links.filter(x=>!x.valid),visualizations:report.visualizations.length,themePass:report.visualizations.filter(x=>x.themePass).length,printPass:report.visualizations.filter(x=>x.printPass).length,pngFallbackPass:report.visualizations.filter(x=>x.pngFallbackPass).length,pngExportPass:report.visualizations.filter(x=>x.pngExport==='PASS').length,pngExportFail:report.visualizations.filter(x=>x.pngExport==='FAIL').length}));
if(report.error)process.exitCode=1;
