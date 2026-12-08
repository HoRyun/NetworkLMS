import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import worker, { SessionWriter } from '../worker/index.mjs';

const sourceId = '00000000-0000-4000-8000-000000000000';
const pageUrl = 'https://www.notion.so/sample-record';
const workerOrigin = 'https://networklms.example.workers.dev';
const academyUrl = 'https://horyun.github.io/NetworkLMS/';
const clientId = 'mock-github-client';
const clientSecret = 'mock-github-client-secret';
let githubUserId = 122148247;
const githubCalls = [];
const pages = new Map();
const blocks = new Map();
const writers = new Map();
const calls = [];
let failUpdate = false;
const env = {
  CF_VERSION_METADATA: { id: 'mock-worker-version' },
  NOTION_TOKEN: 'mock-notion-token',
  NOTION_DATA_SOURCE_ID: sourceId,
  GITHUB_CLIENT_ID: clientId,
  GITHUB_CLIENT_SECRET: clientSecret,
  ACADEMY_URL: academyUrl,
  SESSION_WRITER: {
    getByName(name) {
      if (!writers.has(name)) writers.set(name, new SessionWriter(null, env));
      return writers.get(name);
    },
  },
};

globalThis.fetch = async (url, options) => {
  assert.equal(options.redirect, 'manual');
  if (url === 'https://github.com/login/oauth/access_token') {
    githubCalls.push('exchange');
    assert.equal(options.method, 'POST');
    assert.equal(options.body.get('client_id'), clientId);
    assert.equal(options.body.get('client_secret'), clientSecret);
    assert.equal(options.body.get('redirect_uri'), workerOrigin + '/auth/github/callback');
    assert.match(options.body.get('code_verifier'), /^[A-Za-z0-9_-]{43}$/);
    assert.equal(createHash('sha256').update(options.body.get('code_verifier')).digest('base64url'), challenge);
    assert.equal(options.body.get('code'), 'test-code');
    return Response.json({ access_token: 'mock-github-user-token' });
  }
  if (url === 'https://api.github.com/user') {
    githubCalls.push('profile');
    assert.equal(options.headers.Authorization, 'Bearer mock-github-user-token');
    return Response.json({ id: githubUserId, login: 'HoRyun' });
  }
  assert.equal(new URL(url).origin, 'https://api.notion.com');
  assert.equal(options.headers.Authorization, 'Bearer mock-notion-token');
  const path = new URL(url).pathname;
  const { method, body } = options;
  const data = body && JSON.parse(body);
  calls.push([method, path]);
  if (path === `/v1/data_sources/${sourceId}/query`) {
    const id = data.filter.title.equals;
    return Response.json({ results: [...pages.values()].filter((page) =>
      page.properties['Session ID'].title[0].text.content === id), has_more: false });
  }
  if (path === '/v1/pages' && method === 'POST') {
    assert.deepEqual(data.parent, { type: 'data_source_id', data_source_id: sourceId });
    const id = 'page-' + (pages.size + 1);
    const page = { id, url: pageUrl, properties: data.properties };
    pages.set(id, page);
    blocks.set(id, data.children.map((block) => ({ ...block, id: id + '-0' })));
    return Response.json(page);
  }
  const [, , kind, id, children] = path.split('/');
  if (kind === 'pages' && method === 'PATCH') {
    if (failUpdate) {
      failUpdate = false;
      return Response.json({}, { status: 502 });
    }
    const page = pages.get(id);
    Object.assign(page.properties, data.properties);
    return Response.json(page);
  }
  if (kind === 'blocks' && children) {
    const current = blocks.get(id);
    if (method === 'PATCH') current.push({ ...data.children[0], id: id + '-' + current.length });
    return Response.json({ results: current, next_cursor: null });
  }
  if (kind === 'blocks' && method === 'PATCH') {
    for (const entries of blocks.values()) {
      const block = entries.find((entry) => entry.id === id);
      if (block) {
        Object.assign(block, data);
        return Response.json(block);
      }
    }
  }
  throw new Error(method + ' ' + path);
};

