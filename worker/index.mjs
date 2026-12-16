import '../data/week-01.js';
import '../data/week-01-commute.js';
import '../data/week-01-assessment.js';
import '../js/network-quiz.js';
import { SaveError, saveToNotion } from './notion.mjs';
import {
  GITHUB_CALLBACK_PATH, GITHUB_LOGIN_PATH, GitHubLoginError,
  beginGithubLogin, completeGithubLogin, githubCredentials, hasGeminiAccess, hasGithubSession, issueGeminiAccess,
} from './github-auth.mjs';

import { GeminiError, askGemini } from './gemini.mjs';

const MAX_BODY_BYTES = 12_000;
const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function json(data, status = 200) {
  return Response.json(data, { status, headers });
}

function savePage(body, script = '', status = 200) {
  const nonce = crypto.randomUUID();
  return new Response(`<!DOCTYPE html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Academy 학습 기록 저장</title>
<style nonce="${nonce}">
  body{max-width:34rem;margin:3rem auto;padding:0 1rem;font:1rem/1.6 system-ui;color:#152838}
  h1{font-size:1.4rem}.login{display:inline-block;padding:.55rem .9rem;background:#12536b;color:#fff;border-radius:.55rem}
  .login:focus-visible{outline:3px solid #007c73;outline-offset:3px}
</style>
<h1>Academy 학습 기록 저장</h1>
${body}
${script ? `<script nonce="${nonce}">${script}</script>` : ''}
</html>`, {
    status,
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'same-origin',
    },
  });
}

function loginSetupPage(missing, versionId) {
  const names = missing.map((name) => '<li><code>' + name + '</code></li>').join('');
  const page = savePage(`<p>운영 Worker에서 다음 설정값을 읽지 못했습니다.</p><ul>${names}</ul>
    <p>networklms → Settings → Variables and Secrets → Production에서 위 항목을 확인해 주세요.</p>`, undefined, 503);
  if (versionId) page.headers.set('X-NetworkLMS-Version', versionId);
  return page;
}

function loginPage(status = 200, message = '') {
  return savePage(`${message ? '<p role="alert">' + message + '</p>' : ''}
    <p>학습 기록을 저장하려면 HoRyun 계정으로 로그인하세요.</p>
    <a class="login" href="${GITHUB_LOGIN_PATH}">GitHub로 로그인</a>`, undefined, status);
}

function bridgePage(academyOrigin) {
  return savePage('<p id="status" role="status">학습 페이지의 요청을 기다리는 중입니다.</p>', `
const academyOrigin = ${JSON.stringify(academyOrigin)};
const quizRevision = ${JSON.stringify(globalThis.academyWeek01Assessment.revision)};
const academyWindow = window.opener;
const status = document.querySelector('#status');
if (academyWindow) {
  let submitted = false;
  window.addEventListener('message', async (event) => {
    if (submitted || event.origin !== academyOrigin || event.source !== academyWindow) return;
    const type = event.data?.type;
    if (type !== 'academy-notion-save' && type !== 'academy-gemini-connect') return;
    submitted = true;
    if (type === 'academy-gemini-connect') {
      status.textContent = 'Gemini 질문 패널을 연결하는 중입니다.';
      let result;
      try {
        const response = await fetch('/api/gemini/session', { method: 'POST', credentials: 'same-origin' });
        result = await response.json();
      } catch {
        result = { error: 'Gemini 패널을 연결하지 못했습니다. 다시 시도해 주세요.' };
      }
      status.textContent = result.error || 'Gemini 질문 패널을 연결했습니다.';
      academyWindow.postMessage({ ...result, type: 'academy-gemini-session' }, academyOrigin);
      return;
    }
    status.textContent = 'Notion에 저장하는 중입니다.';
    let result;
    try {
      const response = await fetch(event.data.payload?.quizRevision ? '/api/learning-log-v2' : '/api/learning-log', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event.data.payload),
      });
      const body = await response.json();
      result = response.ok ? { url: body.url } : { error: body.error };
    } catch {
      result = { error: '저장 응답을 받지 못했습니다. 학습 페이지에서 다시 시도해 주세요.' };
    }
    status.textContent = result.url ? '학습 기록을 저장했습니다.' : result.error;
    academyWindow.postMessage({ type: 'academy-notion-result', ...result }, academyOrigin);
  });
  academyWindow.postMessage({ type: 'academy-notion-ready', gemini: true, quizRevision }, academyOrigin);
} else {
  status.textContent = '로그인했습니다. 학습 페이지로 돌아가 Notion에 저장을 눌러 주세요.';
}
`);
}

