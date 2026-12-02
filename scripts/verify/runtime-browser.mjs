// Independent read-only browser navigation; loopback only, no Cloudflare or external requests.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('.'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
const report={urls:[],references:[],links:[],visualizations:[],external:'NOT RUN; blocked by offline policy'};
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
 await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const base=JSON.parse(await readFile('reports/baseline/study-contract.json','utf8')),lessons=base.tracks.network.lessons;
 const allowedLesson=new Set(lessons.map(l=>l.id.replace(/\/$/,'')));
 const page=await ctx.newPage();page.setDefaultTimeout(5000);
 const scan=async label=>{
  const links=await page.locator('a[href]').evaluateAll(xs=>[...new Set(xs.filter(x=>x.getClientRects().length).map(x=>x.href))]);
  for(const l of links){
   if(!l.startsWith(origin+'/'))continue;
   const url=new URL(l);let valid=true;
   try{
    if(url.pathname==='/'||url.pathname==='/index.html'){
     const p=new URLSearchParams(url.hash.slice(1)),lesson=p.get('lesson'),view=p.get('view');
     if(lesson)valid=allowedLesson.has([lesson,p.get('session')||''].join('/').replace(/\/$/,''));
     else if(view)valid=['home','topics','words','passages','review','architecture','english','concepts','mistakes'].includes(view);
     else if(url.hash)valid=await page.locator('[id]').evaluateAll((xs,id)=>xs.some(x=>x.id===id),decodeURIComponent(url.hash.slice(1)));
    }else{const r=await ctx.request.get(url.origin+url.pathname+url.search,{timeout:3000,maxRedirects:0});valid=r.ok();}
   }catch{valid=false;}
   // Strip ephemeral origin from deterministic output.
   report.links.push({label,path:url.pathname+url.search+url.hash,valid});
  }
 };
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
   const viz=page.locator('#concept-mastery').getByRole('button',{name:'시각화',exact:true});
   if(await viz.count()===1){await viz.click();const b=page.locator('#concept-mastery').getByRole('button',{name:'인터랙티브 HTML',exact:true});if(await b.count()===1){await b.click();await scan(l.id+'/visualization');}}
  }catch(e){report.urls.push({id:l.id,pass:false,reason:'BROWSER_NAVIGATION_OR_INTERACTION_ERROR'});}
  finally{page.off('pageerror',onerror);}
 }
 stage='visualization navigation';await page.goto(origin+'/visualizations/week-01-interactive.html',{waitUntil:'domcontentloaded'});
 const options=await page.locator('#lessonSelect option').evaluateAll(xs=>xs.map(x=>x.value));
 const menu=page.getByRole('button',{name:'Menu',exact:true});
 const theme=page.locator('button[onclick="cycleTheme()"]');
 for(const session of options){
  stage='visualization select';await page.locator('#lessonSelect').selectOption(session);
  const modes=[];
  for(const want of ['light','dark']){
   stage='theme function';await page.evaluate(want=>{if(!document.documentElement.classList.contains('theme-'+want))cycleTheme();},want);
   const layout=await page.evaluate(()=>({className:document.documentElement.className,width:innerWidth,scroll:document.documentElement.scrollWidth,body:getComputedStyle(document.body).color,background:getComputedStyle(document.body).backgroundColor}));
   modes.push({theme:want,pass:layout.className==='theme-'+want&&layout.width===375&&layout.scroll<=375,color:layout.body,background:layout.background});
  }
  stage='print style';await page.emulateMedia({media:'print'});
  const printStyle=await page.evaluate(()=>({color:getComputedStyle(document.body).color,background:getComputedStyle(document.body).backgroundColor}));
  stage='pdf generation';const pdf=await page.pdf({format:'A4',printBackground:true});await page.emulateMedia({media:'screen'});
  stage='offline PNG fallback';await page.evaluate(()=>downloadImage());
  const fallback=(await page.locator('#exportStatus').textContent()).includes('PNG 라이브러리를 불러오지 못했습니다');
  report.visualizations.push({session,modes,themePass:modes.every(x=>x.pass)&&modes[0].color!==modes[1].color,printPass:pdf.subarray(0,5).toString()==='%PDF-'&&pdf.length>1000&&printStyle.color==='rgb(0, 0, 0)'&&printStyle.background==='rgb(255, 255, 255)',pngFallbackPass:fallback,pngExport:'NOT RUN: external library blocked'});
 }
 await ctx.close();
}catch(e){report.error='BROWSER_RUNTIME_ERROR:'+stage;console.error('Runtime browser error at '+stage+': '+String(e.message).split('\n')[0]);}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
report.status=report.error?'ERROR':'EXECUTED';
await writeFile('reports/phase1-runtime-browser.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,urls:report.urls.filter(x=>x.pass).length,references:report.references.filter(x=>x.pass).length,links:report.links.length,broken:report.links.filter(x=>!x.valid),visualizations:report.visualizations.length,themePass:report.visualizations.filter(x=>x.themePass).length,printPass:report.visualizations.filter(x=>x.printPass).length,pngFallbackPass:report.visualizations.filter(x=>x.pngFallbackPass).length,pngExport:'NOT RUN'}));
if(report.error)process.exitCode=1;
