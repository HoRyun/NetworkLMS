# Academy 운영 및 검증

## 구성과 흐름

| 구성 요소 | 역할 |
| --- | --- |
| ChatGPT Project | 기준 커리큘럼 확인, 기술 검증, 학습 데이터와 문제 생성, 결과 평가 |
| GitHub | 공개 가능한 공통 템플릿, 콘텐츠, 시뮬레이션, 가상 실습 자료의 버전 관리 |
| GitHub Pages | 저장소의 정적 파일을 게시하고 모바일에서 열 수 있는 주소 제공 |
| Notion Academy | 메인 대시보드, 오늘 학습, 전체 일정, 게시 주소, 비공개 학습 결과와 역량 |
| Adaptive Learning | 오답 태그와 실습 근거를 읽고 다음 회상 문제와 주간 복습에 반영 |

콘텐츠 생성 → GitHub 커밋 → GitHub Pages 게시 → Notion 링크와 Lesson URL 갱신 → 학습 → 결과 복사·Notion 기록 → 오답 분석 → 후속 복습 문항 생성.

## 최소 기능 제품

Week 01에는 평일 출근·퇴근 40분씩 10회, 토요일 실습 1회, 일요일 주간 복습 1회를 사용합니다. 평일 회차는 진행표, 개념, 풀이 예제, 기술 영어, 자동 채점 7문항과 답안 기준이 있는 서술형 3문항으로 구성합니다. 화면에서 헤더 확인, 퀴즈 자동 채점, 기술 영어 약어 풀이, 실습 캡처 다운로드와 결과 복사가 가능합니다. 주차가 추가되면 안정된 세션 ID로 데이터 파일을 추가하고 공통 렌더러를 재사용합니다. 주차별 게시 시점에 인덱스에서 데이터 파일을 선택하거나 같은 구조의 학습 진입점을 연결합니다. 별도 인증 서버나 학습 결과 전송 API(Application Programming Interface, 응용 프로그램 인터페이스)의 필요성은 사용 중 판단합니다.

## Notion 구조

| 대상 | 운영 기준 |
| --- | --- |
| Master Curriculum | Week를 기준으로 Phase, Topic, 학습 목표, 시작일·종료일, 우선순위, 상태와 학습·실습 주소를 관리합니다. |
| Daily Learning Log | Session ID, 날짜, 회차, 주제, 계획·실측 시간, 점수, 이해도, 취약점, 질문, 복습일을 관리합니다. |
| Skill Matrix | 기술별 목표와 현재 수준, 평가 증거, 최근 평가일, 다음 검토일을 관리합니다. |
| Lab & Troubleshooting | 가상 구성·장애·추정 원인·검증·복구·결과·증거를 기록합니다. |
| Technical English | 약어, 풀네임, 한국어 뜻, 영어 정의, 예문과 숙련도를 기록합니다. |
| Mistake Notes | 문항 ID, 오답 이유, 정답 근거, 관련 기술, 복습 횟수와 일정을 기록합니다. |
| Weekly Review | 주차별로 계획·실제 학습 시간, 완료 세션 수, 실습 근거, 개선점, 다음 주 복습 내용을 기록합니다. |
| Career Portfolio | 공개 범위를 확인한 가상 실습의 기술 증거 후보를 기록합니다. |

## 결과 저장과 조정