const body = {
  id: 'w01-d01', slot: 'am', date: '2026-11-29',
  selections: [1, 2, 1, 1, 0, 2, 1],
  actualMinutes: 34, understandingLevel: 2, note: '개인 학습 질문',
};
const loginRequest = new Request(workerOrigin + '/save');
const unconfigured = await worker.fetch(loginRequest, { ...env, GITHUB_CLIENT_SECRET: '' });
assert.equal(unconfigured.status, 503);
assert.match(unconfigured.headers.get('Content-Type'), /^text\/html/);
assert.equal(unconfigured.headers.get('X-NetworkLMS-Version'), 'mock-worker-version');
const unconfiguredHtml = await unconfigured.text();
assert.match(unconfiguredHtml, /GITHUB_CLIENT_SECRET/);
assert.doesNotMatch(unconfiguredHtml, /GITHUB_CLIENT_ID/);
assert.doesNotMatch(unconfiguredHtml, new RegExp(clientId));
assert.equal((await worker.fetch(new Request(workerOrigin.replace('https:', 'http:') + '/save'), env)).status, 403);

const form = await worker.fetch(loginRequest, env);
assert.equal(form.status, 200);
assert.match(await form.text(), /href="\/auth\/github">GitHub로 로그인/);
assert.match(form.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);

const login = await worker.fetch(new Request(workerOrigin + '/auth/github'), env);
assert.equal(login.status, 303);
const authorize = new URL(login.headers.get('Location'));
assert.equal(authorize.origin, 'https://github.com');
assert.equal(authorize.pathname, '/login/oauth/authorize');
assert.equal(authorize.searchParams.get('client_id'), clientId);
assert.equal(authorize.searchParams.get('redirect_uri'), workerOrigin + '/auth/github/callback');
assert.equal(authorize.searchParams.get('scope'), '');
assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256');
const challenge = authorize.searchParams.get('code_challenge');
assert.match(challenge, /^[A-Za-z0-9_-]{43}$/);
const state = authorize.searchParams.get('state');
assert.match(state, /^[0-9a-f]{64}$/);
const startCookie = login.headers.get('Set-Cookie').split(';')[0];

function callback(receivedState = state, cookieValue = startCookie) {
  const target = workerOrigin + '/auth/github/callback?code=test-code&state=' + receivedState;
  return worker.fetch(new Request(target, { headers: { Cookie: cookieValue } }), env);
}

assert.equal((await callback('0'.repeat(64))).status, 401);
assert.equal((await callback(state, '')).status, 401);
assert.deepEqual(githubCalls, []);

githubUserId = 1;
const wrongAccount = await callback();
assert.equal(wrongAccount.status, 403);
assert.equal(wrongAccount.headers.get('Set-Cookie'), null);

githubUserId = 122148247;
const loggedIn = await callback();
assert.equal(loggedIn.status, 303);
assert.equal(loggedIn.headers.get('Location'), '/save');
const [setCookie, clearLoginCookie] = loggedIn.headers.getSetCookie();
assert.match(setCookie, /^__Host-networklms-session=\d+\.122148247\.[0-9a-f]{64};/);
assert.match(setCookie, /Path=\/; Secure; HttpOnly; SameSite=Lax/);
assert.match(clearLoginCookie, /^__Host-networklms-github-login=; Max-Age=0/);

const cookie = setCookie.split(';')[0];
const alteredCookie = cookie.slice(0, -1) + (cookie.endsWith('0') ? '1' : '0');

function send(data = body, session = cookie, origin = workerOrigin, route = '/api/learning-log') {
  return worker.fetch(new Request(workerOrigin + route, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', Origin: origin,
      ...(session && { Cookie: session }),
    },
    body: JSON.stringify(data),
  }), env);
}

assert.equal((await send(body, '')).status, 401);
assert.equal((await send(body, alteredCookie)).status, 401);
assert.equal((await send(body, cookie, 'https://other.example.test')).status, 403);
assert.equal((await send({ ...body, date: '2026-02-30' })).status, 400);
assert.equal((await send({ ...body, actualMinutes: -1 })).status, 400);
assert.equal((await send({ ...body, slot: 'constructor' })).status, 400);
assert.equal((await send({ ...body, selections: [1] })).status, 400);
assert.equal((await send({ ...body, selections: [1, 2, 1, 1, 0, 2, 3] })).status, 400);
assert.equal((await send({ ...body, note: '가'.repeat(5000) })).status, 413);
assert.deepEqual(calls, []);

const bridge = await worker.fetch(new Request(workerOrigin + '/save', {
  headers: { Cookie: cookie },
}), env);
assert.equal(bridge.status, 200);
assert.match(bridge.headers.get('content-security-policy'), /frame-ancestors 'none'/);
assert.match(await bridge.text(), /academy-notion-ready/);

