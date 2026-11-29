'use strict';

window.academyEvidence = {
  "checkedOn": "2026-11-29",
  "sources": {
    "cisco": [
      "Cisco CCNA 200-301 시험 범위",
      "Cisco · v1.1/v2.0 전환 안내",
      "https://learningnetwork.cisco.com/s/ccna-exam-topics"
    ],
    "qnet": [
      "정보처리기사 종목 안내·출제기준",
      "Q-Net · 2027–2029 출제기준",
      "https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=1320"
    ],
    "moel": [
      "2027 국가기술자격 검정시행계획",
      "고용노동부 공고 제2026-518호",
      "https://www.moel.go.kr/news/notice/noticeView.do?bbs_seq=20261100752"
    ],
    "host": [
      "RFC 1122 · 호스트의 통신 계층",
      "RFC(Request for Comments, 인터넷 기술 표준·권고 문서) · §1.1.3, §3.3.1",
      "https://www.rfc-editor.org/rfc/rfc1122"
    ],
    "route": [
      "RFC 1812 · IPv4 라우터",
      "IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) · §5.2.2, §5.3.1",
      "https://www.rfc-editor.org/rfc/rfc1812"
    ],
    "arp": [
      "RFC 826 · ARP 주소 해석",
      "ARP(Address Resolution Protocol, 주소 결정 프로토콜)",
      "https://www.rfc-editor.org/rfc/rfc826"
    ],
    "icmp": [
      "RFC 792 · ICMP 요청과 응답",
      "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) · Echo or Echo Reply Message",
      "https://www.rfc-editor.org/rfc/rfc792"
    ],
    "ip": [
      "RFC 791 · IPv4 데이터그램",
      "§3.1 · Internet Header Format",
      "https://www.rfc-editor.org/rfc/rfc791"
    ],
    "multi": [
      "RFC 1112 · IPv4 멀티캐스트",
      "§1 · IP Multicast",
      "https://www.rfc-editor.org/rfc/rfc1112"
    ],
    "wireshark": [
      "Wireshark 사용자 가이드 · 표시 필터",
      "§6.3 · 캡처 결과에서 필터 적용",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkDisplayFilterSection.html"
    ],
    "wicmp": [
      "Wireshark 필터 참조 · ICMP",
      "icmp.type, icmp.seq의 표시 필드",
      "https://www.wireshark.org/docs/dfref/i/icmp.html"
    ],
    "c": [
      "WG14 N1570 · C11 위원회 초안",
      "§6.5.2.4, §6.5.5, §6.8.5.3, §6.8.6.2",
      "https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf"
    ],
    "java": [
      "Java 언어 명세 · Java SE 21",
      "SE(Standard Edition, 표준 에디션) · §15.10.4, §15.12.4.5",
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html"
    ],
    "arrays": [
      "Java 언어 명세 · 배열",
      "Java SE 21 · §10.7 배열의 length",
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7"
    ],
    "python": [
      "Python 3.14 · 내장 자료형",
      "시퀀스 연산, range, 슬라이싱",
      "https://docs.python.org/3.14/library/stdtypes.html"
    ],
    "alias": [
      "Python 3.14 · 복사",
      "대입과 얕은 복사",
      "https://docs.python.org/3.14/library/copy.html"
    ],
    "builtin": [
      "Python 3.14 · 내장 함수",
      "print의 sep, end",
      "https://docs.python.org/3.14/library/functions.html#print"
    ],
    "pyreturn": [
      "Python 3.14 · return 문",
      "단순문 · 반환값과 함수 종료",
      "https://docs.python.org/3.14/reference/simple_stmts.html#the-return-statement"
    ],
    "sql": [
      "PostgreSQL 18 · SELECT",
      "WHERE, ORDER BY",
      "https://www.postgresql.org/docs/18/sql-select.html"
    ],
    "count": [
      "PostgreSQL 18 · 집계 함수",
      "COUNT(*)와 COUNT(expression)",
      "https://www.postgresql.org/docs/18/functions-aggregate.html"
    ],
    "null": [
      "PostgreSQL 18 · 비교 연산",
      "IS NULL과 SQL의 UNKNOWN",
      "https://www.postgresql.org/docs/18/functions-comparison.html"
    ]
  },
  "lessonSources": {
    "network": {
      "w01-d01": [
        "host",
        "route",
        "arp"
      ],
      "w01-d02": [
        "host",
        "ip",
        "route",
        "icmp"
      ],
      "w01-d03": [
        "host",
        "multi"
      ],
      "w01-d04": [
        "route",
        "host",
        "wireshark"
      ],
      "w01-d05": [
        "icmp",
        "wireshark",
        "wicmp"
      ],
      "w01-d06": [
        "icmp",
        "wireshark",
        "wicmp"
      ],
      "w01-review": [
        "host",
        "route",
        "arp",
        "icmp"
      ]
    },
    "certification": {
      "c": [
        "c"
      ],
      "java": [
        "java",
        "arrays"
      ],
      "python": [
        "python",
        "alias",
        "builtin"
      ],
      "sql": [
        "sql",
        "count",
        "null"
      ],
      "reading": [
        "builtin",
        "pyreturn",
        "sql"
      ],
      "review": [
        "c",
        "java",
        "arrays",
        "python",
        "alias",
        "sql",
        "count",
        "builtin",
        "pyreturn"
      ]
    }
  },
  "cases": {
    "network": [
      [
        "hop",
        "첫 홉의 IP·MAC 주소",
        [
          "host",
          "route",
          "arp"
        ],
        [
          "첫 홉",
          "다음 홉",
          "게이트웨이",
          "MAC"
        ]
      ],
      [
        "layers",
        "캡슐화와 계층별 헤더",
        [
          "host",
          "ip",
          "icmp"
        ],
        [
          "OSI",
          "TCP/IP",
          "계층",
          "캡슐화",
          "PDU"
        ]
      ],
      [
        "ttl",
        "IPv4 TTL과 목적지 전달",
        [
          "ip",
          "route"
        ],
        [
          "TTL",
          "라우터",
          "홉 제한"
        ]
      ],
      [
        "delivery",
        "유니캐스트·브로드캐스트·멀티캐스트",
        [
          "host",
          "multi"
        ],
        [
          "전달 방식",
          "유니캐스트",
          "브로드캐스트",
          "멀티캐스트"
        ]
      ],
      [
        "device",
        "장비 역할과 관측 지점",
        [
          "route",
          "host",
          "wireshark"
        ],
        [
          "장비",
          "스위치",
          "방화벽",
          "관측",
          "증거"
        ]
      ],
      [
        "ping",
        "ICMP 요청·응답과 표시 필터",
        [
          "icmp",
          "wireshark",
          "wicmp"
        ],
        [
          "ICMP",
          "Wireshark",
          "ping",
          "캡처",
          "필터",
          "응답"
        ]
      ]
    ],
    "certification": [
      [
        "c",
        "C 반복문·정수 연산",
        [
          "c"
        ],
        [
          "C",
          "반복문",
          "정수",
          "나머지",
          "for",
          "continue"
        ]
      ],
      [
        "java",
        "Java 배열과 값 전달",
        [
          "java",
          "arrays"
        ],
        [
          "Java",
          "배열",
          "매개변수"
        ]
      ],
      [
        "python",
        "Python range·리스트 복사",
        [
          "python",
          "alias",
          "builtin"
        ],
        [
          "Python",
          "range",
          "슬라이스",
          "리스트"
        ]
      ],
      [
        "sql",
        "SQL 조건과 COUNT·NULL",
        [
          "sql",
          "count",
          "null"
        ],
        [
          "SQL",
          "WHERE",
          "COUNT",
          "NULL"
        ]
      ],
      [
        "reading",
        "출력·반환값·지문 구분",
        [
          "builtin",
          "pyreturn"
        ],
        [
          "출력",
          "반환",
          "지문",
          "이상",
          "초과"
        ]
      ]
    ]
  },
  "exam": {
    "network": [
      "cisco"
    ],
    "certification": [
      "qnet",
      "moel"
    ]
  }
};
