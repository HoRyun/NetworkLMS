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

window.academyParkLessonUI = () => { const park=element('lesson-parking'); if(!park)return; for(const id of ['packet-example','activity-section','example-section','writing','network-extra-practice']){const n=element(id);if(n){park.append(n);if(id!=='result')n.hidden=true;}} };
function showLesson({ lessons, terms }, commute) {
  window.academyParkLessonUI();
  for(const sheet of document.querySelectorAll('.study-sheet[open]'))sheet.close();
  const fragment = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  const selected = fragment.get('lesson') ?? query.get('lesson');
  const lesson = lessons.find(([id]) => id === selected) ?? lessons[0];
  const [id, , schedule, , baseObjective, concepts, activity, baseVocabulary] = lesson;
  const weekday = commute?.sessions[id];
  const slot = (fragment.get('session') ?? query.get('session')) === 'pm' ? 'pm' : 'am';
  const content = weekday?.[slot];
  const recordSlot = weekday ? slot : '';
  const { session: sessionName, title, questions, plannedMinutes, quizRevision } =
    window.academyNetworkQuiz.lesson(id, recordSlot, lessons, commute);

  element('days').replaceChildren(...lessons.map(([dayId, label, , name]) => {
    const link = create('a', label);
    link.href = '#lesson=' + encodeURIComponent(dayId);
    link.setAttribute('aria-label', label + ' ' + name);
    if (dayId === id) link.setAttribute('aria-current', 'page');
    return link;
  }));
  const sessions = element('sessions');
  sessions.hidden = true;
  sessions.replaceChildren(...(weekday ? Object.entries(sessionLabels).map(([key, label]) => {
    const link = create('a', label + ' 40분');
    link.href = '#lesson=' + encodeURIComponent(id) + '&session=' + key;
    if (key === slot) link.setAttribute('aria-current', 'page');
    return link;
  }) : []));
  element('session').hidden = true;
  element('lesson-title').textContent = globalThis.academyIntoWeek01?.[id+'/'+recordSlot]?.title || title;
  element('objective').textContent = content?.objective ?? baseObjective;
  window.academyChatQuestion?.setLesson({
    week: 'Week 01', id, slot: recordSlot, session: sessionName, title,
    objective: content?.objective ?? baseObjective,
  });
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
  // Mount after the original grading and logging callbacks are prepared.
  element('activity-section').hidden = Boolean(content) && id !== 'w01-d05';
  element('activity').hidden = Boolean(content);
  element('activity').textContent = activity;
  element('capture').hidden = !['w01-d05', 'w01-d06', 'w01-review'].includes(id);

  for (const section of ['plan-section', 'example-section', 'writing']) element(section).hidden = !content;
  element('drills').replaceChildren();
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

  const sources=window.academyQuality?.sources('network',id);
  element('network-extra-practice').replaceChildren(...(sources?[sources]:[]));
  const log = element('learning-log');
  const save = element('save-notion');
  const saveStatus = element('notion-save-status');
  const bridge = window.academyNotion.bridge();
  let graded = null;

  const readMetadata = () => ({
    actualMinutes: element('actual-minutes').value === '' ? null : element('actual-minutes').valueAsNumber,
    understandingLevel: element('understanding-level').value === '' ? null : Number(element('understanding-level').value),
    note: element('study-note').value.trim(),
  });

  function refreshCopy() {
    if (!graded) return;
    const { actualMinutes, understandingLevel, note } = readMetadata();
    const { date, score, rows, weak } = graded;
    element('record').value = [
      'Academy 학습 결과 저장', `Week: Week 01 · Lesson: ${id}`, `Date (Asia/Seoul): ${date}`,
      `Topic: ${title}`, `Quiz Score: ${score}`, ...(quizRevision ? [`Quiz Revision: ${quizRevision}`] : []), `Weak Points: ${weak.join(', ') || '없음'}`,
      ...rows.map((row) => `${row.questionId} ${row.correct ? '정답' : '오답'} · 선택: ${row.answer}`),
      `Session: ${sessionName}`, `Planned Minutes: ${plannedMinutes}`,
      `Actual Minutes: ${actualMinutes ?? ''}`, `Understanding Level (1–4): ${understandingLevel ?? ''}`,
      `실습 증거 또는 질문: ${note}`,
    ].join('\n');
    element('copy-status').textContent = '';
  }

  log.reset();
  log.oninput = refreshCopy;
  save.hidden = !bridge;
  save.disabled = false;
  saveStatus.textContent = '';
  log.onsubmit = async (event) => {
    event.preventDefault();
    if (!graded || !bridge || save.disabled) return;
    const current = graded;
    const ownsStatus = () => log.onsubmit === submitLog && graded === current;
    save.disabled = true;
    saveStatus.textContent = '저장 창에서 로그인이 필요할 수 있습니다.';
    try {
      const url = await window.academyNotion.save(bridge, {
        id, slot: recordSlot, date: current.date, selections: current.selections, ...readMetadata(),
        ...(quizRevision ? { quizRevision } : {}),
      });
      if (ownsStatus()) {
        const link = create('a', 'Notion 기록 열기');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        saveStatus.replaceChildren('저장 완료 · ', link);
      }
    } catch (error) {
      if (ownsStatus()) saveStatus.textContent = error.message;
    } finally {
      if (log.onsubmit === submitLog) save.disabled = false;
    }
  };
  const submitLog = log.onsubmit;
  element('result').hidden = true;
  element('quiz').oninput = () => {
    graded = null;
    element('result').hidden = true;
  };
  function gradeSelections(selections) {
    const result = window.academyNetworkQuiz.grade(questions, selections);
    if (!result) return;
    const { rows, correctCount, score, weak } = result;
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
    element('score').textContent = `${correctCount}/${rows.length} 정답 · ${score}%`;
    element('feedback').replaceChildren(...rows.map((row, index) => create('li',
      `${index + 1}번 ${row.correct ? '정답' : '오답'} · 내 답: ${row.answer} · ${row.explanation}`)));
    graded = { ...result, date, selections };
    refreshCopy();
    saveStatus.textContent = '';
    element('result').hidden = false;
    return result;
  }
  element('quiz').onsubmit = (event) => {
    event.preventDefault();const answers=new FormData(event.currentTarget);
    if(gradeSelections(questions.map(([qid])=>{const v=answers.get(qid);return v===null?null:Number(v);})))openRecordSheet();
  };
  const studyReady=Boolean(window.academyStudy&&window.academyStudyContent&&window.academyMastery);
  const mastery=window.academyMastery?.mount(element('concept-mastery'),{id,slot:recordSlot,title,drills:content?.drills??[],quizItems:studyReady?window.academyStudyContent.questions('network',id,recordSlot):undefined,onQuizComplete:gradeSelections,onRecord:openRecordSheet,onReset:()=>{graded=null;element('result').hidden=true;}});
  element('quiz').hidden=Boolean(studyReady&&mastery);
  element('legacy-quiz').hidden=Boolean(studyReady&&mastery);
  if(studyReady&&mastery){element('activity-section').hidden=true;element('example-section').hidden=true;element('writing').hidden=true;element('plan-section').hidden=true;}else{element('legacy-concepts').hidden=false;}
  setupTopicNavigation(id,recordSlot);
  if(!mastery){for(const name of ['activity-section','example-section','writing','network-extra-practice']){const n=element(name);element('lesson').append(n);n.hidden=false;}}
  element('open-recall').hidden=true;
  element('open-recall').onclick=()=>mastery?.openQuiz();
  if(studyReady&&mastery&&fragment.get('mode')==='quiz')mastery.openQuiz(fragment.get('review')==='1',false);
  if(studyReady)element('question-count').textContent='기존 채점 '+questions.length+'문항 · 상황 판단과 조건 변경 문제를 포함한 카드형 회상 퀴즈에서 학습하세요.';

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


function openRecordSheet(){const sheet=element('record-sheet');if(element('result').hidden)return;if(!sheet.open)sheet.showModal();document.body.classList.add('sheet-open');}
function setupTopicNavigation(id,slot){
  const topics=window.academyStudyContent.navigationItems('network');
  const select=element('topic-select');
  select.replaceChildren();let group='',holder=select;for(const t of topics){if(t.group!==group){group=t.group;holder=create('optgroup');holder.label=group||'기타';select.append(holder);}const o=create('option',t.front);o.value=t.id;holder.append(o);}
  const index=Math.max(0,topics.findIndex(t=>t.id===id+'/'+slot));select.value=topics[index].id;
  const go=i=>{if(topics[i])location.hash=topics[i].href;};
  select.onchange=()=>go(topics.findIndex(t=>t.id===select.value));
  element('topic-prev').disabled=index===0;element('topic-next').disabled=index===topics.length-1;
  element('topic-prev').onclick=()=>go(index-1);element('topic-next').onclick=()=>go(index+1);
  element('glossary-open').onclick=()=>{
    const sheet=element('glossary-sheet');const root=element('glossary-root');
    const all=window.academyStudyContent.words('network');
    const terms=globalThis.academyIntoWeek01?.[id+'/'+slot]?.terms||[];
    const keys=new Set(terms.map(t=>t[0].trim().toLowerCase()));
    const current=all.filter(t=>keys.has(t.front.toLowerCase())||[...keys].some(k=>t.front.toLowerCase().split(' / ').includes(k)));
    const nav=create('div');nav.className='sheet-tabs';const holder=create('div');
    function draw(only){nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(only?0:1))));window.academyStudy.mount(holder,{scope:'network:words',items:only&&current.length?current:all,title:'용어집',accent:'',description:'',kind:'words',compact:true});}
    for(const [label,only] of [['현재 토픽',true],['전체 용어',false]]){const b=create('button',label);b.type='button';b.onclick=()=>draw(only);nav.append(b);}
    root.replaceChildren(nav,holder);draw(Boolean(current.length));sheet.showModal();document.body.classList.add('sheet-open');
  };
}
function bindSheets(){
  const sheet=element('ai-sheet'), tabs=element('ai-tabs');
  function show(tab){for(const [key,id] of [['question','ai-question'],['history','chat-history'],['settings','ai-settings']])element(id).hidden=key!==tab;tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ai===tab)));}
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>show(b.dataset.ai));
  element('chat-question-shortcut').addEventListener('click',()=>{show('question');if(!sheet.open)sheet.showModal();document.body.classList.add('sheet-open');element('chat-question').focus({preventScroll:true});});
  for(const d of document.querySelectorAll('.study-sheet')){d.querySelector('[data-close-sheet]').onclick=()=>d.close();d.addEventListener('close',()=>document.body.classList.remove('sheet-open'));d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)d.close();}});}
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
  bindSheets();
} else {
  element('app-error').textContent = '학습 데이터를 불러오지 못했습니다.';
  element('app-error').hidden = false;
}
