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
