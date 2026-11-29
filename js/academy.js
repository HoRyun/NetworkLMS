'use strict';

const element = (id) => document.getElementById(id);
const create = (tag, content) => {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  return node;
};

function showLesson({ lessons, terms }) {
  const selected = new URLSearchParams(location.hash.slice(1)).get('lesson') ??
    new URLSearchParams(location.search).get('lesson');
  const lesson = lessons.find(([id]) => id === selected) ?? lessons[0];
  const [id, , session, title, objective, concepts, activity, vocabulary, questions] = lesson;

  element('days').replaceChildren(...lessons.map(([dayId, label, , name]) => {
    const link = create('a', label);
    link.href = '#lesson=' + encodeURIComponent(dayId);
    link.setAttribute('aria-label', label + ' ' + name);
    if (dayId === id) link.setAttribute('aria-current', 'page');
    return link;
  }));
  element('session').textContent = session;
  element('lesson-title').textContent = title;
  element('objective').textContent = objective;
  element('concepts').replaceChildren(...concepts.map((text) => create('li', text)));
  element('activity').textContent = activity;
  element('capture').hidden = !['w01-d05', 'w01-d06', 'w01-review'].includes(id);

  element('english').replaceChildren(...vocabulary.map((term) => {
    const [meaning, example] = terms[term];
    const details = create('details');
    details.append(create('summary', term), create('p', meaning), create('p', example));
    details.lastChild.lang = 'en';
    return details;
  }));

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
    element('feedback').replaceChildren(...rows.map((row) => create('li',
      `${row.correct ? '정답' : '오답'} · ${row.explanation}`)));
    element('record').value = [
      'Academy 학습 결과 저장', `Week: Week 01 · Lesson: ${id}`, `Date (Asia/Seoul): ${date}`,
      `Topic: ${title}`, `Quiz Score: ${score}`, `Weak Points: ${weak.join(', ') || '없음'}`,
      ...rows.map((row) => `${row.questionId} ${row.correct ? '정답' : '오답'} · 선택: ${row.answer}`),
      'Session (출근/퇴근/주말 실습/주간 복습): ', 'Actual Minutes: ', 'Understanding Level (1–4): ',
      '실습 증거 또는 질문: ',
    ].join('\n');
    element('copy-status').textContent = '';
    element('result').hidden = false;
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
  showLesson(window.academyWeek);
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#lesson') showLesson(window.academyWeek);
  });
  showPacket();
} else {
  element('app-error').textContent = '학습 데이터를 불러오지 못했습니다.';
  element('app-error').hidden = false;
}
