# 온기 · AI Companion Robot & Platform

소프트웨어공학 TEAM05의 데스크톱 웹 MVP다. 아파트에 사는 어르신과 가족이 복약 안부, 가족 기억, 방문 일정과 생활 지원을 이용하는 흐름을 구현했다.

- [공개 웹 MVP](https://onki-family-care.eagerjuice128.chatgpt.site/)
- [인터랙티브 IR 발표자료](https://onki-presentation.eagerjuice128.chatgpt.site/ir/)
- [프로젝트 Jira](https://sweteam05.atlassian.net/browse/TEAM05-30)

## 로컬 실행

Node.js 24 이상에서 실행한다.

```sh
npm ci
npm start
```

브라우저에서 http://127.0.0.1:8765 를 연다. 로컬 통합판은 샘플 데이터, 브라우저 세션별 SQLite 저장, 캘린더·스마트홈 Mock MCP 도구 호출을 지원한다. 기본 DB 경로는 `.local/onki.sqlite`이며 `ONKI_DB_PATH`와 `ONKI_PORT`로 바꿀 수 있다.

### 로컬 발표자료

```sh
npm run build:presentation
python -m http.server 4173 --bind 127.0.0.1 --directory .local/presentation
```

http://127.0.0.1:4173/ir/ 에서 발표자료와 그 안의 MVP를 연다. 빌드가 `dist/`의 현재 웹 화면을 발표자료에 복사한다.

## 시연 순서

1. IR 5장 **MVP 열기 → 가족 초대 → 초대 저장 → 초대 수락**. 미리 입력된 예시 이름과 이메일을 사용한다. 보호자 화면에서 기억과 건강 기록의 열람 범위를 확인한다.
2. IR 6장 **알림 설정 → 재확인 요청 → 대기 시간 경과**. 방금 연결한 보호자를 지정한다. 응답이 없는 경우의 표시와 늦은 복약 확인 이후의 갱신을 확인한다.
3. IR 7장 **MVP 열기 → 보내기 → 원문 열기**. 입력된 질문으로 공유 기억을 찾는다.
4. 로컬 통합판에서 방문 일정의 **등록 승인**과 **우리 집** 가상 기기 제어를 실행하면 공식 MCP SDK가 로컬 Mock Server의 도구를 호출한다.

공개 웹은 기록과 사진을 현재 브라우저에 저장하며 외부 처리 흐름을 화면에서 보여준다. 로컬 통합판의 보호자·입주민 역할도 샘플용 전환이다. 기억 대화는 권한을 적용한 키워드 검색과 준비된 응답을 사용한다. 실결제, OAuth, 실기기 제어, 외부 LLM 호출은 제품 설계 범위다.

## 저장소 구성

| 경로 | 내용 |
| --- | --- |
| `dist/` | 웹 화면과 브라우저 실행 |
| `server/` | SQLite 세션과 Mock MCP 도구 |
| `presentation/` | 인터랙티브 시나리오 발표자료, IR, PPTX와 대본 |
| `docs/` | SRS 통합 검토본, MVP 계획, MCP 설계, 사업화 자료, 통합 테스트 |
| `tests/` | 정적 웹 시나리오와 로컬 통합 테스트 |

[UI 설계](DESIGN.md) · [통합 SRS](docs/Onki_SRS_Integrated_v1.1.pdf) · [통합 테스트 결과](docs/Onki_Integration_Test.pdf) · [제출용 IR PPTX](presentation/ir/onki-business-ir.pptx)

## 검증 재현

- 정적 웹 12개 시나리오. `npx playwright install chromium`으로 브라우저를 설치하고 `python -m http.server 49321 --bind 127.0.0.1 --directory dist` 실행 후 다른 터미널에서 `npm run test:web`을 실행한다.
- 로컬 통합 테스트. Python에 `playwright`를 설치한 뒤 기본 서버와, 포트 8766에서 `ONKI_MOCK_OFFLINE=1`을 지정한 서버를 실행한다. `python tests/check-integrated.py`가 승인, 저장, 세대 격리, 연결 실패를 확인한다. 두 서버에 서로 다른 `ONKI_DB_PATH`를 쓰며, 필요하면 `ONKI_ONLINE_URL`과 `ONKI_OFFLINE_URL`로 주소를 지정한다.
- 시스템에 설치된 Chromium을 사용하려면 두 테스트 실행 환경에 `ONKI_CHROMIUM_PATH`를 지정한다. 캡처는 `.local/` 아래에 기록한다.

기능 단위 브랜치에서 변경하고 PR에 해당 Jira 키를 적는다. 실계정 자격 증명이나 로컬 DB는 저장소에 올리지 않는다.
