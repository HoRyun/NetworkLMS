import { timingSafeEqual } from 'node:crypto';
import '../data/week-01.js';
import '../data/week-01-commute.js';
import '../js/network-quiz.js';
import { SaveError, saveToNotion } from './notion.mjs';

const MAX_BODY_BYTES = 12_000;
const encoder = new TextEncoder();

function validPassword(password) {
  return typeof password === 'string' && /^[0-9a-f]{64}$/.test(password);
}

function hasSaveCredentials(request, password) {
  const supplied = request.headers.get('Authorization')?.match(/^Basic ([A-Za-z0-9+/=]+)$/i)?.[1];
  const expected = btoa('study:' + password);
  return supplied?.length === expected.length
    && timingSafeEqual(encoder.encode(supplied), encoder.encode(expected));
}
const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function json(data, status = 200) {
  return Response.json(data, { status, headers });
}

function bridgePage(academyOrigin) {
  const nonce = crypto.randomUUID();
  return new Response(`<!DOCTYPE html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Academy 학습 기록 저장</title>
<style nonce="${nonce}">body{max-width:34rem;margin:3rem auto;padding:0 1rem;font:1rem/1.6 system-ui;color:#152838}h1{font-size:1.4rem}</style>
<h1>Academy 학습 기록 저장</h1>
<p id="status" role="status">학습 페이지의 요청을 기다리는 중입니다.</p>
<script nonce="${nonce}">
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
</script>
</html>`, {
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'same-origin',
    },
  });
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

      const opensSave = url.pathname === '/save' && request.method === 'GET';
      if (!validPassword(env.STUDY_SAVE_PASSWORD)) {
        return json({ error: '학습 기록 저장 비밀번호를 설정해 주세요.' }, 503);
      }
      if (!hasSaveCredentials(request, env.STUDY_SAVE_PASSWORD)) {
        if (opensSave) {
          return new Response('저장하려면 사용자 이름 study와 저장 전용 비밀번호를 입력해 주세요.', {
            status: 401,
            headers: { ...headers, 'WWW-Authenticate': 'Basic realm="NetworkLMS", charset="UTF-8"' },
          });
        }
        return json({ error: '저장 창에서 저장 전용 비밀번호로 로그인해 주세요.' }, 401);
      }

      if (opensSave) return bridgePage(new URL(env.ACADEMY_URL).origin);
      if (url.pathname !== '/api/learning-log') return json({ error: '저장 주소를 찾을 수 없습니다.' }, 404);
      if (request.method !== 'POST') return json({ error: '저장 요청 방식이 올바르지 않습니다.' }, 405);
      if (request.headers.get('Origin') !== url.origin) return json({ error: '저장 요청 출처가 올바르지 않습니다.' }, 403);
      if (!env.NOTION_TOKEN || !/^[0-9a-f-]{36}$/i.test(env.NOTION_DATA_SOURCE_ID ?? '')) {
        return json({ error: 'Notion 연동 설정이 필요합니다.' }, 503);
      }

      const record = makeRecord(await readJson(request), env.ACADEMY_URL);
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
