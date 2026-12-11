import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';

// DR replication learning path: 375x812 smoke test (no overflow, no errors, core flows work).
const root = resolve('.');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = createServer(async (req, res) => {
  try {
    let pathname = new URL(req.url, 'http://localhost').pathname;
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = resolve(root, '.' + pathname);
    if (!file.startsWith(root + '/')) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/paths/dr-replication/');
  const fit = async label => {
    const s = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    assert(s.w <= s.vw + 1, label + ' horizontal overflow ' + JSON.stringify(s));
  };
  const tab = name => page.getByRole('tab', { name, exact: true });
  await fit('map');
  assert.equal(await page.locator('#order-list > li').count(), 8);
  await page.locator('[data-part="l-dsw-peer"]').click();
  assert(await page.locator('#part-info').isVisible());

  // Diagnosis: 7 questions, always pick the first choice.
  await tab('진단').click();
  for (let i = 0; i < 7; i++) {
    await page.locator('#panel-diag .choices button').first().click();
    await page.locator('#panel-diag').getByRole('button', { name: '찍었어요' }).click();
    await page.locator('#panel-diag .feedback').waitFor();
    await page.locator('#panel-diag').getByRole('button', { name: i < 6 ? '다음 문항' : '결과 보기' }).click();
  }
  assert(await page.locator('#panel-diag table.levels').isVisible());
  await fit('diag');

  // Learn: every view of every chunk renders without overflow.
  await tab('개념').click();
  for (let c = 0; c < 7; c++) {
    await page.locator('#panel-learn .chunk-pick button').nth(c).click();
    for (const v of ['설명', '예시', '점검', '깊게', 'AI와']) {
      await page.locator('#panel-learn .subtabs').nth(1).getByRole('button', { name: v, exact: true }).click();
      await fit('chunk ' + (c + 1) + ' ' + v);
    }
  }

  // Explain-back raises chunk 1 to level 2 once diagnosis has level 1.
  await page.locator('#panel-learn .chunk-pick button').first().click();
  await page.locator('#panel-learn .subtabs').nth(1).getByRole('button', { name: '점검', exact: true }).click();
  for (let i = 0; i < 2; i++) {
    const q = page.locator('#panel-learn .quiz').nth(i);
    if (await q.locator('.feedback').count()) continue;
    const correct = await page.evaluate(n => window.drPathData.chunks[0].diag[n].a, i);
    await q.locator('.choices button').nth(correct).click();
    await q.getByRole('button', { name: '확실해요' }).click();
  }
  await page.locator('#panel-learn textarea').fill('스위치는 출발지 MAC을 들어온 포트와 함께 배우고 목적지 MAC이 없으면 같은 VLAN에만 플러딩한다. VLAN이 다르면 L3 장비가 필요하다.');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: '다 썼어요, 스스로 점검하기' }).click();
  for (const cb of await page.locator('#panel-learn .checks input').all()) await cb.check();
  await tab('기록').click();
  assert.match(await page.locator('#panel-rec table.levels').innerText(), /설명 가능/);
  await fit('record');

  // Problems: locked until all chunks reach level 2; preview shows 10 problems with no answers.
  await tab('문제').click();
  assert(await page.locator('#panel-prob .lock').isVisible());
  await page.getByRole('button', { name: '그래도 미리 보기' }).click();
  assert.equal(await page.locator('#panel-prob .prob').count(), 10);
  await fit('problems');

  // Touch targets.
  const small = await page.evaluate(() => [...document.querySelectorAll('#path-screen button')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 43.5).map(b => b.textContent));
  assert.deepEqual(small, []);

  assert.deepEqual(errors, []);

  // Architecture overview links to the path.
  errors.length = 0;
  page.removeAllListeners('console');
  await page.goto(base + '/#view=overview&track=architecture');
  await page.waitForTimeout(300);
  assert(await page.locator('a[href="paths/dr-replication/"]').count() >= 1, 'architecture overview link');
  assert.deepEqual(errors, []);
  console.log('dr path ok');
} finally {
  await browser.close();
  server.close();
}