async function readJson(request) {
  const type = request.headers.get('Content-Type')?.split(';')[0].trim();
  if (type !== 'application/json' || !request.body) throw new SaveError(415, '올바르지 않은 저장 요청입니다.');

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        void reader.cancel();
        throw new SaveError(413, '학습 기록이 너무 깁니다.');
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof SaveError) throw error;
    throw new SaveError(400, '올바르지 않은 저장 요청입니다.');
  } finally {
    reader.releaseLock();
  }
}

function optionalNumber(value, min, max) {
  return value == null || (Number.isInteger(value) && value >= min && value <= max);
}

function makeRecord(input, academyUrl, revision = 'legacy') {
  const { id, slot, date, selections, actualMinutes = null, understandingLevel = null, note = '' } = input ?? {};
  if (typeof id !== 'string' || typeof slot !== 'string' || typeof date !== 'string'
    || !/^20\d{2}-\d{2}-\d{2}$/.test(date)
    || !Number.isFinite(Date.parse(date))
    || new Date(date).toISOString().slice(0, 10) !== date
    || date > seoulDate.format(new Date())
    || !optionalNumber(actualMinutes, 0, 1440) || !optionalNumber(understandingLevel, 1, 4)
    || typeof note !== 'string' || note.length > 1800) {
    throw new SaveError(400, '날짜와 학습 기록 입력값을 확인해 주세요.');
  }

  const quiz = globalThis.academyNetworkQuiz;
  const lesson = quiz.lesson(id, slot, globalThis.academyWeek.lessons, globalThis.academyCommute, revision);
  const grade = lesson && quiz.grade(lesson.questions, selections);
  if (!grade) throw new SaveError(400, '수업과 채점 결과를 다시 확인해 주세요.');

  const hash = new URLSearchParams({ lesson: id });
  if (slot) hash.set('session', slot);
  const link = new URL(academyUrl);
  link.hash = hash.toString();
  return {
    ...grade,
    ...(revision === 'legacy' ? {} : { quizRevision: revision }),
    sessionId: `${date}|${lesson.session}|${id}`,
    date,
    week: 'Week 01',
    session: lesson.session,
    title: lesson.title,
    plannedMinutes: lesson.plannedMinutes,
    lessonUrl: link.href,
    actualMinutes,
    understandingLevel,
    note: note.trim(),
  };
}

function failure(error) {
  if (error instanceof SaveError) return json({ error: error.message }, error.status);
  return json({ error: '저장을 완료하지 못했습니다. 잠시 뒤 다시 시도해 주세요.' }, 502);
}