const results = await Promise.all([send(), send()]);
assert.deepEqual(await Promise.all(results.map((result) => result.json())), [{ url: pageUrl }, { url: pageUrl }]);
assert.equal(calls.filter(([method, path]) => method === 'POST' && path === '/v1/pages').length, 1);
assert.equal(pages.size, 1);
const page = pages.get('page-1');
assert.equal(page.properties['Session ID'].title[0].text.content, '2026-11-29|출근|w01-d01');
assert.equal(page.properties['Quiz Score'].number, 100);
assert.equal(page.properties['Planned Minutes'].number, 40);
assert.equal(page.properties.Status.select.name, '일부 완료');
assert.equal(page.properties['Lesson URL'].url, academyUrl + '#lesson=w01-d01&session=am');
assert.equal(blocks.get(page.id).length, 1);

const manual = { id: 'manual', paragraph: { rich_text: [] } };
blocks.set(page.id, [manual]);
page.properties.Status = { select: { name: '완료' } };
const retry = { ...body, selections: [0, 2, 1, 1, 0, 2, 1], actualMinutes: null, understandingLevel: null, note: '' };
failUpdate = true;
assert.equal((await send(retry)).status, 502);
assert.equal((await send(retry)).status, 200);
assert.equal(page.properties['Quiz Score'].number, 86);
assert.equal(page.properties.Status.select.name, '완료');
assert.equal(page.properties['Actual Minutes'].number, 34);
assert.equal(page.properties['Understanding Level'].number, 2);
assert.equal(page.properties.Questions.rich_text[0].text.content, '개인 학습 질문');
assert.equal(blocks.get(page.id).length, 2);
assert.equal(blocks.get(page.id)[0], manual);
assert.match(blocks.get(page.id)[1].paragraph.rich_text[2].text.content, /오답/);

// Phase 3b: old and new endpoints must not silently cross-grade.
const revisedLesson = globalThis.academyNetworkQuiz.lesson(body.id, body.slot, globalThis.academyWeek.lessons, globalThis.academyCommute);
const revisedBody = { ...body, date: '2026-11-30', quizRevision: revisedLesson.quizRevision, selections: revisedLesson.questions.map(q => q[4]) };
assert(revisedBody.quizRevision);
const callCount = calls.length;
assert.equal((await send(revisedBody)).status, 409);
assert.equal((await send(body, cookie, workerOrigin, '/api/learning-log-v2')).status, 409);
assert.equal((await send({...revisedBody, quizRevision:'wrong'}, cookie, workerOrigin, '/api/learning-log-v2')).status, 409);
assert.equal((await send({...revisedBody, quizRevision:'week01-phase3b-20261205-r2'}, cookie, workerOrigin, '/api/learning-log-v2')).status, 409);
assert.equal(calls.length, callCount);
assert.equal((await send(revisedBody, cookie, workerOrigin, '/api/learning-log-v2')).status, 200);
const revisedPage = [...pages.values()].find(x=>x.properties['Session ID'].title[0].text.content==='2026-11-30|출근|w01-d01');
assert.equal(revisedPage.properties['Quiz Score'].number,100);
assert(blocks.get(revisedPage.id)[0].paragraph.rich_text[1].text.content.includes(revisedBody.quizRevision));
assert.equal((await send(revisedBody,'',workerOrigin,'/api/learning-log-v2')).status,401);
assert.equal((await send(revisedBody,cookie,'https://other.example.test','/api/learning-log-v2')).status,403);

pages.set('duplicate', { ...page, id: 'duplicate' });
assert.equal((await send()).status, 409);

console.log('Notion save: access, request validation, concurrent writes, retries and existing notes passed');


 // Gemini API is mocked; no real question, secret, or paid request is sent.
