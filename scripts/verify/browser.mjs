// C14 defect classes: 375px horizontal overflow, missing meaningful text alternative,
// missing keyboard-operable next control. All browser requests are offline.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export async function inspect(page){
 const findings=[];
 const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
 if(layout.width!==375||Math.max(layout.scroll,layout.body)>375)findings.push('VIZ_OVERFLOW');
 const alternative=await page.locator('[data-text-alternative], #summaryRows').allTextContents();
 if(!alternative.some(x=>x.trim().length>=10))findings.push('VIZ_TEXT_ALTERNATIVE');
 const next=page.locator('#next'),counter=page.locator('#counter');
 if(await next.count()!==1||await counter.count()!==1||!await next.isEnabled())findings.push('VIZ_KEYBOARD');
 else{try{const before=await counter.textContent();await next.focus();await page.keyboard.press('Enter');if(await counter.textContent()===before)findings.push('VIZ_KEYBOARD');}catch{findings.push('VIZ_KEYBOARD');}}
 return findings;
}
let browser,output={status:'NOT RUN',reason:'Headless browser unavailable',fixtures:[],visualizations:[]};
try{const {chromium}=await import('playwright');browser=await chromium.launch({headless:true});}
catch{mkdirSync('reports',{recursive:true});writeFileSync('reports/phase1-browser.json',JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output));process.exit(2);}
try{
 const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true});
 await page.route(/^https?:\/\//,r=>r.abort());
 const root=resolve('scripts/verify/fixtures/C14');
 for(const kind of ['pass','fail'])for(const name of readdirSync(resolve(root,kind)).filter(x=>x.endsWith('.json')).sort()){
  const fixture=JSON.parse(readFileSync(resolve(root,kind,name),'utf8'));
  await page.setContent(fixture.html);const codes=await inspect(page);
  output.fixtures.push({name,kind,codes,ok:kind==='pass'?!codes.length:codes.includes(fixture.expected)});
 }
 for(const name of readdirSync('visualizations').filter(x=>x.endsWith('.html')).sort()){
  await page.goto(pathToFileURL(resolve('visualizations',name)).href,{waitUntil:'domcontentloaded'});
  const sessionOptions=await page.locator('#lessonSelect option').evaluateAll(xs=>xs.map(x=>x.value));
  for(const session of sessionOptions.length?sessionOptions:['']){
   if(session)await page.locator('#lessonSelect').selectOption(session);
   const codes=await inspect(page);output.visualizations.push({name,session,codes});
  }
 }
 output.status=output.fixtures.every(x=>x.ok)&&output.visualizations.length&&output.visualizations.every(x=>!x.codes.length)?'PASS':'FAIL';
 output.reason='375px, text alternative and native keyboard activation only; theme, print, PNG and visual semantic review not covered';
}catch{output.status='ERROR';output.reason='Browser check execution error';}
finally{await browser.close();}
mkdirSync('reports',{recursive:true});writeFileSync('reports/phase1-browser.json',JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output));process.exit(output.status==='PASS'?0:1);
