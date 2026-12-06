export async function inspect(page){
 const findings=[];
 const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
 if(layout.width!==375||Math.max(layout.scroll,layout.body)>375)findings.push('VIZ_OVERFLOW');
 const alternative=await page.locator('[data-text-alternative], #summaryRows').allTextContents();
 if(!alternative.some(x=>x.trim().length>=10))findings.push('VIZ_TEXT_ALTERNATIVE');
 const next=page.locator('#next'),counter=page.locator('#counter');
 if(await next.count()!==1||await counter.count()!==1||!await next.isEnabled())findings.push('VIZ_KEYBOARD');
 else{try{
  if(!await next.isVisible()||await next.evaluate(e=>e.tabIndex)<0)throw Error('Next not tabbable');
  await page.evaluate(()=>document.activeElement?.blur());
  let reached=false;
  for(let i=0;i<200;i++){await page.keyboard.press('Tab');if(await next.evaluate(e=>document.activeElement===e)){reached=true;break;}}
  if(!reached)throw Error('Next not reachable via Tab');
  const before=await counter.textContent();await page.keyboard.press('Enter');
  if(await counter.textContent()===before)findings.push('VIZ_KEYBOARD');
 }catch{findings.push('VIZ_KEYBOARD');}}
 return findings;
}