async function geminiAskResponse(request, env, credentials) {
  const academyOrigin = new URL(env.ACADEMY_URL).origin;
  if (request.headers.get('Origin') !== academyOrigin) {
    return json({ error: '질문 요청 출처를 확인해 주세요.' }, 403);
  }

  const cors = { 'Access-Control-Allow-Origin': academyOrigin, Vary: 'Origin' };
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        ...cors,
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Max-Age': '600',
      },
    });
  }
  const reply = (data, status = 200) => Response.json(data, { status, headers: { ...headers, ...cors } });

  if (request.method !== 'POST') return reply({ error: '질문 요청 방식이 올바르지 않습니다.' }, 405);
  if (credentials.missing.length || !hasGeminiAccess(request, credentials)) {
    return reply({ error: 'Gemini 질문 패널을 다시 연결해 주세요.' }, 401);
  }

  try {
    return reply({ answer: await askGemini(env, await readJson(request)) });
  } catch (error) {
    if (error instanceof GeminiError || error instanceof SaveError) {
      return reply({ error: error.message }, error.status);
    }
    console.warn(JSON.stringify({ component: 'gemini', stage: 'handler', kind: ['TypeError', 'TimeoutError', 'AbortError', 'SyntaxError', 'Error'].includes(error?.name) ? error.name : 'UnknownError' }));
    return reply({ error: 'Gemini 요청 처리 중 내부 오류가 발생했습니다. (WORKER_HANDLER)' }, 502);
  }
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.protocol !== 'https:') return json({ error: 'HTTPS로 저장 화면을 열어 주세요.' }, 403);

      const credentials = githubCredentials(env);

      if (['/save', GITHUB_LOGIN_PATH, GITHUB_CALLBACK_PATH].includes(url.pathname)) {
        if (request.method !== 'GET') return json({ error: '로그인 요청 방식이 올바르지 않습니다.' }, 405);
        if (credentials.missing.length) return loginSetupPage(credentials.missing, env.CF_VERSION_METADATA?.id);
        if (url.pathname === '/save') {
          return hasGithubSession(request, credentials) ? bridgePage(new URL(env.ACADEMY_URL).origin) : loginPage();
        }
        if (url.pathname === GITHUB_LOGIN_PATH) return beginGithubLogin(url.origin, credentials);
        try {
          return await completeGithubLogin(request, url, credentials);
        } catch (error) {
          if (error instanceof GitHubLoginError) return loginPage(error.status, error.message);
          return loginPage(502, 'GitHub 로그인 연결에 실패했습니다. 잠시 뒤 다시 시도해 주세요.');
        }
      }

      if (url.pathname === '/api/gemini/ask') return await geminiAskResponse(request, env, credentials);
      if (url.pathname === '/api/gemini/session') {
        if (request.method !== 'POST') return json({ error: '연결 요청 방식이 올바르지 않습니다.' }, 405);
        if (request.headers.get('Origin') !== url.origin) return json({ error: '연결 요청 출처를 확인해 주세요.' }, 403);
        if (credentials.missing.length || !hasGithubSession(request, credentials)) {
          return json({ error: '저장 창에서 GitHub로 로그인해 주세요.' }, 401);
        }
        if (!env.GEMINI_API_KEY?.trim()) return json({ error: 'Cloudflare에 Gemini API 키를 설정해 주세요.' }, 503);
        return json(issueGeminiAccess(credentials));
      }

      if (!['/api/learning-log', '/api/learning-log-v2'].includes(url.pathname)) return json({ error: '저장 주소를 찾을 수 없습니다.' }, 404);
      if (request.method !== 'POST') return json({ error: '저장 요청 방식이 올바르지 않습니다.' }, 405);
      if (request.headers.get('Origin') !== url.origin) return json({ error: '저장 요청 출처가 올바르지 않습니다.' }, 403);
      if (credentials.missing.length) {
        return json({ error: 'GitHub 로그인 연결을 설정해 주세요.', missing: credentials.missing }, 503);
      }
      if (!hasGithubSession(request, credentials)) return json({ error: '저장 창에서 GitHub로 로그인해 주세요.' }, 401);
      if (!env.NOTION_TOKEN || !/^[0-9a-f-]{36}$/i.test(env.NOTION_DATA_SOURCE_ID ?? '')) {
        return json({ error: 'Notion 연동 설정이 필요합니다.' }, 503);
      }

      const input = await readJson(request);
      const revised = url.pathname === '/api/learning-log-v2';
      const revision = revised ? input?.quizRevision : 'legacy';
      if (revised ? revision !== globalThis.academyWeek01Assessment.revision : input?.quizRevision !== undefined) {
        return json({ error: '퀴즈 버전이 일치하지 않습니다. 새로고침 후 다시 시도해 주세요.' }, 409);
      }
      const record = makeRecord(input, env.ACADEMY_URL, revision);
      return await env.SESSION_WRITER.getByName(record.sessionId).fetch(new Request('https://session-writer/save', {
        method: 'POST',
        body: JSON.stringify(record),
      }));
    } catch (error) {
      return failure(error);
    }
  },
};

export class SessionWriter {
  constructor(_state, env) {
    this.env = env;
    this.pending = Promise.resolve();
  }

  async fetch(request) {
    // Notion does not enforce uniqueness on the title property.
    const save = this.pending.then(async () => ({ url: await saveToNotion(this.env, await request.json()) }));
    this.pending = save.catch(() => {});
    try {
      return json(await save);
    } catch (error) {
      return failure(error);
    }
  }
}
