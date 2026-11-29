---
name: networklms-question-log
description: Answer NetworkLMS questions briefly, save explicitly requested learning question records to Notion, and retrieve learning history by week, lesson, or concept. Use for NetworkLMS 학습 질문 and 학습로그 불러오기.
---

# NetworkLMS 질문 기록 및 복습

## 응답
- 한국어로 핵심 답변 2~4문장(권장 300자 이내), 약어의 영어 풀네임과 한국어 의미 포함. 추가 상세 설명은 사용자가 요청할 때만.
- 질문만으로 오개념이나 숙련도를 판단하지 않는다. 가상 예시만 사용하고 불확실한 점을 표시한다.
- 학습 기록 요청이 포함된 NetworkLMS 프롬프트는 답변 후 아래 저장 절차를 수행한다. 단순 일반 채팅은 자동 저장하지 않는다.
- 실제 기관 정보, 개인정보, 비밀키, 주소·로그·구성 등의 민감한 값이 들어 있으면 저장하지 말고 일반화된 질문으로 다시 요청하도록 안내한다.

## 저장
1. Notion의 Network & Security Engineering Academy 아래 Learning Question Log 데이터베이스를 찾아 실제 데이터 소스 스키마를 fetch한다. 같은 이름의 다른 데이터베이스는 사용하지 않는다.
2. 프롬프트의 Question ID로 기존 행을 조회한다. 이미 있으면 새 행을 만들지 말고 기존 링크를 반환한다. 조회 실패 또는 모호한 생성 결과를 성공으로 간주하지 않는다.
3. 없으면 한 행을 만든다. Question(질문 원문), Question ID, Date(한국 시간 질문 날짜), Week, Lesson ID, Session, Topic(수업 제목), Concept(핵심 기술 용어), Answer(짧은 답변), Status(질문 기록), Lesson URL(제공된 공개 수업 링크)을 실제 스키마로 저장한다. 빠진 값은 추측하지 않는다. 질문 기록에는 점수, 시간, 숙련도를 추가하지 않는다. 질문 원문과 답변은 Notion에만 저장한다.
4. 사용자 발언에서 명백한 잘못된 이해가 확인되거나 오답 저장을 요청한 경우만 Status를 오개념 확인으로 지정하고 기존 Mistake Notes에 실제 Incorrect Understanding, Correct Understanding, Related Technology, 필요하면 Root Cause, Status=복습 필요를 저장한다. Question 제목에 Question ID를 붙이고 중복 조회한다. 추정 원인·점수·복습 횟수는 만들지 않는다. 단순 질문은 오답으로 기록하지 않는다.
5. 생성 응답 또는 재조회로 성공 여부를 검증한 뒤 답변 끝에 짧은 Notion 기록 링크를 표시한다. 연결·권한·조회·쓰기 실패 시 미저장 또는 부분 저장이라고 명시하고 재시도용 Question ID와 필요한 기록을 제공한다. 자동 저장을 했다고 꾸며내지 않는다.

## 불러오기
- "학습로그 불러오기", "질문 기록 불러오기", "Week 01 학습로그", "ARP 질문 기록", "이번 수업 질문 기록" 등을 요청하면 새 행을 만들지 않고 조회한다.
- Learning Question Log에서 Week / Lesson ID / Session / Topic / Concept / Question 중 제공된 필터를 사용한다. 주차는 Week NN 형식, 기술 키워드는 Concept, Topic, Question을 검색한다. 주차와 키워드가 함께 제공되면 AND로 결합한다.
- 학습로그 전체 요청이면 Daily Learning Log의 같은 범위도 별도로 조회해 실제 퀴즈 점수·시간을 보여준다. 오답 요청이면 Mistake Notes에서 실제 오답만 조회한다. 관련 없는 기록을 섞지 않는다.
- 항상 Status=테스트 또는 test: ID를 제외한다. 날짜는 한국 시간 기준으로 해석한다. 실제 조회 결과만 날짜, 질문, 당시 답변 요약, Notion 링크 형태로 간단히 표시한다. 일치 행이 없으면 없다고 말한다. 결과가 많으면 최근 10개를 우선 보여주고 추가 조회 가능 여부를 표시한다. 검색 실패는 빈 결과와 구분한다.
- 반복 질문이나 미해결 질문은 후속 복습 후보로 제안할 수 있지만 사용자의 오개념이나 숙련도를 자동 확정하지 않는다.

## 사용 범위
ChatGPT 프로젝트에 이 파일을 업로드하거나 해당 지침을 프로젝트 지침에 추가할 수 있다. 웹에서 생성하는 프롬프트에도 저장/조회 핵심 절차가 포함되어 있어 이 파일 없이도 작동하도록 설계했다. ChatGPT에서 Notion 연결 및 쓰기/읽기 권한이 있어야 하며, 모바일에서 질문을 붙여 넣고 직접 전송해야 한다. GitHub에 개인 Notion 주소, 인증 정보 또는 학습 기록을 넣지 않는다.
