import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import '../data/week-01.js';
import '../data/week-01-commute.js';
import '../js/network-quiz.js';
import { SaveError, saveToNotion } from './notion.mjs';

const MAX_BODY_BYTES = 12_000;
const SESSION_COOKIE = '__Host-networklms-session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function validPassword(password) {
  return typeof password === 'string' && password.length >= 16 && password.length <= 128
    && password.trim() === password && !/[\u0000-\u001f\u007f]/u.test(password);
}

function equalText(left, right) {
  const digest = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

function sessionSignature(expiration, password) {
  return createHmac('sha256', password).update('networklms-session:' + expiration).digest('hex');
}

function hasSession(request, password, now) {
  const token = request.headers.get('Cookie')?.split(';').map((field) => field.trim())
    .find((field) => field.startsWith(SESSION_COOKIE + '='));
  const match = token?.slice(SESSION_COOKIE.length + 1).match(/^(\d{1,12})\.([0-9a-f]{64})$/);
  if (!match) return false;
  const [, expiration, signature] = match;
  return Number(expiration) > now && equalText(signature, sessionSignature(expiration, password));
}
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
  h1{font-size:1.4rem}form{display:grid;gap:.6rem}input,button{font:inherit;padding:.55rem .8rem}
</style>
<h1>Academy 학습 기록 저장</h1>
${body}
${script ? `<script nonce="${nonce}">${script}</script>` : ''}
</html>`, {
    status,
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'same-origin',
    },
  });
}

function loginPage(status = 200) {
  if (status === 503) {
    return savePage(`<p>Cloudflare에 저장 비밀번호를 등록해야 합니다.</p>
      <p>Worker의 Settings → Variables and Secrets에서
      <code>STUDY_SAVE_PASSWORD</code>를 Secret으로 추가하고 Deploy를 누르세요.
      비밀번호는 16~128글자이며 앞뒤 공백을 제거해 주세요.</p>`, undefined, status);
  }
  return savePage(`${status === 401 ? '<p role="alert">비밀번호를 다시 확인해 주세요.</p>' : ''}
    <form method="post" action="/save">
      <label for="password">저장 비밀번호</label>
      <input id="password" name="password" type="password" required maxlength="128" autocomplete="current-password">
      <button type="submit">로그인</button>
    </form>`, undefined, status);
}

function bridgePage(academyOrigin) {
  return savePage('<p id="status" role="status">학습 페이지의 요청을 기다리는 중입니다.</p>', `
const academyOrigin = ${JSON.stringify(academyOrigin)};
const academyWindow = window.opener;
const status = document.querySelector('#status');
if (academyWindow) {
  let submitted = false;
  window.addEventListener('message', async (event) => {
    if (submitted || event.origin !== academyOrigin || event.source !== academyWindow
      || event.data?.type !== 'academy-notion-save') return;
    submitted = true;
    status.textContent = 'Notion에 저장하는 중입니다.';
    let result;
    try {
      const response = await fetch('/api/learning-log', {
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
  academyWindow.postMessage({ type: 'academy-notion-ready' }, academyOrigin);
} else {
  status.textContent = '로그인했습니다. 학습 페이지로 돌아가 Notion에 저장을 눌러 주세요.';
}
`);
}

async function readText(request, contentType, byteLimit = MAX_BODY_BYTES) {
  const type = request.headers.get('Content-Type')?.split(';')[0].trim();
  if (type !== contentType || !request.body) throw new SaveError(415, '올바르지 않은 저장 요청입니다.');

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > byteLimit) {
        void reader.cancel();
        throw new SaveError(413, '학습 기록이 너무 깁니다.');
      }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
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

function makeRecord(input, academyUrl) {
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
  const lesson = quiz.lesson(id, slot, globalThis.academyWeek.lessons, globalThis.academyCommute);
  const grade = lesson && quiz.grade(lesson.questions, selections);
  if (!grade) throw new SaveError(400, '수업과 채점 결과를 다시 확인해 주세요.');

  const hash = new URLSearchParams({ lesson: id });
  if (slot) hash.set('session', slot);
  const link = new URL(academyUrl);
  link.hash = hash.toString();
  return {
    ...grade,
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

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.protocol !== 'https:') return json({ error: 'HTTPS로 저장 화면을 열어 주세요.' }, 403);

      const ownsOrigin = request.headers.get('Origin') === url.origin;
      const password = env.STUDY_SAVE_PASSWORD;
      const configured = validPassword(password);
      const now = Math.floor(Date.now() / 1000);

      if (url.pathname === '/save') {
        if (!configured) return loginPage(503);
        if (request.method === 'GET') {
          return hasSession(request, password, now) ? bridgePage(new URL(env.ACADEMY_URL).origin) : loginPage();
        }
        if (request.method !== 'POST') return json({ error: '로그인 요청 방식이 올바르지 않습니다.' }, 405);
        if (!ownsOrigin) return json({ error: '로그인 요청 출처가 올바르지 않습니다.' }, 403);

        const form = new URLSearchParams(await readText(request, 'application/x-www-form-urlencoded', 4096));
        if (!equalText(form.get('password') ?? '', password)) return loginPage(401);
        const expiration = now + SESSION_SECONDS;
        const token = expiration + '.' + sessionSignature(expiration, password);
        return new Response(null, {
          status: 303,
          headers: {
            ...headers, Location: '/save',
            'Set-Cookie': SESSION_COOKIE + '=' + token + '; Max-Age=' + SESSION_SECONDS + '; Path=/; Secure; HttpOnly; SameSite=Lax',
          },
        });
      }

      if (url.pathname !== '/api/learning-log') return json({ error: '저장 주소를 찾을 수 없습니다.' }, 404);
      if (request.method !== 'POST') return json({ error: '저장 요청 방식이 올바르지 않습니다.' }, 405);
      if (!ownsOrigin) return json({ error: '저장 요청 출처가 올바르지 않습니다.' }, 403);
      if (!configured) return json({ error: '학습 기록 저장 비밀번호를 설정해 주세요.' }, 503);
      if (!hasSession(request, password, now)) return json({ error: '저장 창에서 다시 로그인해 주세요.' }, 401);
      if (!env.NOTION_TOKEN || !/^[0-9a-f-]{36}$/i.test(env.NOTION_DATA_SOURCE_ID ?? '')) {
        return json({ error: 'Notion 연동 설정이 필요합니다.' }, 503);
      }

      const text = await readText(request, 'application/json');
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        throw new SaveError(400, '올바르지 않은 저장 요청입니다.');
      }
      const record = makeRecord(payload, env.ACADEMY_URL);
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