1. 웹 화면에서 채점한 뒤 실제 학습 시간, 이해도, 개인 가상 실습 증거 또는 질문을 입력할 수 있습니다. 직접 저장 연동이 활성화된 경우 **Notion에 저장**을 누르고, 성공 메시지의 기록 링크를 확인합니다. **결과 복사**를 통해 Academy 채팅에 붙여 넣는 흐름도 사용할 수 있습니다. 미제공 숫자는 비웁니다.
2. `학습일|세션|콘텐츠 ID`의 동일 Session ID를 조회하고 한 행을 생성하거나 갱신합니다. 동일 ID 행이 이미 여러 개면 새 행을 만들기 전에 기존 결과를 확인합니다.
3. 오답에는 문항 ID와 틀린 이유를 기록합니다. Skill Matrix의 현재 수준은 실제 근거가 확보된 경우에만 변경합니다. 숙련도 1은 용어 식별, 2는 흐름 설명, 3은 실습·검증, 4는 독립 장애 대응입니다.
4. 다음 학습에서 최근 취약점과 예정된 복습을 조회하고 하나를 다른 가상 상황에 재출제합니다. `test:` 결과는 검증 시에만 사용하며 실제 점수와 시간에서 제외합니다.
5. 직접 저장은 Week 01 네트워크 회상 퀴즈를 지원합니다. 서버에서 학습 페이지와 동일한 문제 데이터로 다시 채점합니다. 기존 행의 메모와 수동으로 작성한 페이지 본문을 보존하면서 자동 채점 답안을 갱신합니다. 실제 학습 시간, 이해도, 메모를 비우고 다시 제출하면 기존 값이 유지됩니다. 새 기록 또는 상태 미입력 기록은 퀴즈만 완료한 근거이므로 상태를 `일부 완료`로 설정하고 기존 수동 상태는 보존합니다. 서술형·추가 연습 결과는 해당 화면의 결과 복사를 사용합니다.

### 직접 저장 배포

Cloudflare Workers의 서버 함수가 Notion 요청을 처리합니다. GitHub OAuth는 로그인한 계정의 고유 번호를 확인하고 HoRyun 계정에만 저장을 허용합니다. GitHub 토큰은 계정 확인 요청에만 사용합니다. 같은 브라우저에서 7일 동안 로그인 상태를 유지합니다. 회차별 Durable Object는 요청을 순서대로 처리하며 학습 내용은 Notion에 저장합니다.

1. Notion 내부 연결의 읽기·삽입·수정 권한을 설정한 뒤 **Daily Learning Log** 데이터베이스에만 연결을 추가합니다. 해당 데이터 소스 ID를 확인합니다.
2. 기존 GitHub 연동에서 Worker 빌드 루트는 `worker`입니다. 명령줄에서 배포할 경우 저장소 루트에서 `npx wrangler deploy --config worker/wrangler.jsonc`를 실행합니다.
3. GitHub의 **Settings → Developer settings → OAuth Apps → New OAuth App**에서 앱 이름을 `NetworkLMS`로 지정합니다. 홈페이지는 `https://horyun.github.io/NetworkLMS/`, 콜백 주소는 `https://networklms.ghfusdl7201.workers.dev/auth/github/callback`입니다. 이 주소에서 GitHub 로그인 결과를 받습니다.
4. Cloudflare Worker의 **Settings → Variables and Secrets → Production**에 다음 항목을 **Secret**으로 추가한 뒤 **Deploy**를 누릅니다.

   | 이름 | 값 |
   | --- | --- |
   | `GITHUB_CLIENT_ID` | GitHub OAuth 앱의 Client ID |
   | `GITHUB_CLIENT_SECRET` | GitHub OAuth 앱의 Client Secret |
   | `NOTION_TOKEN` | Notion 내부 연결 토큰 |
   | `NOTION_DATA_SOURCE_ID` | Daily Learning Log 데이터 소스 ID |

5. Worker의 `/save`를 열고 HoRyun 계정으로 로그인합니다. 로그인 후 저장 창이 학습 페이지와 연결되지 않으면 학습 페이지로 돌아가 **Notion에 저장**을 다시 누릅니다.
6. `index.html`의 `academy-notion-worker` 메타 태그가 Worker의 HTTPS 원본 주소를 가리키는지 확인하고 GitHub Pages에 게시합니다.
7. `node scripts/check-notion-save.mjs`로 모의 연결을 확인합니다. 실제 연결에서 첫 저장, 같은 회차 재저장, 저장 링크, 미인증 요청의 차단을 확인합니다.

