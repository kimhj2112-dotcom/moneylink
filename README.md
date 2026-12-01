# moneylink · 머니링크

유튜브 · 쇼츠 · 쿠팡 파트너스 · 구글 애드센스 · 네이버 · 카카오 · 스레드 · 인스타그램 · 페이스북 —
**쇼츠 제작, 영상 올리기, 글쓰기, 홍보로 수익을 내는 방법**을 공식 링크와 함께 모으는 사이트.
(구성은 skillallabout 사이트를 참고)

- 🔎 **수익화 찾기**: 수익화 방식(쇼츠·영상·글쓰기·홍보·판매·광고) 버튼 + 플랫폼 칩 + 종류(공식/방법/트렌드/주의) 필터 + 검색
- 📋 **상세 패널**: 요약 / 조건 / 단계별 체크리스트(브라우저에 저장) / 공식 링크(링크 점검 결과 표시) / 관련 로드맵
- 🧭 **로드맵**: 유튜브 쇼츠, 블로그+애드센스+쿠팡, 스레드 제휴, 네이버 블로그·클립, 인스타 릴스, 노하우 판매
- 🎯 **추천 받기**: 질문 3개(하고 싶은 일·가진 채널·얼굴 노출)로 맞는 방법과 로드맵 추천
- 📰 **최신 트렌드**: 뉴스 RSS 자동 수집 + 정리된 트렌드 + 수집 회차 기록
- ✅ **시작 전 체크**: 대가성 문구(복사), 세금, AI 콘텐츠 표시, 계정 보안

## 바로 보기
`index.html` 더블클릭, 또는

```
python -m http.server 8000
```
후 http://localhost:8000

> 로그인·대시보드는 `index.html` 더블클릭(file://)으로는 동작하지 않아요(브라우저가 모듈 스크립트를 막음). 로컬 서버나 GitHub Pages 주소로 여세요.

## 회원 · 내 대시보드 (Firebase)
- Firebase 프로젝트 `moneylink-65fb7` (무료 Spark 요금제) — 이메일/비밀번호 로그인 + Realtime Database(싱가포르).
- 정보 보기(수익화 찾기·로드맵·트렌드)는 누구나, **단계 체크·▶ 시작·내 대시보드**는 로그인 회원만.
- 대시보드: 유튜브 · 네이버 블로그 · 인스타그램 · 틱톡 · 페이스북 트랙(`assets/tracks.js`) — 단계 체크, 구독자·조회수 입력 시 수익화 기준까지 남은 양, 채널 주소·목표일·메모, 시작한 항목 목록.
- 저장 위치: `users/{uid}`(이름·가입 시각), `progress/{uid}/{항목 또는 t-플랫폼}`. 보안 규칙은 [`database.rules.json`](database.rules.json) — 본인 데이터만 읽고 쓸 수 있음. 규칙을 고치면 Firebase 콘솔 → Realtime Database → 규칙에 붙여 넣고 게시.
- `assets/firebase-config.js` 의 값은 공개 식별자(비밀 아님). 새 도메인에서 로그인하려면 콘솔 → Authentication → 설정 → 승인된 도메인에 추가.
- 파일: `assets/auth.js`(로그인·저장) · `assets/dashboard.js`(대시보드) · `assets/tracks.js`(플랫폼 단계·기준 수치).

## 자료 구조
| 파일 | 역할 |
|---|---|
| `data/collected/*.json` | 제미나이 · Meta AI 수집 원본 (회차별) |
| `data/news.json` | 최신 뉴스 (자동 수집) |
| `data/link_status.json` | 링크 점검 결과 |
| `data/money.js` · `money.json` | 사이트가 읽는 최종 데이터 (자동 생성 — 직접 수정 X) |
| `tools/build_data.py` | 수집 파일 병합 · 플랫폼/방식 태그 · 로드맵 연결 → money.js |
| `tools/update_trends.py` | Google 뉴스 RSS + YouTube 공식 블로그 → news.json |
| `tools/check_links.py` | 링크가 열리는지 점검 → link_status.json |
| `docs/COLLECT_TASK.md` | 제미나이 · Meta AI에 붙여 넣을 수집 프롬프트 |

모든 Python 스크립트는 **표준 라이브러리만** 씁니다 (설치할 것 없음, Python 3.9+).

## 업데이트 하기
```
python tools/update_trends.py     # 최신 뉴스 (매주)
python tools/check_links.py       # 새 수집 파일 넣은 뒤 링크 점검 + 빌드
python tools/build_data.py        # 데이터만 다시 만들기
```
- **자동**: GitHub에 올리면 `.github/workflows/update-trends.yml` 이 매주 월요일 09시(KST) 뉴스를 갱신하고 커밋합니다. GitHub Pages로 배포하면 사이트가 자동으로 최신 상태가 돼요.
- **수동 수집(매월)**: `docs/COLLECT_TASK.md` 의 프롬프트를 제미나이·Meta AI에 붙여 넣고 결과를 `data/collected/` 에 저장.

## 주의
항목 대부분은 AI(제미나이 · Meta AI)가 모은 내용이라 틀릴 수 있어요. **✓ 공식 확인** 배지가 붙은 항목만 공식 페이지와 대조를 마친 것입니다. 수수료·조건은 신청 전에 반드시 공식 링크에서 확인하세요.
