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
    preview.value = text && lesson ? [
      'NetworkLMS 학습 질문',
      '학습 과정: Network Engineer (CCNA, Cisco Certified Network Associate)',
      '학습 주차: ' + lesson.week,
      '학습 회차: ' + lesson.id + ' · ' + lesson.session,
      '현재 주제: ' + lesson.title,
      '학습 목표: ' + lesson.objective,
      '',
      '질문: ' + text,
      '',
      '답변 조건:',
      '- 한국어로 핵심부터 설명하고, 약어는 영어 풀네임과 한국어 의미를 함께 제시해 주세요.',
      '- 필요하면 데이터 전달 흐름, 가상 네트워크 예시, 확인 명령어와 그 의미를 설명해 주세요.',
      '- 관련 CCNA 개념 및 혼동하기 쉬운 개념을 구분해 주세요.',
      '- 확실하지 않은 내용은 표시하고 실제 기관 정보나 인증 정보는 사용하지 마세요.',
    ].join('\n') : '';
    copy.disabled = !preview.value;
  }

  window.academyChatQuestion = {
    setLesson(next) {
      if (!lesson || lesson.id !== next.id || lesson.slot !== next.slot) {
        revision++;
        question.value = '';
        status.textContent = '';
      }
      lesson = next;
      render();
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
  el('chat-project-form').addEventListener('submit', saveProject);
  el('chat-project-reset').addEventListener('click', () => {
    project.value = '';
    saveProject({ preventDefault() {} });
  });
  render();
})();
