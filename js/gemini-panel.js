'use strict';

(() => {
  const bridge = window.academyNotion?.bridge();
  const panel = document.getElementById('gemini-panel');
  if (!bridge || !panel) return;

  const form = document.getElementById('gemini-form');
  const input = document.getElementById('gemini-question');
  const submit = form.querySelector('button[type="submit"]');
  const status = document.getElementById('gemini-status');
  const answer = document.getElementById('gemini-answer');
  const lessonTitle = document.getElementById('lesson-title');
  const endpoint = new URL('/api/gemini/ask', bridge.origin);
  let access;
  let activeRequest;
  let lessonKey = '';
  panel.hidden = false;

  // Reset stale questions and answers when the user moves to a different lesson or session.
  function syncLesson() {
    const next = lessonTitle.textContent.trim() + '|' + location.hash;
    if (next === lessonKey) return;
    lessonKey = next;
    activeRequest?.abort();
    input.value = '';
    answer.textContent = '';
    answer.hidden = true;
    status.textContent = '';
  }
  new MutationObserver(syncLesson).observe(lessonTitle, { childList: true, characterData: true, subtree: true });
  window.addEventListener('hashchange', syncLesson);
  syncLesson();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const question = input.value.trim();
    if (!question) {
      status.textContent = '질문을 입력해 주세요.';
      input.focus();
      return;
    }
    const lesson = lessonTitle.textContent.trim();
    const request = new AbortController();
    activeRequest = request;
    submit.disabled = true;
    answer.hidden = true;
    answer.textContent = '';
    try {
      if (!access || access.expiresAt <= Date.now() + 5000) {
        status.textContent = '질문 패널을 연결하는 중입니다. 필요한 경우 팝업에서 GitHub로 로그인해 주세요.';
        access = await window.connectAcademyGemini(bridge);
      }

      if (request.signal.aborted) return;
      status.textContent = 'Gemini가 답변을 작성하는 중입니다.';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + access.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, lesson }),
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(35_000)]),
      });
      if (response.status === 401) access = null;
      const result = await response.json();
      if (!response.ok || typeof result.answer !== 'string') {
        throw new Error(result.error || 'Gemini 답변을 받지 못했습니다. 다시 시도해 주세요.');
      }
      if (request.signal.aborted) return;
      answer.textContent = result.answer;
      answer.hidden = false;
      status.textContent = lesson ? '답변 · ' + lesson : '답변이 도착했습니다.';
    } catch (error) {
      if (request.signal.aborted) return;
      status.textContent = error.name === 'TypeError'
        ? 'Gemini 연결을 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'
        : error.name === 'TimeoutError' ? 'Gemini 응답 시간이 초과됐습니다. 다시 시도해 주세요.' : error.message;
    } finally {
      if (activeRequest === request) activeRequest = undefined;
      submit.disabled = false;
    }
  });
})();