[GitHub OAuth 앱 설정](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) · [Cloudflare Worker 비밀 변수](https://developers.cloudflare.com/workers/configuration/secrets/) · [Notion 내부 연결 설정](https://developers.notion.com/guides/authorization/overview)

### ChatGPT 질문 패널 (현재 기본)

수업 제목 아래의 강조된 **ChatGPT에 질문하기** 버튼을 누르면 핵심 개념 아래 질문 패널이 열립니다. ChatGPT의 사이트 아이콘은 외부 서비스 표시용이며 OpenAI 소유입니다. 아이콘이 표시되지 않아도 버튼 문구와 동작은 유지됩니다. 질문을 입력하면 현재 주차·회차·제목·학습 목표와 답변 조건을 포함한 프롬프트가 브라우저에서 생성됩니다. **프롬프트 복사 → ChatGPT 열기 → 붙여 넣고 전송** 순서로 사용합니다. 클립보드 접근이 차단되면 선택된 프롬프트를 직접 복사합니다. 다른 수업 또는 회차로 이동하면 이전 질문을 초기화합니다.

**NetworkLMS 프로젝트 바로가기 설정**에서 개인 ChatGPT 프로젝트 URL을 저장할 수 있습니다. 링크는 현재 브라우저의 localStorage(로컬 저장소)에만 저장하고, 기본 주소는 https://chatgpt.com/ 입니다. 모바일에서 앱이 열릴지는 OS와 브라우저의 링크 설정에 따릅니다. 웹페이지는 자동 전송, 별도 AI API 호출, 답변의 웹페이지 내 표시를 하지 않습니다. ChatGPT로 전달하는 프롬프트에는 짧은 답변과 Notion 기록 요청이 들어 있습니다. 기관 정보나 인증 정보는 입력하지 않습니다.

질문과 답변은 ChatGPT의 Notion 연결을 통해 Academy 아래 **Learning Question Log**에 한 질문당 한 행으로 기록합니다. 날짜, 주차, 수업 ID, 주제, 핵심 개념과 짧은 답변을 저장하고 퀴즈 시간·점수와 분리합니다. 동일 Question ID는 중복 생성하지 않습니다. 실제 오개념이 확인된 경우에만 Mistake Notes에 추가합니다. 민감한 정보는 기록하지 않으며 저장 성공 확인 및 실패 표시는 ChatGPT에서 수행합니다.

학습 화면의 **학습로그 불러오기**에서 현재 주차 또는 주제의 조회 프롬프트를 복사합니다. ChatGPT에서 기술 키워드 또는 다른 주차를 요청할 수도 있습니다. 질문 기록과 기존 Daily Learning Log를 읽기 전용으로 조회하며 테스트는 제외합니다. Notion의 주차·주제별 질문 복습 보기에서도 검색할 수 있습니다. 재사용 지침은 `skills/networklms-question-log/SKILL.md`에 있습니다. 프로젝트에 파일을 첨부하지 않아도 웹 프롬프트 자체에 핵심 절차가 포함되어 있습니다.

Gemini 질문 버튼과 스크립트 로딩은 일시 중단합니다. 기존 Gemini Worker 코드, 인증 경로와 테스트는 향후 재사용을 위해 보존합니다. 기존 Notion 저장 흐름과 비밀 변수에는 변경이 없습니다.

`node scripts/check-chat-question.mjs`로 프롬프트 생성, 수업 전환, 클립보드 대체 경로, 프로젝트 URL 검증과 초기화를 모의 검사합니다.

## 예약 작업

| 실행 | 일정(KST, 한국 표준시) | 동작 |
| --- | --- | --- |
| 출근 학습 | 월–금 오전 7:50 | 해당 날짜 페이지의 출근 40분 섹션을 갱신합니다. |
| 퇴근 학습 | 월–금 오후 5:50 | 같은 날짜 페이지의 퇴근 40분 섹션을 갱신합니다. |
| 토요일 실습 | 오전 11:40 전후 | 150분 개인 가상 실습을 준비합니다. |
| 주간 복습 | 일요일 오후 6:20 전후 | 실제 기록으로 주간 요약을 작성하고 다음 연습 문제를 만듭니다. 주당 기준은 640분이며 일요일 복습 90분을 포함합니다. |

기간은 2026-11-30부터 2027-07-15까지입니다. 시험 일정은 기존 로드맵의 일정으로 기록합니다. 예약 실행 시 데이터 조회·갱신 권한과 실제 게시 여부는 실행 결과에서 확인합니다. 게시가 불가능한 경우에도 연결 권한이 있는 곳에 보관하고 실패 지점을 표시합니다.

## 공개 경계

정적 사이트 코드는 공개 가능한 가상 콘텐츠를 사용합니다. 기관 장비 이름, 주소, 구성도, 패킷, 로그, 방화벽 정책, 인증 정보, 개인 기록과 Notion의 비공개 이동 주소는 저장소에서 제외합니다. 다운로드 캡처에는 문서 예제용 IPv4 대역과 가상 MAC만 사용했습니다. 직접 저장을 활성화하면 사용자가 저장을 누른 회차의 답안과 선택 입력만 보호된 서버 함수로 전송합니다.

## 구현 및 확인 순서

- [x] 기존 주차 제목·단계·일정 찾아서 Master Curriculum에 33행(32주와 최종 정리) 등록 확인.
- [x] Notion 데이터베이스 생성, 조회, 행 수정, 링크 등록 확인.
- [x] HTML/CSS/JavaScript 공통 화면, Week 01 데이터, 합성 캡처 준비.
- [x] 테스트 로그와 가상 오답을 Notion에 입력한 뒤, 해당 태그를 다음 학습의 변형 문제에 사용.
- [x] 일일·주간 예약 작업 생성 및 일일 작업 수동 실행.
- [x] 공개 승인 후 HoRyun/NetworkLMS의 main 브랜치에 소스와 합성 실습을 등록하고 index.html을 재조회.
- [x] main 브랜치 루트에서 Pages 게시. 공개 Week 01 페이지의 퀴즈·헤더·후속 문제를 브라우저에서 확인하고 Notion Week 01 페이지 및 Lesson URL에 연결.
- [ ] 예정 시각의 독립 실행에서 Notion 읽기·쓰기, GitHub 읽기·쓰기, 예약 실행 파일 접근을 각각 확인. 오류가 있으면 기존 학습 화면을 사용하고 실패 작업을 기록.
- [ ] 사용자의 실제 학습 1회를 기록하고 다음 예약 결과에 이전 오답 근거가 사용됐는지 확인.

## 과정별 메뉴와 주간 영어 자료

학습 홈에서는 네트워크 엔지니어(CCNA)와 정보처리기사 과정을 선택합니다. 네트워크 과정에서는 개념, 검색 가능한 단어장, 영어 질문 의도 해석, 오답·복습의 네 메뉴를 사용합니다. 정보처리기사에는 12주 계획과 Week 01의 회차별 필답형 연습을 제공합니다.

Notion에서는 주차마다 영어 단어장과 질문 의도 해석 하위 페이지를 각각 한 개 유지하고, 평일과 주말에 추가된 용어·문항을 같은 페이지에 반영합니다. 공개 웹의 오답·복습 메뉴에는 개인 Notion 링크를 등록할 수 있습니다. 링크만 현재 브라우저에 저장하며 개인 학습 내용은 Notion에서 접근합니다.

## 출처 검토와 학습 개선

학습 페이지의 **출처와 검증**에는 시험 기관 출제기준, 기술 표준 또는 공식 문서, 관련 절과 확인일을 둡니다. 시험 범위 확인과 개별 정답 검증을 구분합니다. 해당 주제의 문서는 `data/evidence.js`에서 참조 키 하나로 관리합니다. 출제기준이나 기술 버전이 바뀌면 적용 날짜와 영향을 받는 항목을 먼저 찾습니다.

| 확인 대상 | 공개 전 기준 |
| --- | --- |
| 출제 범위 | 기관 원문과 적용일을 확인합니다. 추정 배점이나 비공개 문항을 출제기준으로 사용하지 않습니다. |
| 개념 | 주장별 문서와 절을 연결합니다. 토폴로지, 프로토콜 버전, 방언, 예외를 검토합니다. |
| 예제와 문제 | 정답을 한 가지 해석으로 좁힐 조건이 있는지 확인합니다. 코드·SQL·가상 패킷은 가능하면 실행해 기대값을 대조하고 런타임/버전/실측값을 남깁니다. 명세 대조, 손 추적, 실제 실행, 사람 검토 중 완료된 방법만 표시합니다. |
| 수정과 보류 | 자료가 충돌하거나 검산이 끝나지 않은 새 문항은 보류합니다. 고친 문항은 ID를 보존하고 변경 이유와 영향을 남깁니다. 답 또는 평가 의도가 바뀌면 개정 번호도 기록합니다. |

Week 01 웹에서는 채점 오답을 11개 개념 유형에 연결합니다. **오답 복습 문제 만들기** 또는 **추가 개념 문제 만들기**로 조건과 숫자를 바꾼 문제 3개와 해설을 같은 화면에 생성합니다. 정해 둔 규칙으로 조합하므로 브라우저에서 계산할 수 있습니다. 지원 범위 밖의 주제는 문서 검증을 요구하는 프롬프트를 작성해 사용자가 Academy 채팅에서 이어가는 방식입니다. 추가 연습을 기록할 때는 해당 화면에서 결과를 복사합니다.

주간 리뷰에는 첫 풀이, 같은 문제의 재풀이, 3–7일 뒤 처음 보는 문제를 구분합니다. 실수 원인과 문제 ID도 함께 기록합니다. 반복 오답은 개념 설명 → 가상 조건을 바꾼 재평가 → 지연 복습 순서로 나누고, 기록이 없으면 진도나 합격 가능성에 점수를 매기지 않습니다. 모의고사 둘은 문항을 겹치지 않게 하고 시험 직전 두 점수와 시간, 실제 시험 후 결과를 비공개 Notion에서 비교합니다.

검증 규칙이나 문제 생성 코드를 수정하면 저장소 루트에서 `node scripts/check-learning-quality.mjs`를 실행합니다. 이 검사는 대표 정답과 화면의 생성 동작을 확인합니다. 새 C·Java·Python·SQL 예제를 실제 환경에서 실행한 결과를 대신하지 않습니다.

### 처음 보는 문제와 재풀이 기록

변형 복습 문항(P1)과 첫 학습 3–7일 뒤에 푸는 별도 점검 문항(T1)을 분리합니다. **처음 보는 문제로 점검**을 열면 개념별 두 문제를 제시합니다. 브라우저는 열람일과 다음 변형 번호만 보관하며, 같은 세트를 이미 열었다면 같은 점검의 재풀이로 표시합니다. 다른 기기에서는 이전 열람 여부를 직접 확인합니다. 답안과 자체 평가를 Notion에 남기려면 결과를 복사해 Academy 채팅으로 보냅니다.

수업별 문항을 사람이 설명할 수 있는지 보기 위해 **스스로 맞힘**, **해설 도움으로 해결**, **아직 어려움**을 답안과 함께 기록합니다. 미평가는 별도로 셉니다. 운영 중 첫 풀이와 재풀이를 다른 기록으로 저장하고, 후속 수업은 미숙하거나 해설에 의존한 개념을 우선 확인합니다. 문항 버전 또는 수정 이력이 필요할 때 같은 문제 번호의 근거와 채점 기준을 추적합니다.


## 개념 체화 도구 (into / STE-inspired)

원본 스킬: https://github.com/jha0313/skills_repo/tree/main/into . 설치 CLI(Command Line Interface, 명령줄 인터페이스): `npx skills add https://github.com/jha0313/skills_repo --skill into`. 외부 저장소의 파일·스크립트·권한을 검토하고 신뢰할 수 있는 버전을 선택한 뒤 설치한다. ChatGPT 예약 실행 환경에 설치가 확인되지 않았다면 설명 구조를 내장 지침으로 적용한다. into는 설명 순서를 선택하는 도구이며 영상 생성기나 기술 영어 인증 도구가 아니다.

ASD-STE100 (Simplified Technical English, 간소화 기술 영어) Issue 9의 원칙을 참고한다: https://www.asd-ste100.org/about_STE.html . 용어와 조건을 명확히 하고 짧은 능동 문장을 사용한다. 한국어 해석과 약어 풀이를 함께 제공하며 기술 예외를 생략하지 않는다. 공식 사전 전체 검토 전에는 STE-inspired로 표시한다. 각 개념의 기술 근거는 기존 `data/evidence.js`와 해당 공식 문서를 참조한다.

Week 01의 12개 회차에 `js/concept-mastery.js`의 회차별 4장면 예제와 공통 렌더러를 연결한다. 기술 설명(영어·한국어), 단계/항목 다이어그램과 표, 클릭식 설명, 기존 서술·회상 퀴즈, 무음 32초 세로형 HTML 쇼츠를 제공한다. 쇼츠는 MP4 영상이 아니다. 점수·문항 ID·Notion 저장 로직은 수정하지 않는다. 지원하지 않는 회차는 패널을 숨긴다. 향후 주차는 해당 개념 ID에 맞는 데이터를 추가하고 원문 및 예제 검증을 거친다. 이번 패널은 회차별 대표 예제로 시작하며 개별 개념 전체의 시뮬레이션을 제공한다고 주장하지 않는다. 비교형 예제는 흐름이 아니라 항목별 비교임을 표시한다. 40분/150분/90분 기존 시간 안에서 필요한 도구만 선택한다.

### Card learning and mastery dashboard

The Week 01 English and concept views use `js/study-ui.js`, `js/study-content.js`, and `css/study-ui.css`. Original glossary design reference: learner-supplied offline HTML; only presentation and interactions are adapted. Existing course vocabulary and passages remain the content basis. English words and passages have independent progress; concepts and question review status are separate. LocalStorage key: `networklms-study-v1` (per course, category and stable item ID). Browser storage is not account sync, and existing Notion learning records are not imported or overwritten. The original network quiz IDs and option indices are passed to the existing grading and Notion bridge; certification original IDs and copyable result remain unchanged. Supplementary questions use local review state, not the existing scored payload. Legacy practice generation code remains for compatibility and its existing regression tests, but the extra/unseen buttons are no longer mounted in lesson UI. 

Run `node scripts/check-study-ui.mjs` in addition to prior tests. The regression uses a simulated DOM, not a mobile browser. Check actual phone layout, card flips, quiz responses, storage persistence and Notion save in a real session before claiming live end-to-end verification.


## Strict grading — Phase 1 development (not approved)

Run `node scripts/verify/run-all.mjs` from the repository root after installing Playwright and Chromium as in the existing mobile workflow. It runs harness policy unit tests before the existing regressions, then records evidence and category scores in `reports/score.json` and `reports/score.md`. The separate CI workflow uploads both reports even if grading fails. A nonzero exit is expected while checks remain incomplete. Do not merge or publish new learning content on that basis. Missing or unexecuted evidence is NOT RUN, not a pass. The current implementation is a fail-closed checkpoint, not an approved release gate.

Baseline contracts are in `reports/baseline/`; do not regenerate from changed content to conceal drift. See `docs/AUDIT.md` and `PROGRESS.md` for remaining gaps. No new or reauthored content, certification edits, claims, curriculum map, or visualizations are authorized during Phase 1. Existing Week 01 mastery is pending reauthoring. Separate semantic fact checking, browser evidence, reproducible lab checks and review provenance must be implemented and run before approval. No test may be weakened to accept content.
