'use strict';

(() => {
  if (!window.academyWeek || !window.academyEnglish) return;

  const certification = window.academyCertification;
  const tracks = {
    network: { title: '네트워크 엔지니어 (CCNA)', detail: '데이터센터 네트워크·보안' },
    certification: { title: '정보처리기사', detail: '실기 준비 · 12주' },
  };
  const categories = [
    ['topics', '개념 공부', '주제별 개념과 적용 실습'],
    ['english', '영어 공부', '영어 단어 · 영어 지문'],
    ['review', '오답·복습', '주간 복습, 개인 오답과 학습 기록'],
  ];
  const weekTopics = [
    ['계층과 첫 홉', 'OSI, TCP/IP, 목적지 IP와 다음 홉 MAC'],
    ['캡슐화와 데이터 단위', '프레임·패킷·세그먼트, 라우터 입구·출구'],
    ['전달 방식', '유니캐스트·브로드캐스트·멀티캐스트'],
    ['장비 역할과 장애 분석', '스위치·라우터·방화벽과 관측 지점'],
    ['Wireshark 읽기', 'IPv4 ping 요청·응답과 표시 필터'],
  ];
  function node(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(text, href, current = false) {
    const item = node('a', text);
    item.href = href;
    if (current) item.setAttribute('aria-current', 'page');
    return item;
  }

  function route(view, track) {
    return '#view=' + view + '&track=' + track;
  }

  function lesson(id, slot) {
    return '#lesson=' + id + (slot ? '&session=' + slot : '');
  }

  function currentLesson() {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
    if (date < '2026-11-30' || date > '2026-12-06') return ['Week 01 수업', lesson('w01-d01', 'am')];
    const day = (Date.parse(date) - Date.parse('2026-11-30')) / 86_400_000;
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(new Date());
    const id = window.academyWeek.lessons[day][0];
    return ['오늘의 학습', lesson(id, day < 5 ? (time >= '17:50' ? 'pm' : 'am') : undefined)];
  }

  function bullet(items) {
    const list = node('ul');
    list.append(...items.map(text => node('li', text)));
    return list;
  }

  function card(title, ...content) {
    const item = node('section', undefined, 'dashboard-card');
    item.append(node('h2', title), ...content);
    return item;
  }

  function disclosure(label, ...content) {
    const item = node('details');
    item.append(node('summary', label), ...content);
    return item;
  }

  function icon(kind) {
    const item = node('span', undefined, 'icon i-' + kind);
    item.setAttribute('aria-hidden', 'true');
    return item;
  }

  const categoryIcons = { evidence: 'book', home: 'home', topics: 'layers', vocabulary: 'book', english: 'type', review: 'clock' };

  function lead(track) {
    const heading = node('header', undefined, 'dashboard-lead');
    heading.append(node('h1', track === 'network' ? '네트워크 학습 대시보드' : '정보처리기사 학습 대시보드'),
      node('p', track === 'network' ? 'CCNA · Cisco Certified Network Associate' : '실기 대비 12주 · 2027.01.18–04.11'));
    return heading;
  }

  function categoryMenu(track, view) {
    const nav = node('nav', undefined, 'category-menu');
    nav.setAttribute('aria-label', '학습 방식');
    nav.append(...[['home', '전체'], ...categories].map(([id, name]) => link(name, route(id, track), id === view)));
    return nav;
  }

  function duration(minutes) {
    const hours = Math.floor(minutes / 60);
    return (hours ? hours + '시간' : '') + (minutes % 60 ? (hours ? ' ' : '') + minutes % 60 + '분' : '');
  }

  function statistics() {
    const daily = window.academyWeek.lessons.map(([, label, schedule]) => ({
      day: label.split(' ')[0],
      minutes: [...schedule.matchAll(/(\d+)분/g)].reduce((sum, match) => sum + Number(match[1]), 0),
    }));
    const amounts = [daily.slice(0, 5).reduce((sum, d) => sum + d.minutes, 0), daily[5].minutes, daily[6].minutes];
    const sum = amounts.reduce((a, b) => a + b, 0);
    const panel = node('aside', undefined, 'statistics');
    panel.setAttribute('aria-label', 'Week 01 학습 계획 통계');
    const plan = node('section', undefined, 'stat-card');
    plan.append(node('h2', '주간 학습 계획'));
    const ring = node('div', undefined, 'ring');
    ring.style.setProperty('--p1', (amounts[0] / sum * 100) + '%');
    ring.style.setProperty('--p2', ((amounts[0] + amounts[1]) / sum * 100) + '%');
    const center = node('div', undefined, 'ring-center');
    center.append(node('strong', String(sum)), node('span', '분 계획'));
    ring.append(center);
    const legend = node('ul', undefined, 'legend');
    ['출퇴근', '주말 실습', '주간 복습'].forEach((label, i) => {
      const row = node('li');
      row.append(node('span', label), node('strong', amounts[i] + '분'));
      legend.append(row);
    });
    plan.append(ring, legend);
    const timeline = node('section', undefined, 'stat-card daily-chart');
    timeline.append(node('h2', '요일별 학습량'));
    const chart = node('ul', undefined, 'bars');
    const max = Math.max(...daily.map(d => d.minutes));
    daily.forEach(({ day, minutes }) => {
      const bar = node('li');
      bar.setAttribute('aria-label', day + '요일 ' + minutes + '분');
      const column = node('i');
      column.style.setProperty('--height', (minutes / max * 100) + '%');
      bar.title = day + '요일 ' + minutes + '분';
      bar.append(column, node('span', day));
      chart.append(bar);
    });
    timeline.append(chart, node('p', '한 주 계획 · ' + duration(sum)));
    panel.append(plan, timeline);
    return panel;
  }

  function studyList() {
    const panel = node('section', undefined, 'syllabus');
    const heading = node('div', undefined, 'section-caption');
    heading.append(node('h2', '이번 주 학습'),
      node('span', 'Week 01'));
    panel.append(heading);
    const lessons = window.academyWeek.lessons;
    weekTopics.forEach(([name], index) => {
      const item = node('details', undefined, 'unit');
      item.open = index === 0;
      const summary = node('summary');
      const num = node('span', String(index + 1).padStart(2, '0'), 'unit-number');
      num.setAttribute('aria-hidden', 'true');
      const week = lessons[index][1];
      summary.append(num, node('span', name, 'unit-name'),
        node('span', week, 'unit-tag'), icon('chevron'));
      const body = node('div', undefined, 'unit-body');
      const [id, , , , goal] = lessons[index];
      body.append(node('p', goal));
      const pair = node('div', undefined, 'commute-pair');
      for (const [slot, label] of [['am', '출근'], ['pm', '퇴근']]) {
        const action = link('', lesson(id, slot));
        action.append(node('small', label + ' · 40분'), node('strong', window.academyCommute.sessions[id][slot].title));
        pair.append(action);
      }
      body.append(pair);
      item.append(summary, body);
      panel.append(item);
    });
    return panel;
  }

  function shortcuts(track) {
    const panel = node('aside', undefined, 'resources');
    panel.append(node('h2', track === 'network' ? '학습 바로가기' : '과정별 준비'));
    const network = [
      ['vocabulary', '영어 단어장', '약어와 용어', 'book', route('english', track)+'&part=words'],
      ['english', '문제 의도 해석', 'CCNA 영어 연습', 'type', route('english', track)+'&part=passages'],
      ['lab', '패킷 분석 실습', 'Wireshark · 토요일', 'pulse', lesson('w01-d06')],
      ['review', '오답·주간 복습', '회상과 재풀이', 'clock', route('review', track)],
    ];
    const items = track === 'network' ? network : categories.map(([id, title]) =>
      [id, title, { topics: 'Week 01 수업 전체', vocabulary: '프로그래밍과 SQL', english: '실기 지문과 코드 표기', review: '주말 진단 6문항' }[id], categoryIcons[id], route(id, track)]);
    items.push(['evidence', '출처와 검증', '시험 범위와 기술 근거', 'book', route('evidence', track)]);
    for (const [id, title, description, symbol, href] of items) {
      const button = link('', href);
      button.className = 'resource r-' + id;
      button.append(icon(symbol), node('strong', title), node('small', description));
      panel.append(button);
    }
    return panel;
  }

  function overview(track) {
    const grid = node('div', undefined, track === 'network' ? 'overview' : 'overview certification');
    if (track === 'network') grid.append(statistics());
    grid.append(track === 'network' ? studyList() : certificationPlan(), shortcuts(track));
    return grid;
  }

  function certificationRoute(unit) {
    return route('topics', 'certification') + '&unit=' + unit;
  }

  function certificationPlan() {
    const panel = card('정보처리기사 실기 12주 로드맵',
      node('p', '2027년 제1회 기준 · 실기 접수 ' + certification.exam.registration + ' · 기사 필답형 ' + certification.exam.date),
      node('p', '평일 40분 한 회차씩, 주말 90분을 기준으로 계획했습니다.'),
      link('공식 시행계획', certification.exam.plan), node('span', ' · '),
      link('Q-Net 출제기준', certification.exam.standard));
    const list = node('ol', undefined, 'cert-roadmap');
    certification.weeks.forEach(([dates, title, objective], index) => {
      const item = node('li');
      item.append(node('strong', title), node('span', dates, 'cert-meta'), node('p', objective));
      if (index === 0) item.append(link('Week 01 수업 열기', route('topics', 'certification')));
      list.append(item);
    });
    panel.append(list, node('p', certification.finalReview));
    return panel;
  }

  function certificationTopics() {
    const heading = card('Week 01 · 출력 추적과 실력 진단',
      node('p', '1/18–1/24 · 평일 40분 × 5회 + 주말 90분 · 총 4시간 50분'),
      node('p', '각 회차는 개념 10분, 풀이 예제 10분, 문제 15분, 오답 기록 5분입니다. 주말에는 90분 진단·재풀이를 진행합니다.'));
    const list = node('div', undefined, 'review-links');
    for (const unit of certification.sessions) {
      list.append(link(unit.date + ' · ' + unit.title, certificationRoute(unit.id)));
    }
    heading.append(list);
    return heading;
  }

  function certificationLesson(unit,params) {
    const headings = card(unit.title, node('p', unit.date + ' · ' + unit.minutes + '분 · 자체 연습 자료'));
    headings.append(link('Week 01 회차 목록', route('topics', 'certification')));
    const extra = card('공식 출처');const source=window.academyQuality?.sources('certification',unit.id);if(source)extra.append(source);
    const mastery = node('section', undefined, 'mastery-panel');

    const notes = card('기존 개념과 코드 추적');
    unit.notes.forEach(([title, body]) => notes.append(node('h3', title), node('p', body)));
    if (unit.example) {
      const [title, source, explanation] = unit.example;
      const code = node('pre', undefined, 'cert-code');
      code.append(node('code', source));
      notes.append(node('h3', title), code, disclosure('풀이 펼치기', node('p', explanation)));
    }
    notes.append(node('h3', '손으로 추적하기'), node('p', unit.drill));
    const exercises = card(unit.questions.length + '문항 · 필답형 연습',
      node('p', '답을 먼저 적은 다음 채점하거나 해설을 펼쳐 확인하세요.'));
    const form = node('form', undefined, 'review-form');
    const inputs = unit.questions.map(([prompt, answer, explanation], index) => {
      const label = node('label', (index + 1) + '. ' + prompt);
      const input = node('input');
      input.id = 'cert-answer-' + index;
      input.autocomplete = 'off';
      input.spellcheck = false;
      label.htmlFor = input.id;
      const feedback = node('p', undefined, 'cert-feedback');
      form.append(label, input, feedback, disclosure('정답과 해설', node('p', '정답 · ' + answer), node('p', explanation)));
      return { input, answer, feedback };
    });
    const submit = node('button', '채점', 'primary');
    const status = node('p');
    status.setAttribute('role', 'status');
    const normalize = value => value.trim().replace(/\s+/g, ' ').replace(/\s*([,\[\]])\s*/g, '$1');
    form.append(submit, status);
    function gradeCert(selections){
      inputs.forEach(({input},i)=>{input.value=selections[i]??'';});
      let correct = 0;
      const wrong = [];
      for (const [index, { input, answer, feedback }] of inputs.entries()) {
        const good = normalize(input.value) === normalize(answer);
        if (good) correct++;
        else if (input.value.trim()) wrong.push(index);
        feedback.textContent = good ? '정답' : (input.value.trim() ? '답을 다시 확인하세요.' : '미응답');
      }
      status.textContent = correct + '/' + inputs.length + ' 정답';

      const answered = inputs.map(({ input }, index) => input.value.trim() ? index + 1 : null).filter(Boolean);
      const itemId = i => 'CERT-W01-' + unit.id.toUpperCase() + '-Q' + (i + 1);
      resultNote.value = [
        'Academy 학습 결과 저장 · 정보처리기사 Week 01',
        '회차: ' + unit.title,
        '날짜: ' + new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()),
        '점수: ' + correct + '/' + inputs.length + ' · 응답 ' + answered.length + '문항',
        '오답: ' + (wrong.map(itemId).join(', ') || '없음'),
        ...wrong.map(i => itemId(i) + ' 내 답: ' + inputs[i].input.value.trim() + ' / 정답: ' + inputs[i].answer),
        '첫 풀이 / 재풀이:',
        '실제 학습 시간 및 틀린 이유:',
      ].join('\n');
      resultPanel.hidden = false;
    }
    form.addEventListener('submit',event=>{event.preventDefault();gradeCert(inputs.map(x=>x.input.value));});
    const resultPanel = disclosure('Notion 기록용 결과', node('p', '아래 내용을 복사해 Academy 채팅에 붙여 넣고 첫 풀이인지 재풀이인지 기록하세요.'));
    const resultNote = node('textarea');
    resultNote.readOnly = true;
    resultNote.rows = 8;
    resultNote.setAttribute('aria-label', 'Notion 기록용 채점 결과');
    resultPanel.append(resultNote);
    resultPanel.hidden = true;
    exercises.append(form, resultPanel);
    const studyReady=Boolean(window.academyStudy&&window.academyStudyContent&&window.academyMastery);
    const widget=window.academyMastery?.mount(mastery,{id:'cert',slot:unit.id,title:unit.title,drills:unit.questions.map(([q,a,e])=>[q,a+' · '+e]),quizItems:studyReady?window.academyStudyContent.questions('certification',unit.id):undefined,onQuizComplete:gradeCert,onRecord:()=>{resultPanel.open=true;resultPanel.scrollIntoView({block:'start'});},onReset:()=>{resultPanel.hidden=true;}});
    if(studyReady&&widget){if(params?.get('mode')==='quiz')widget.openQuiz(params.get('review')==='1',false);form.hidden=true;const open=node('button','카드형 회상 퀴즈 열기','primary');open.type='button';open.addEventListener('click',()=>widget.openQuiz());exercises.prepend(open);}
    return [headings, mastery, notes, exercises, extra];
  }

  function certificationContent(view, params) {
    if (view === 'topics') {
      const unit = certification.sessions.find(item => item.id === params.get('unit'));
      return unit ? certificationLesson(unit,params) : [conceptOverview('certification'),certificationTopics()];
    }
    if (view === 'review') return certificationLesson(certification.sessions.at(-1));
    if (view === 'vocabulary') {
      return [card('Week 01 · 실기 용어', ...uniqueTerms([...certification.terms,...Object.entries(globalThis.academyIntoWeek01||{}).filter(([id])=>id.startsWith('cert/')).flatMap(([,item])=>item.terms)]).map(([term, meaning, example]) =>
        disclosure(term, node('p', meaning), node('p', example))))];
    }
    return [card('Week 01 · 코드와 영어 지문 읽기',
      node('p', '지시 표현을 먼저 읽고 문제에서 요구하는 값을 구분하세요.'),
      ...certification.terms.filter(([term]) => ['Trace', 'Output', 'Return value', 'Exactly / at least'].includes(term))
        .map(([term, meaning, example]) => disclosure(example, node('p', term + ' · ' + meaning))),
      ...Object.entries(globalThis.academyIntoWeek01||{}).filter(([id])=>id.startsWith('cert/')).map(([,c])=>disclosure(c.examEnglish.question,node('p','해석 · '+c.examEnglish.translation),node('p','의도 · '+c.examEnglish.intent),node('p','예시 답안 · '+c.examEnglish.answer))),
      link('금요일 지문 연습 5문항', certificationRoute('reading')))];
  }

  function concepts() {
    const list = card('Week 01 · 주제별 수업');
    weekTopics.forEach(([title, context], index) => {
      const date = window.academyWeek.lessons[index][1];
      const id = window.academyWeek.lessons[index][0];
      const row = node('div', undefined, 'topic-row');
      const info = node('div');
      info.append(node('h3', title), node('p', date + ' · ' + context));
      const actions = node('div', undefined, 'topic-links');
      actions.append(link('출근 40분', lesson(id, 'am')), link('퇴근 40분', lesson(id, 'pm')));
      for (const item of actions.children) item.setAttribute('aria-label', title + ' ' + item.textContent);
      row.append(info, actions);
      list.append(row);
    });
    const lab = node('div', undefined, 'review-links');
    lab.append(link('토요일 Wireshark 실습', lesson('w01-d06')), link('일요일 주간 복습', lesson('w01-review')));
    return [conceptOverview('network'),list, card('주말 실습과 복습', lab),
      card('다음 개념', bullet(['Ethernet과 주소 결정 프로토콜', 'IPv4와 서브넷', '스위치의 프레임 전달', '라우팅과 방화벽']))];
  }

  function uniqueTerms(rows) {const seen=new Set();return rows.filter(r=>{const k=r[0].toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});}
  function vocabulary() {
    const { core, phrases, general } = window.academyEnglish.vocabulary;
    const added = uniqueTerms(Object.entries(globalThis.academyIntoWeek01||{}).filter(([id])=>!id.startsWith('cert/')).flatMap(([,item])=>item.terms)).filter(r=>![...core,...phrases,...general].some(x=>x[0].toLowerCase()===r[0].toLowerCase()));
    const label = node('label', '단어 또는 뜻 검색');
    label.htmlFor = 'vocab-search';
    const search = node('input', undefined, 'vocab-search');
    search.id = 'vocab-search';
    search.type = 'search';
    search.placeholder = '예: ARP, 다음 홉';
    const status = node('p');
    status.setAttribute('role', 'status');
    const root = node('div');
    const heading = card('Week 01 · 영어 단어장', label, search, status, root);
    function filter() {
      const query = search.value.trim().toLocaleLowerCase();
      root.replaceChildren();
      let total = 0;
      for (const [title, rows] of [['약어와 풀네임', core], ['네트워크 표현', phrases], ['예문의 일반 단어', general], ['새 개념 · 예문과 회상', added]]) {
        const relevant = rows.filter(row => row.join(' ').toLocaleLowerCase().includes(query));
        if (!relevant.length) continue;
        total += relevant.length;
        const section = node('section');
        section.append(node('h3', title), ...relevant.map(([word, ...meaning]) =>
          disclosure(word, ...meaning.map(item => node('p', item)))));
        root.append(section);
      }
      status.textContent = total ? total + '개 항목 · 항목을 열어 뜻을 확인하세요.' : '검색 결과가 없습니다.';
    }
    search.addEventListener('input', filter);
    filter();
    return [heading];
  }

  function english() {
    const data = window.academyEnglish.english;
    const verbs = card('지시 동사와 조건',
      node('p', '영어 지문을 읽고 요구 동작·대상·조건·답의 형식을 메모한 뒤 해석을 확인하세요.'),
      ...data.verbs.map(([word, meaning, output]) => disclosure(word, node('p', meaning), node('p', output))),
      ...data.clues.map(([word, meaning]) => disclosure(word, node('p', meaning))));
    const exercises = card('Week 01 · CCNA 문제 의도 해석',
      node('p', '기존 지문 12개와 새 개념 기술 영어 해석 연습을 제공합니다.'));
    const newCases=Object.entries(globalThis.academyIntoWeek01||{}).filter(([id])=>!id.startsWith('cert/')).map(([id,c])=>({title:id+' · '+c.title,...c.examEnglish}));
    [...data.cases,...newCases].forEach((item, index) => {
      const question = node('blockquote', item.question);
      question.lang = 'en';
      exercises.append(node('h3', (index + 1) + '. ' + item.title), question,
        disclosure('해석·질문 의도·답안 펼치기', node('p', '해석 · ' + item.translation),
          node('p', '의도 · ' + item.intent), node('p', '예시 답안 · ' + item.answer)));
    });
    return [exercises, verbs];
  }

  function conceptOverview(track){
    const root=node('section');if(!window.academyStudyContent||!window.academyStudy)return root;
    const items=window.academyStudyContent.overviewItems(track);
    window.academyStudy.overview(root,{scope:window.academyStudyContent.courseScope(track),items,questionItems:items.flatMap(x=>x.questions),title:track==='network'?'네트워크':'정보처리기사',accent:'개념 학습 현황',description:'이해한 개념, 복습할 개념과 오답 문항을 별도로 추적합니다. 각 회차에서 개념 이해 상태를 직접 표시할 수 있습니다.'});
    return root;
  }
  function englishStudy(track,params){
    const root=node('div'),nav=node('nav',undefined,'category-menu'),kind=params.get('part')==='passages'?'passages':'words';
    nav.setAttribute('aria-label','영어 학습 카테고리');
    nav.append(link('영어 단어',route('english',track)+'&part=words',kind==='words'),link('영어 지문',route('english',track)+'&part=passages',kind==='passages'));root.append(nav);
    const holder=node('section');root.append(holder);const content=window.academyStudyContent;
    window.academyStudy.mount(holder,{scope:track+':'+kind,items:kind==='words'?content.words(track):content.passages(track),title:track==='network'?'네트워크 CCNA':'정보처리기사',accent:kind==='words'?'실무 영어 단어장':'영어 지문·문제 의도',description:kind==='words'?'약어, 풀네임, 한글 뜻과 기술 영어 문장을 카드로 익히세요.':'문제의 지시 동사, 조건과 요구 답안 형식을 먼저 파악하고 해석과 근거를 확인하세요.',kind});
    return root;
  }

  function notionAddress(raw) {
    if (!raw) return '';
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' &&
        ['app.notion.com', 'notion.so', 'www.notion.so'].includes(url.hostname) &&
        !url.port && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function review(params) {
    const fields = [['mistakes', '개인 오답노트'], ['weekly', '개인 주간 복습']];
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('academy-review-links') || '{}') || {}; } catch {}
    const links = node('div', undefined, 'review-links');
    const form = node('form', undefined, 'review-form');
    const inputs = new Map();
    for (const [key, label] of fields) {
      const caption = node('label', label + ' 주소');
      caption.htmlFor = 'review-' + key;
      const input = node('input');
      input.id = caption.htmlFor;
      input.type = 'url';
      input.placeholder = 'https://app.notion.com/…';
      input.value = notionAddress(params.get(key)) || notionAddress(saved[key]);
      inputs.set(key, input);
      form.append(caption, input);
    }
    function updateLinks() {
      const available = fields.flatMap(([key, label]) => {
        const url = notionAddress(inputs.get(key).value);
        return url ? [link(label, url)] : [];
      });
      links.replaceChildren(link('Week 01 복습 문제', lesson('w01-review')), ...available);
    }
    updateLinks();
    const status = node('p');
    status.setAttribute('role', 'status');
    const save = node('button', '이 브라우저에 링크 저장');
    save.type = 'submit';
    form.append(save, status);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries([...inputs].map(([key, input]) => [key, notionAddress(input.value.trim())]));
      if ([...inputs].some(([key, input]) => input.value.trim() && !values[key])) {
        status.textContent = 'HTTPS Notion 페이지 주소를 입력하세요.';
        return;
      }
      updateLinks();
      try {
        localStorage.setItem('academy-review-links', JSON.stringify(values));
        status.textContent = '현재 브라우저에 링크를 저장했습니다.';
      } catch {
        status.textContent = '링크를 갱신했습니다. 이 브라우저의 저장 설정에 따라 새로 열 때 다시 입력할 수 있습니다.';
      }
    });
    const intro = node('p', 'Notion에 로그인하면 개인 기록을 열 수 있습니다.');
    return [card('Week 01 복습과 오답노트', intro, links,
      disclosure('개인 Notion 링크 연결', form))];
  }

  const Dashboard = document.getElementById('academy-dashboard');
  const Lesson = document.getElementById('lesson-screen');
  const target = document.getElementById('dashboard-content');
  const trackLinks = document.getElementById('track-links');

  const sidebar = document.querySelector('.rail');
  const toggle = document.getElementById('nav-toggle');
  function setMenu(open) {
    sidebar.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  sidebar.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  sidebar.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });

  function render(event) {
    if (location.hash === '#main') return;
    const url = new URL(location.href);
    const params = new URLSearchParams(url.hash.slice(1));
    const launchLesson = params.has('lesson') || (!params.has('view') && url.searchParams.has('lesson'));
    Lesson.hidden = !launchLesson;
    Dashboard.hidden = launchLesson;
    const track = !launchLesson && params.get('track') === 'certification' ? 'certification' : 'network';
    const candidate = params.get('view')==='vocabulary'?'english':params.get('view');
    const view = candidate === 'evidence' || categories.some(([id]) => candidate === id) ? candidate : 'home';
    document.getElementById('crumb').textContent = launchLesson ? 'Week 01 수업' : tracks[track].title;
    const current = track === 'certification' ? ['정보처리기사 Week 01', route('topics', track)] : currentLesson();
    const weekLink = document.getElementById('week-link');
    weekLink.textContent = current[0];
    weekLink.href = current[1];
    trackLinks.replaceChildren(...Object.entries(tracks).map(([key, { title }]) => {
      const item = link('', route(view, key), key === track);
      const label = node('span', title);
      item.append(icon(key === 'network' ? 'network' : 'certificate'), label);
      return item;
    }));
    const menu = document.getElementById('rail-shortcuts');
    menu.replaceChildren(...[['home', '대시보드'], ...categories, ['evidence', '출처와 검증']].map(([id, name]) => {
      const item = link('', route(id, track), !launchLesson && id === view);
      item.append(icon(categoryIcons[id]), node('span', name));
      return item;
    }));
    if (!launchLesson) {
      target.replaceChildren(lead(track), categoryMenu(track, view));
      if (view === 'home') {
        target.append(overview(track));
      } else {
        const inner = node('div', undefined, 'section-page');
        if (view === 'evidence') {
          inner.append(window.academyQuality.sourceCatalog(track));
        } else if(view==='english'&&window.academyStudy&&window.academyStudyContent){
          inner.append(englishStudy(track,params));
        } else if (track === 'certification') {
          inner.append(...certificationContent(view, params));
        } else {
          const section = { topics: concepts, vocabulary, english, review: () => review(params) }[view];
          inner.append(...section());
        }
        target.append(inner);
      }
    }
    if (event) {
      document.getElementById('main').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', render);
  render();
})();
