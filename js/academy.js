'use strict';

const element = (id) => document.getElementById(id);
const create = (tag, content) => {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  return node;
};

const sessionLabels = { am: '출근', pm: '퇴근' };
const plans = {
  am: [[12, '핵심 개념을 읽고 계층·필드를 메모'], [8, '예제 풀이를 가리고 결과를 먼저 예측'], [10, '직접 설명하기 세 문항을 풀고 답안 기준과 비교'], [10, '퀴즈와 기술 영어를 확인하고 오답의 근거를 기록']],
  pm: [[6, '아침 개념을 자료 없이 말하거나 적기'], [10, '새 상황의 증거와 예제 풀이를 비교'], [12, '직접 설명하기 세 문항에서 판단 근거를 작성'], [12, '퀴즈를 풀고 다음 회차에 다시 볼 오답을 기록']],
};

function reveal(label, ...paragraphs) {
  const details = create('details');
  details.append(create('summary', label), ...paragraphs.map((text) => create('p', text)));
  return details;
}

function showLesson({ lessons, terms }, commute) {
  const fragment = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  const selected = fragment.get('lesson') ?? query.get('lesson');
  const lesson = lessons.find(([id]) => id === selected) ?? lessons[0];
  const [id, , schedule, baseTitle, baseObjective, concepts, activity, baseVocabulary, baseQuestions] = lesson;
  const weekday = commute?.sessions[id];
  const slot = (fragment.get('session') ?? query.get('session')) === 'pm' ? 'pm' : 'am';
  const content = weekday?.[slot];
  const sessionName = content ? sessionLabels[slot] : schedule.split(' · ')[0];
  const title = content?.title ?? baseTitle;
  const questions = content ? [
    baseQuestions[slot === 'am' ? 0 : 1],
    ...content.quiz.map(([skill, prompt, options, expected, explanation], index) => [
      id.toUpperCase() + '-' + slot.toUpperCase() + '-Q' + (index + 2), skill, prompt, options.split('|'), expected, explanation,
    ]),
  ] : baseQuestions;

  element('days').replaceChildren(...lessons.map(([dayId, label, , name]) => {
    const link = create('a', label);
    link.href = '#lesson=' + encodeURIComponent(dayId);
    link.setAttribute('aria-label', label + ' ' + name);
    if (dayId === id) link.setAttribute('aria-current', 'page');
    return link;
  }));
  const sessions = element('sessions');
  sessions.hidden = !weekday;
  sessions.replaceChildren(...(weekday ? Object.entries(sessionLabels).map(([key, label]) => {
    const link = create('a', label + ' 40분');
    link.href = '#lesson=' + encodeURIComponent(id) + '&session=' + key;
    if (key === slot) link.setAttribute('aria-current', 'page');
    return link;
  }) : []));
  element('session').textContent = content ? sessionName + ' · 40분' : schedule;
  element('lesson-title').textContent = title;
  element('objective').textContent = content?.objective ?? baseObjective;
  if (content) {
    element('concepts').replaceChildren(...content.notes.map(([heading, body]) => {
      const section = create('div');
      section.className = 'concept';
      section.append(create('h4', heading), create('p', body));
      return section;
    }));
  } else {
    const list = create('ul');
    list.append(...concepts.map((text) => create('li', text)));
    element('concepts').replaceChildren(list);
  }
  element('activity-section').hidden = Boolean(content) && id !== 'w01-d05';
  element('activity').hidden = Boolean(content);
  element('activity').textContent = activity;
  element('capture').hidden = !['w01-d05', 'w01-d06', 'w01-review'].includes(id);

  for (const section of ['plan-section', 'example-section', 'writing']) element(section).hidden = !content;
  if (content) {
    element('plan').replaceChildren(...plans[slot].map(([minutes, task]) => create('li', minutes + '분 · ' + task)));
    const [scenario, ...steps] = content.example;
    element('example-case').textContent = scenario;
    element('example-steps').replaceChildren(...steps.map((step) => create('li', step)));
    element('drills').replaceChildren(...content.drills.map(([prompt, answer], index) => reveal((index + 1) + '. ' + prompt, answer)));
  }

  element('english').replaceChildren(...(content?.vocabulary ?? baseVocabulary).map((term) => {
    const [meaning, example] = commute?.terms[term] ?? terms[term];
    const details = reveal(term, meaning, example);
    details.lastChild.lang = 'en';
    return details;
  }));

  element('question-count').textContent = questions.length + '문항 · 채점 후 각 답의 근거를 확인할 수 있습니다.';
  element('questions').replaceChildren(...questions.map(([questionId, , prompt, options]) => {
    const field = create('fieldset');
    field.append(create('legend', prompt));
    options.forEach((option, index) => {
      const label = create('label');
      label.className = 'option';
      const input = create('input');
      input.type = 'radio';
      input.required = true;
      input.name = questionId;
      input.value = index;
      label.append(input, document.createTextNode(option));
      field.append(label);
    });
    return field;
  }));

  const practice = window.academyQuality?.mount(element('network-extra-practice'), {
    track: 'network', key: id, title,
  });
  element('result').hidden = true;
  element('quiz').oninput = () => { element('result').hidden = true; };
  element('quiz').onsubmit = (event) => {
    event.preventDefault();
    const answers = new FormData(event.currentTarget);
    const rows = questions.map(([questionId, skill, , options, expected, explanation]) => {
      const selectedIndex = Number(answers.get(questionId));
      return { questionId, skill, correct: selectedIndex === expected, answer: options[selectedIndex], explanation };
    });
    const correctCount = rows.filter((row) => row.correct).length;
    const score = Math.round(correctCount * 100 / rows.length);
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
    const weak = [...new Set(rows.filter((row) => !row.correct).map((row) => row.skill))];
    element('score').textContent = `${correctCount}/${rows.length} 정답 · ${score}%`;
    element('feedback').replaceChildren(...rows.map((row, index) => create('li',
      `${index + 1}번 ${row.correct ? '정답' : '오답'} · 내 답: ${row.answer} · ${row.explanation}`)));
    element('record').value = [
      'Academy 학습 결과 저장', `Week: Week 01 · Lesson: ${id}`, `Date (Asia/Seoul): ${date}`,
      `Topic: ${title}`, `Quiz Score: ${score}`, `Weak Points: ${weak.join(', ') || '없음'}`,
      ...rows.map((row) => `${row.questionId} ${row.correct ? '정답' : '오답'} · 선택: ${row.answer}`),
      `Session: ${sessionName}`, `Planned Minutes: ${content ? 40 : id === 'w01-d06' ? 150 : 90}`,
      'Actual Minutes: ', 'Understanding Level (1–4): ',
      '실습 증거 또는 질문: ',
    ].join('\n');
    element('copy-status').textContent = '';
    element('result').hidden = false;
    practice?.setWeak(weak);
  };

  element('copy').onclick = async () => {
    const record = element('record');
    try {
      await navigator.clipboard.writeText(record.value);
      element('copy-status').textContent = '결과를 복사했습니다.';
    } catch {
      record.focus();
      record.select();
      element('copy-status').textContent = '선택한 결과를 복사 메뉴에서 복사하세요.';
    }
  };
}