const academyOrigin = new URL(academyUrl).origin;
const geminiEnv = { ...env, GEMINI_API_KEY: 'mock-gemini-key' };
const previousFetch = globalThis.fetch;
let geminiCalls = 0;
let geminiStatus = 200;
let geminiResult = { candidates: [{ content: { parts: [{ thought: true, text: 'internal' }, { text: 'MAC: Media Access Control' }] }, finishReason: 'STOP' }] };
globalThis.fetch = async (url, options) => {
  if (new URL(url).origin !== 'https://generativelanguage.googleapis.com') return previousFetch(url, options);
  geminiCalls++;
  assert.match(url, /\/v1beta\/models\/gemini-3\.5-flash-lite:generateContent$/);
  assert.equal(options.method, 'POST');
  assert.equal(options.headers['x-goog-api-key'], 'mock-gemini-key');
  assert.equal(options.redirect, 'manual');
  const payload = JSON.parse(options.body);
  assert.match(payload.systemInstruction.parts[0].text, /약어/);
  assert.match(payload.contents[0].parts[0].text, /MAC/);
  assert.equal(payload.generationConfig.maxOutputTokens, 1400);
  return Response.json(geminiResult, { status: geminiStatus });
};
function geminiSession(session = cookie, origin = workerOrigin, config = geminiEnv) {
  return worker.fetch(new Request(workerOrigin + '/api/gemini/session', {
    method: 'POST', headers: { Origin: origin, ...(session && { Cookie: session }) },
  }), config);
}
assert.equal((await geminiSession('')).status, 401);
assert.equal((await geminiSession(alteredCookie)).status, 401);
assert.equal((await geminiSession(cookie, academyOrigin)).status, 403);
assert.equal((await geminiSession(cookie, workerOrigin, env)).status, 503);
const sessionResponse = await geminiSession();
assert.equal(sessionResponse.status, 200);
assert.match(sessionResponse.headers.get('Cache-Control'), /no-store/);
const { token: geminiToken, expiresAt } = await sessionResponse.json();
assert.ok(expiresAt > Date.now() && expiresAt <= Date.now() + 30 * 60 * 1000);
const changedToken = geminiToken.slice(0, -1) + (geminiToken.endsWith('0') ? '1' : '0');
const askBody = { question: 'MAC이란?', lesson: 'Ethernet' };
function ask(data = askBody, token = geminiToken, origin = academyOrigin, config = geminiEnv) {
  return worker.fetch(new Request(workerOrigin + '/api/gemini/ask', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(data),
  }), config);
}
const preflight = await worker.fetch(new Request(workerOrigin + '/api/gemini/ask', { method: 'OPTIONS', headers: { Origin: academyOrigin } }), geminiEnv);
assert.equal(preflight.status, 204);
assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), academyOrigin);
assert.match(preflight.headers.get('Access-Control-Allow-Headers'), /Authorization/);
assert.equal((await ask(askBody, '', academyOrigin)).status, 401);
assert.equal((await ask(askBody, changedToken)).status, 401);
assert.equal((await ask(askBody, geminiToken, 'https://other.example.test')).status, 403);
assert.equal((await ask({ question: '' })).status, 400);
assert.equal((await ask({ question: '가'.repeat(1501) })).status, 400);
assert.equal((await ask({ ...askBody, lesson: 'x'.repeat(161) })).status, 400);
assert.equal((await ask(askBody, geminiToken, academyOrigin, env)).status, 503);
assert.equal(geminiCalls, 0);
const answered = await ask();
assert.equal(answered.status, 200);
assert.equal(answered.headers.get('Access-Control-Allow-Origin'), academyOrigin);
assert.deepEqual(await answered.json(), { answer: 'MAC: Media Access Control' });
geminiStatus = 429;
assert.equal((await ask()).status, 429);
geminiStatus = 403;
assert.equal((await ask()).status, 503);
geminiStatus = 500;
assert.equal((await ask()).status, 502);
geminiStatus = 503;
const unavailable = await ask();
assert.equal(unavailable.status, 503);
assert.match((await unavailable.json()).error, /GOOGLE_HTTP_503/);
geminiStatus = 200;
geminiResult = { candidates: [] };
assert.equal((await ask()).status, 422);
geminiResult = { candidates: [{ content: { parts: [{ text: 'MAC explanation' }] }, finishReason: 'MAX_TOKENS' }] };
assert.match((await (await ask()).json()).answer, /답변 길이 제한/);
assert.equal(geminiCalls, 7);
assert.equal((await ask(askBody, geminiToken, academyOrigin, { ...geminiEnv, GEMINI_API_KEY: 'invalid\u00a0key' })).status, 503);
assert.equal(geminiCalls, 7);
globalThis.fetch = async () => { throw new TypeError('sensitive error text'); };
const transportFailure = await ask();
assert.equal(transportFailure.status, 502);
assert.match((await transportFailure.json()).error, /UPSTREAM_FETCH_TypeError/);
globalThis.fetch = async () => { throw new DOMException('timeout', 'TimeoutError'); };
assert.equal((await ask()).status, 504);
globalThis.fetch = async () => new Response('not JSON');
const badJson = await ask();
assert.equal(badJson.status, 502);
assert.match((await badJson.json()).error, /UPSTREAM_DECODE_SyntaxError/);
globalThis.fetch = previousFetch;
console.log('Gemini: authenticated session, CORS, request validation, response handling and upstream errors passed');
