'use strict';

(() => {
  const el = (id) => document.getElementById(id);
  const panel = el('chat-question-panel');
  if (!panel) return;
  const question = el('chat-question');
  const preview = el('chat-prompt');
  const copy = el('chat-copy');
  const status = el('chat-question-status');
  const project = el('chat-project-url');
  const open = el('chat-open');
  const projectStatus = el('chat-project-status');
  const HOME = 'https://chatgpt.com/';
  const STORAGE_KEY = 'academy-chatgpt-project-url';
  let lesson;
  let revision = 0;
  let requestId = '';
  let requestDate = '';
  let lastQuestion = '';
  const historyScope = el('chat-history-scope');
  const historyPreview = el('chat-history-prompt');
  const historyStatus = el('chat-history-status');

  function projectUrl(value) {
    try {
      const url = new URL(value.trim());
      if (url.origin !== 'https://chatgpt.com' || url.username || url.password ||
          !/^\/g\/g-p-[a-zA-Z0-9-]+(?:\/project)?\/?$/.test(url.pathname)) return null;
      return url.origin + url.pathname;
    } catch {
      return null;
    }
  }

  function setProject(url) {
    open.href = url || HOME;
    open.textContent = url ? 'NetworkLMS 프로젝트 열기' : 'ChatGPT 열기';
    project.value = url || '';
  }

  try {
    setProject(projectUrl(localStorage.getItem(STORAGE_KEY) || ''));
  } catch {
    setProject(null);
  }

  function saveProject(event) {
    event.preventDefault();
    const value = project.value.trim();
    const url = projectUrl(value);
    if (value && !url) {
      projectStatus.textContent = 'ChatGPT에서 복사한 프로젝트 링크(https://chatgpt.com/g/g-p-…/project)를 입력해 주세요.';
      return;
    }
    setProject(url);
    try {
      if (url) localStorage.setItem(STORAGE_KEY, url);
      else localStorage.removeItem(STORAGE_KEY);
      projectStatus.textContent = url ? '이 브라우저에 프로젝트 링크를 저장했습니다.' : '기본 ChatGPT 링크로 돌아갔습니다.';
    } catch {
      projectStatus.textContent = '현재 탭에만 적용했습니다. 브라우저 저장소를 사용할 수 없습니다.';
    }
  }

  function render() {
    const text = question.value.trim();
    if (text !== lastQuestion) {
      lastQuestion = text;
      requestId = text ? 'q-' + crypto.randomUUID() : '';
      requestDate = text ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()) : '';
    }
    preview.value = text && lesson ? [
      'NetworkLMS 학습 질문 · 짧은 답변 및 Notion 저장 요청',
      'Question ID: ' + requestId,
      '질문 날짜 (Asia/Seoul): ' + requestDate,
      '학습 과정: Network Engineer (CCNA, Cisco Certified Network Associate)',
      '학습 주차: ' + lesson.week,
      'Lesson ID: ' + lesson.id,
      'Session: ' + lesson.session,
      '현재 주제: ' + lesson.title,
      '학습 목표: ' + lesson.objective,
      'Lesson URL: https://horyun.github.io/NetworkLMS/#lesson=' + encodeURIComponent(lesson.id) + (lesson.slot ? '&session=' + encodeURIComponent(lesson.slot) : ''),
      '',
      '질문: ' + text,
      '',
      '답변 조건: 핵심 2~4문장(권장 300자 이내), 약어는 영어 풀네임과 한국어 뜻. 상세 설명은 요청할 때만. 불확실한 점은 표시하고 가상 예시만 사용하세요.',
      '',
      '기록 요청: 답변 후 Notion의 Network & Security Engineering Academy 아래 Learning Question Log를 찾아 스키마를 확인하고 Question ID로 중복 조회하세요. 없으면 질문 원문, ID, 날짜, 주차, Lesson ID, Session, Topic, 핵심 Concept, 짧은 Answer, Status=질문 기록, Lesson URL을 저장하세요. 실제 오개념이 확인되었거나 오답 저장을 요청한 경우만 Status=오개념 확인 및 Mistake Notes에 실제 오개념과 교정 내용을 중복 없이 저장하세요. 단순 질문은 오답이 아닙니다. 민감정보는 저장하지 마세요. 저장 확인 후 기록 링크 한 줄만 표시하고 실패 시 미저장/부분 저장을 명시하세요.',
    ].join('\n') : '';
    copy.disabled = !preview.value;
  }

  window.academyChatQuestion = {
    setLesson(next) {
      if (!lesson || lesson.id !== next.id || lesson.slot !== next.slot) {
        revision++;
        question.value = '';
        status.textContent = '';
        historyPreview.value = '';
        historyStatus.textContent = '';
      }
      lesson = next;
      render();
      renderHistory();
    },
  };

  el('chat-question-shortcut').addEventListener('click', () => {
    panel.open = true;
    panel.scrollIntoView({ block: 'start' });
    question.focus({ preventScroll: true });
  });

  question.addEventListener('input', () => {
    revision++;
    status.textContent = '';
    render();
  });
  el('chat-question-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    render();
    if (!preview.value) return;
    const current = revision;
    try {
      await navigator.clipboard.writeText(preview.value);
      if (current === revision) status.textContent = '복사 완료. ChatGPT를 열고 입력창에 붙여 넣은 뒤 전송하세요.';
    } catch {
      if (current !== revision) return;
      preview.focus();
      preview.select();
      status.textContent = '자동 복사가 제한되었습니다. 선택된 프롬프트를 직접 복사한 뒤 ChatGPT를 열어 주세요.';
    }
  });

  function renderHistory() {
    const scope = historyScope.value || 'week';
    historyPreview.value = lesson ? [
      'NetworkLMS 학습로그 불러오기 (읽기 전용)',
      scope === 'topic' ? '현재 수업 주제: ' + lesson.title + ' / Lesson ID: ' + lesson.id + ' / Session: ' + lesson.session + ' / Week: ' + lesson.week : '학습 주차: ' + lesson.week,
      'Notion의 Network & Security Engineering Academy 아래 Learning Question Log와 Daily Learning Log의 실제 스키마를 확인하고 해당 범위만 조회하세요. 주차는 정확히 일치, 수업 주제는 해당 주차 안에서 정확한 제목 또는 Lesson ID와 Session의 조합으로 일치시키세요. 테스트 상태와 test: ID를 제외하세요. 질문 날짜, 질문 원문, 당시의 짧은 답변, Notion 링크를 최근 10개 이내로 보여주세요. 학습 기록은 점수·시간 등 실제 값만 별도로 표시하세요. 결과가 없으면 없다고, 조회 실패 시 실패라고 말하세요. 새 기록을 만들지 마세요.',
    ].join('\n') : '';
  }

  historyScope.addEventListener('change', () => {
    historyStatus.textContent = '';
    renderHistory();
  });
  el('chat-history-copy').addEventListener('click', async () => {
    renderHistory();
    if (!historyPreview.value) return;
    const current = revision;
    const prompt = historyPreview.value;
    try {
      await navigator.clipboard.writeText(prompt);
      if (current === revision && historyPreview.value === prompt) historyStatus.textContent = '복사 완료. ChatGPT를 열고 붙여 넣어 조회하세요.';
    } catch {
      if (current !== revision || historyPreview.value !== prompt) return;
      historyPreview.focus();
      historyPreview.select();
      historyStatus.textContent = '자동 복사가 제한되었습니다. 선택된 조회 프롬프트를 직접 복사해 주세요.';
    }
  });

  el('chat-project-form').addEventListener('submit', saveProject);
  el('chat-project-reset').addEventListener('click', () => {
    project.value = '';
    saveProject({ preventDefault() {} });
  });
  render();
  renderHistory();
})();