function showPacket() {
  let direction = 'request';
  let layer = 'ethernet';
  const hosts = [
    { mac: '02:00:00:00:00:0a', ip: '192.0.2.10' },
    { mac: '02:00:00:00:00:14', ip: '192.0.2.20' },
  ];

  function redraw() {
    const reply = direction === 'reply';
    const [src, dst] = reply ? [...hosts].reverse() : hosts;
    const fields = {
      ethernet: [['출발지 MAC', src.mac], ['목적지 MAC', dst.mac], ['EtherType', '0x0800 · IPv4']],
      ipv4: [['출발지 IP', src.ip], ['목적지 IP', dst.ip], ['Protocol', '1 · ICMP'], ['TTL', '64']],
      icmp: [['Type', reply ? '0 · Echo Reply' : '8 · Echo Request'], ['Code', '0'], ['식별자', '0x1001'], ['순번', '1']],
    };
    element('packet').replaceChildren(...fields[layer].flatMap(([key, value]) => [create('dt', key), create('dd', value)]));
  }

  function bind(group, update) {
    const buttons = element(group).querySelectorAll('button');
    buttons.forEach((button) => button.addEventListener('click', () => {
      update(button.dataset[group === 'layers' ? 'layer' : group]);
      buttons.forEach((entry) => entry.setAttribute('aria-pressed', entry === button));
      redraw();
    }));
  }
  bind('direction', (value) => { direction = value; });
  bind('layers', (value) => { layer = value; });
  redraw();
}

if (window.academyWeek) {
  showLesson(window.academyWeek, window.academyCommute);
  window.addEventListener('hashchange', () => {
    if (location.hash === '' || location.hash.startsWith('#lesson=')) showLesson(window.academyWeek, window.academyCommute);
  });
  showPacket();
} else {
  element('app-error').textContent = '학습 데이터를 불러오지 못했습니다.';
  element('app-error').hidden = false;
}
