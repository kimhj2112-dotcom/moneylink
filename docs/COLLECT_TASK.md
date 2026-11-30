# 수집 지시서 — 제미나이 · Meta AI 용

> 아래 **프롬프트 블록 하나**를 골라 제미나이(gemini.google.com) 또는 Meta AI(meta.ai)에 붙여 넣으세요.
> 결과 JSON을 `data/collected/YYYY-MM-DD-회차-도구-주제.json` 으로 저장한 뒤
> `python tools/check_links.py` 를 실행하면 링크 점검 + 사이트 데이터가 다시 만들어집니다.
> (Claude Code에게 "docs/COLLECT_TASK.md 대로 ego 브라우저로 수집해 줘" 라고 하면 이 과정을 대신 해요.)

## 저장 형식

```json
{
  "collected_by": "Gemini 또는 Meta AI",
  "collected_at": "2026-12-07",
  "items": [
    {
      "title": "항목 제목 (같은 제목이면 새 회차가 덮어씀)",
      "category": "youtube | coupang | adsense | naver | kakao | threads | instagram | facebook | etc | trend",
      "type": "공식 | 방법 | 트렌드 | 주의",
      "summary": "2~3문장 한국어 요약",
      "steps": ["따라 할 단계", "..."],
      "requirements": "조건·필요한 것",
      "links": [{ "label": "링크 이름", "url": "https://공식 주소" }],
      "updated": "2026-12"
    }
  ]
}
```

- 공식 페이지에서 직접 대조한 항목에는 `"verified": "2026-12-07 OO 고객센터에서 확인"` 을 넣으면 사이트에 **✓ 공식 확인** 배지가 붙어요.
- `trend` 로 넣은 항목은 본문을 보고 플랫폼이 자동으로 정해지고, 종류는 `트렌드` 가 됩니다.

---

## 프롬프트 A — 제미나이 · 유튜브 (매월)

```
웹 검색(Google 검색)을 사용해 줘 — 사용자가 명시적으로 요청하는 거야.
지난 한 달 동안 바뀐 "유튜브 수익화" 정보를 한국 사용자 기준으로 정리해 줘.
링크는 지어내지 말고 support.google.com/youtube, blog.youtube 등 검색으로 확인된 공식 주소만.
- YPP 조건 변경, 쇼츠 수익 배분, 유튜브 쇼핑 제휴(국내 쇼핑몰 연동 포함), 멤버십·Super 기능
- AI·반복 콘텐츠 정책, 저작권·노란딱지 관련 새 공지
- 새로 생긴 수익화 기능
아래 JSON 형식으로만, 코드블록 하나로:
{"items":[{"title":"","category":"youtube","type":"공식|방법|트렌드|주의","summary":"2~3문장 한국어","steps":["..."],"requirements":"","links":[{"label":"","url":""}],"updated":"YYYY-MM"}]}
항목 8~15개.
```

## 프롬프트 B — Meta AI · 스레드 / 인스타 / 페이스북 (매월)

```
지난 한 달 기준, 한국 크리에이터가 스레드·인스타그램·페이스북에서 돈 버는 방법 중 새로 생기거나 바뀐 것을 정리해 줘.
링크는 실제 Meta 공식 페이지(facebook.com/business, creators.instagram.com, help.instagram.com, about.fb.com)만, 지어내지 마.
- 수익화 프로그램 조건·지원 국가 변경, 스레드 광고·수익화 기능
- 스레드/인스타에서 쿠팡파트너스·공구·협찬으로 잘 되는 글/릴스 형식
- 원본 콘텐츠 정책, 계정 제재 사례
아래 JSON 형식으로만, 코드블록 하나로:
{"items":[{"title":"","category":"threads|facebook|instagram","type":"공식|방법|트렌드|주의","summary":"2~3문장","steps":["..."],"requirements":"","links":[{"label":"","url":""}],"updated":"YYYY-MM"}]}
항목 8~15개.
```

## 프롬프트 C — 제미나이 · 쿠팡 / 애드센스 / 네이버 / 카카오 / 트렌드 (매월)

```
웹 검색(Google 검색)을 사용해 줘 — 사용자가 명시적으로 요청하는 거야. 링크는 검색으로 확인된 공식 페이지만.
지난 한 달 동안 한국에서 바뀐 수익화 정보를 정리해 줘.
A. 쿠팡 파트너스 (수수료·정산·금지 행위 변경)  B. 구글 애드센스 (정책·승인·지급)
C. 네이버 (애드포스트, 인플루언서, 브랜드커넥트, 클립, 프리미엄콘텐츠)  D. 카카오 (브런치스토리, 티스토리, 카카오 비즈니스)
E. 전자책·강의·CPA 제휴  F. 지금 뜨는 수익화 트렌드 3~5개
아래 JSON 형식으로만, 코드블록 하나로:
{"items":[{"title":"","category":"coupang|adsense|naver|kakao|etc|trend","type":"공식|방법|트렌드|주의","summary":"2~3문장 한국어","steps":["..."],"requirements":"","links":[{"label":"","url":""}],"updated":"YYYY-MM"}]}
항목 12~20개.
```

## 끝나면

1. `python tools/check_links.py` — ✗ 로 나온 링크는 공식 사이트에서 맞는 주소를 찾아 JSON을 고치기
2. 조건·수수료처럼 숫자가 있는 항목은 공식 페이지와 대조하고 `verified` 추가
3. `index.html` 새로고침해서 확인
