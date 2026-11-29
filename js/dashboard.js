'use strict';

(() => {
  if (!window.academyWeek || !window.academyEnglish) return;

  const tracks = {
    network: { title: '네트워크 엔지니어 (CCNA)', detail: '데이터센터 네트워크·보안' },
    certification: { title: '정보처리기사', detail: '실기 준비 · Week 17–20' },
  };
  const categories = [
    ['topics', '개념 공부', '주제별 개념과 적용 실습'],
    ['vocabulary', '용어 공부', '약어, 풀네임과 문맥에서의 뜻'],
    ['english', '영어 공부', '영어 지문이 요구하는 답의 형식 읽기'],
    ['review', '오답·복습', '주간 복습, 개인 오답과 학습 기록'],
  ];
  const weekTopics = [
    ['계층과 첫 홉', 'OSI, TCP/IP, 목적지 IP와 다음 홉 MAC'],
    ['캡슐화와 데이터 단위', '프레임·패킷·세그먼트, 라우터 입구·출구'],
    ['전달 방식', '유니캐스트·브로드캐스트·멀티캐스트'],
    ['장비 역할과 장애 분석', '스위치·라우터·방화벽과 관측 지점'],
    ['Wireshark 읽기', 'IPv4 ping 요청·응답과 표시 필터'],
  ];
  const certificationSections = {
    topics: ['실기 집중 학습', ['Week 17 · 시험 범위 점검, C·Java·Python 코드 읽기, SQL과 이론', 'Week 18 · 코드 실행 결과, SQL, 정규화, 설계·네트워크·보안', 'Week 19 · 시간 제한 모의고사, 반복 오답과 취약 이론', 'Week 20 · 기출·프로그래밍·SQL 최종 복습']],
    vocabulary: ['용어 학습 범위', ['프로그래밍 · 배열, 반복문, 참조, 반환과 실행 결과', '데이터베이스 · 기본 키, 정규화, 트랜잭션과 SQL', '이론 · 소프트웨어 설계, 네트워크와 보안']],
    english: ['영문 표기 읽기', ['SQL(Structured Query Language, 구조화 질의 언어) 구문과 조건 읽기', '코드의 변수, 조건과 반환값이 뜻하는 실행 결과 설명']],
    review: ['복습 계획', ['코드 실행 결과, SQL, 이론별로 틀린 이유 기록', 'Week 19 시간 제한 모의고사와 Week 20의 재풀이에 연결']],
  };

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

  const categoryIcons = { home: 'home', topics: 'layers', vocabulary: 'book', english: 'type', review: 'clock' };

  function lead(track) {
    const heading = node('header', undefined, 'dashboard-lead');
    heading.append(node('h1', track === 'network' ? '네트워크 학습 대시보드' : '정보처리기사 학습 대시보드'),
      node('p', track === 'network' ? 'CCNA · Cisco Certified Network Associate' : '실기 집중 과정 · 2027.03.22 – 04.18'));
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

  function studyList(track) {
    const panel = node('section', undefined, 'syllabus');
    const heading = node('div', undefined, 'section-caption');
    heading.append(node('h2', track === 'network' ? '이번 주 학습' : '실기 학습 계획'),
      node('span', track === 'network' ? 'Week 01' : 'Week 17–20'));
    panel.append(heading);
    const lessons = window.academyWeek.lessons;
    const entries = track === 'network' ? weekTopics : certificationSections.topics[1].map(line => line.split(' · '));
    entries.forEach(([name, note], index) => {
      const item = node('details', undefined, 'unit');
      item.open = index === 0;
      const summary = node('summary');
      const num = node('span', String(index + 1).padStart(2, '0'), 'unit-number');
      num.setAttribute('aria-hidden', 'true');
      const week = track === 'network' ? lessons[index][1] : name;
      summary.append(num, node('span', track === 'network' ? name : note, 'unit-name'),
        node('span', week, 'unit-tag'), icon('chevron'));
      const body = node('div', undefined, 'unit-body');
      if (track === 'network') {
        const [id, , , , goal] = lessons[index];
        body.append(node('p', goal));
        const pair = node('div', undefined, 'commute-pair');
        for (const [slot, label] of [['am', '출근'], ['pm', '퇴근']]) {
          const action = link('', lesson(id, slot));
          action.append(node('small', label + ' · 40분'), node('strong', window.academyCommute.sessions[id][slot].title));
          pair.append(action);
        }
        body.append(pair);
      } else {
        body.append(node('p', name + ' 예정 학습 · ' + note), link('계획 자세히 보기', route('topics', track)));
      }
      item.append(summary, body);
      panel.append(item);
    });
    return panel;
  }

  function shortcuts(track) {
    const panel = node('aside', undefined, 'resources');
    panel.append(node('h2', track === 'network' ? '학습 바로가기' : '과정별 준비'));
    const network = [
      ['vocabulary', '영어 단어장', '약어와 용어', 'book', route('vocabulary', track)],
      ['english', '문제 의도 해석', 'CCNA 영어 연습', 'type', route('english', track)],
      ['lab', '패킷 분석 실습', 'Wireshark · 토요일', 'pulse', lesson('w01-d06')],
      ['review', '오답·주간 복습', '회상과 재풀이', 'clock', route('review', track)],
    ];
    const items = track === 'network' ? network : categories.map(([id, title]) =>
      [id, title, '예정 학습 범위', categoryIcons[id], route(id, track)]);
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
    grid.append(studyList(track), shortcuts(track));
    return grid;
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
    return [list, card('주말 실습과 복습', lab),
      card('다음 개념', bullet(['Ethernet과 주소 결정 프로토콜', 'IPv4와 서브넷', '스위치의 프레임 전달', '라우팅과 방화벽']))];
  }

  function vocabulary() {
    const { core, phrases, general } = window.academyEnglish.vocabulary;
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
      for (const [title, rows] of [['약어와 풀네임', core], ['네트워크 표현', phrases], ['예문의 일반 단어', general]]) {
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
      node('p', '가상 네트워크 사례로 만든 자체 연습 문제 12개입니다.'));
    data.cases.forEach((item, index) => {
      const question = node('blockquote', item.question);
      question.lang = 'en';
      exercises.append(node('h3', (index + 1) + '. ' + item.title), question,
        disclosure('해석·질문 의도·답안 펼치기', node('p', '해석 · ' + item.translation),
          node('p', '의도 · ' + item.intent), node('p', '예시 답안 · ' + item.answer)));
    });
    return [exercises, verbs];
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
    const candidate = params.get('view');
    const view = categories.some(([id]) => candidate === id) ? candidate : 'home';
    document.getElementById('crumb').textContent = launchLesson ? 'Week 01 수업' : tracks[track].title;
    const current = currentLesson();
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
    menu.replaceChildren(...[['home', '대시보드'], ...categories].map(([id, name]) => {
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
        if (track === 'certification') {
          const [title, outline] = certificationSections[view];
          inner.append(card(title, node('p', '커리큘럼에서 예정된 학습 항목입니다.'), bullet(outline)));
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
