# Network & Security Engineering Academy

Week 01의 모바일 학습·퀴즈·Wireshark 실습을 제공하는 정적 웹페이지입니다. HTML(HyperText Markup Language, 웹 문서 구조), CSS(Cascading Style Sheets, 화면 스타일), JavaScript(페이지 동작)를 사용합니다.

`index.html`을 열면 과목별 학습 홈이 표시됩니다. 네트워크 엔지니어(CCNA, Cisco Certified Network Associate)와 정보처리기사에서 개념·용어·영어·오답과 복습으로 이동합니다. `#lesson=w01-d02&session=am`은 화요일 출근, `#lesson=w01-d02&session=pm`은 화요일 퇴근, `#lesson=w01-review`는 주간 복습입니다. 평일 각 회차에는 40분 진행표, 개념과 예제, 자동 채점 7문항과 서술형 3문항이 있습니다. PC 실습은 금·토·일 화면에서 `week-01-ping.pcap`을 내려받아 Wireshark에서 엽니다. PCAP(Packet Capture)은 패킷 캡처 파일 형식입니다.

| 경로 | 역할 |
| --- | --- |
| `index.html` | 학습 홈과 일별 수업 화면 |
| `css/dashboard.css` | 과정 선택과 학습 메뉴 스타일 |
| `js/dashboard.js` | 과정·카테고리 이동, 용어 검색, 영어 문제 의도, 개인 복습 링크 |
| `data/week-01-english.js` | 공개 단어장과 자체 제작 영어 지문 해석 문제 |
| `css/academy.css` | 반응형 스타일 |
| `js/academy.js` | 세션 선택, 헤더 탐색, 채점 및 결과 복사 |
| `data/week-01.js` | Week 01 학습일, 기본 용어, 기존 문항과 주말 학습 |
| `data/week-01-commute.js` | Week 01 평일 출근·퇴근의 개념, 예제, 문제와 답안 기준 |
| `labs/week-01-ping.pcap` | 문서용 IP와 가상 MAC으로 합성한 정상 ping 요청·응답 |
| `docs/OPERATIONS.md` | 아키텍처, 저장 및 배포 흐름, 자동화와 검증 체크리스트 |

GitHub Pages 소스를 `main` 브랜치의 `/(root)`로 설정하는 배포 구조입니다. `index.html`과 `css/`, `js/`, `data/`, `labs/`를 함께 커밋합니다. 실제 게시 URL은 배포 완료 후 Pages 설정에서 확인합니다.
