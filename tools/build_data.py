# -*- coding: utf-8 -*-
"""data/collected/*.json (+ data/news.json, data/link_status.json) -> data/money.js, data/money.json

사용법:  python tools/build_data.py
- 제미나이 · Meta AI 등이 모아 온 수집 파일(data/collected/*.json)을 읽고
- 같은 항목(제목 기준)은 최신 회차로 합치고
- 플랫폼(유튜브·쿠팡·네이버…)과 수익화 방식(쇼츠·영상·글쓰기·홍보…) 태그를 붙이고
- 로드맵(단계별 수익화 순서)을 항목에 연결해
- 사이트가 바로 읽는 data/money.js 를 만든다.
"""
import glob, hashlib, json, os, re, sys
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
KST = timezone(timedelta(hours=9))

# ── 플랫폼 ────────────────────────────────────────────────────
PLATFORMS = [
    ("youtube", "유튜브", "📺"),
    ("coupang", "쿠팡 파트너스", "🛒"),
    ("adsense", "구글 애드센스", "💰"),
    ("naver", "네이버", "🟢"),
    ("kakao", "카카오", "💬"),
    ("threads", "스레드", "🧵"),
    ("instagram", "인스타그램", "📸"),
    ("facebook", "페이스북", "📘"),
    ("etc", "전자책·강의·제휴", "🧰"),
]
PLATFORM_IDS = {p[0] for p in PLATFORMS}
# 본문에서 플랫폼을 추가로 알아보는 단어
PLATFORM_WORDS = {
    "youtube": ["유튜브", "youtube", "쇼츠", "shorts", "ypp"],
    "coupang": ["쿠팡"],
    "adsense": ["애드센스", "adsense"],
    "naver": ["네이버", "스마트스토어", "naver"],
    "kakao": ["카카오", "브런치", "티스토리"],
    "threads": ["스레드", "threads"],
    "instagram": ["인스타그램", "instagram", "릴스"],
    "facebook": ["페이스북", "facebook"],
    "etc": ["크몽", "클래스101", "전자책", "링크프라이스", "텐핑", "cpa"],
}

# ── 수익화 방식 (무엇을 해서 버는가) ─────────────────────────────
METHODS = [
    ("shorts", "쇼츠·릴스 제작", "⚡", ["쇼츠", "shorts", "릴스", "reels", "숏폼", "클립"]),
    ("video", "영상 올리기", "🎬", ["영상", "동영상", "롱폼", "라이브", "슈퍼챗", "멤버십", "인스트림", "프리미엄"]),
    ("writing", "글쓰기·블로그", "✍️", ["블로그", "글", "티스토리", "워드프레스", "브런치", "포스팅", "텍스트", "뉴스레터"]),
    ("promo", "홍보·제휴 링크", "🔗", ["제휴", "파트너스", "어필리에이트", "affiliate", "링크", "cpa", "cps", "공구", "공동구매", "협찬", "브랜드", "쇼핑"]),
    ("sell", "판매·강의", "🎁", ["전자책", "강의", "판매", "구독", "유료", "클래스", "디지털 상품", "스토어"]),
    ("ads", "광고 수익", "📈", ["광고", "애드센스", "애드포스트", "수익 배분", "수익배분", "보너스"]),
]
TYPES = ["공식", "방법", "트렌드", "주의"]


def slug(cat, title):
    h = hashlib.md5(title.encode("utf-8")).hexdigest()[:6]
    return f"{cat}-{h}"


def text_of(it):
    return " ".join([it.get("title", ""), it.get("summary", ""), it.get("requirements", ""), " ".join(it.get("steps", []))]).lower()


def infer_platforms(it):
    cat = it.get("category", "")
    first = [c.strip() for c in re.split(r"[|,/]", cat) if c.strip() in PLATFORM_IDS]
    t = text_of(it)
    more = [p for p, words in PLATFORM_WORDS.items() if any(w in t for w in words)]
    out = []
    for p in first + more:
        if p not in out:
            out.append(p)
    return out or ["etc"]


def infer_methods(it):
    t = text_of(it)
    scored = []
    for mid, _n, _i, words in METHODS:
        n = sum(t.count(w) for w in words)
        if n:
            scored.append((n, mid))
    scored.sort(reverse=True)
    return [m for _n, m in scored[:3]]


def load_collected():
    items, batches = {}, []
    files = sorted(glob.glob(os.path.join(DATA, "collected", "*.json")))
    for path in files:
        name = os.path.splitext(os.path.basename(path))[0]
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        by = d.get("collected_by", "")
        at = d.get("collected_at", name[:10])
        count = 0
        for it in d.get("items", []):
            title = (it.get("title") or "").strip()
            if not title:
                continue
            cat = (it.get("category") or "etc").split("|")[0].strip()
            typ = it.get("type") if it.get("type") in TYPES else "방법"
            rec = {
                "title": title,
                "category": cat,
                "type": typ,
                "summary": (it.get("summary") or "").strip(),
                "steps": [s for s in it.get("steps", []) if s],
                "requirements": (it.get("requirements") or "").strip(),
                "links": [l for l in it.get("links", []) if l.get("url", "").startswith("http")],
                "updated": it.get("updated") or at[:7],
                "batch": name,
                "batch_date": at,
                "by": by,
                "verified": it.get("verified") or "",
            }
            rec["platforms"] = infer_platforms(rec | {"category": it.get("category", cat)})
            if cat == "trend":
                rec["type"] = "트렌드"
                rec["category"] = rec["platforms"][0] if rec["platforms"][0] != "etc" or len(rec["platforms"]) == 1 else rec["platforms"][1]
            if rec["category"] not in PLATFORM_IDS:
                rec["category"] = rec["platforms"][0]
            if rec["category"] not in rec["platforms"]:
                rec["platforms"].insert(0, rec["category"])
            rec["methods"] = infer_methods(rec)
            rec["id"] = slug(rec["category"], title)
            items[rec["id"]] = rec  # 같은 제목이면 나중 회차가 덮어씀
            count += 1
        batches.append({"id": name, "date": at, "by": by, "count": count})
    return list(items.values()), batches


def apply_link_status(items):
    path = os.path.join(DATA, "link_status.json")
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as f:
        status = json.load(f).get("links", {})
    for it in items:
        for l in it["links"]:
            s = status.get(l["url"])
            if s:
                l["ok"] = s.get("ok")
                l["checked"] = s.get("checked")


def load_news():
    path = os.path.join(DATA, "news.json")
    if not os.path.exists(path):
        return {"updated": None, "items": []}
    with open(path, encoding="utf-8") as f:
        return json.load(f)


# ── 로드맵: 제목 일부로 항목을 찾아 순서대로 연결 ─────────────────
ROADMAPS = [
    {"id": "yt-shorts", "prefer": ["youtube"], "icon": "⚡", "title": "유튜브 쇼츠로 첫 수익", "desc": "얼굴 없이도 가능. 쇼츠 조회수로 YPP 가입 후 쇼핑 제휴까지",
     "steps": [("초보자 로드맵 1단계", "채널 만들고 주제 1개로 쇼츠 30개 쌓기"),
               ("팬 펀딩 단계", "구독자 500 + 쇼츠 조회수 조건 채우기"),
               ("쇼츠 광고 수익 배분", "쇼츠 피드 광고 수익 배분 받기"),
               ("쇼핑", "쇼츠에 상품 태그 달아 제휴 수익"),
               ("재사용", "재사용·반복 콘텐츠로 수익 정지 안 당하기")]},
    {"id": "blog-adsense", "prefer": ["adsense","coupang","kakao"], "icon": "✍️", "title": "블로그 + 애드센스 + 쿠팡", "desc": "글쓰기로 시작하는 가장 기본 조합",
     "steps": [("티스토리·워드프레스", "블로그 개설 후 애드센스 코드 연결"),
               ("승인 조건", "독창적인 글 20~30개로 승인 신청"),
               ("거절 사유", "거절되면 원인 고치고 재신청"),
               ("쿠팡 파트너스 가입", "쿠팡 파트너스 가입, 리뷰 글에 링크"),
               ("대가성 문구", "대가성 문구 꼭 넣기"),
               ("AI 생성 블로그", "AI 글은 직접 경험·검수로 품질 유지")]},
    {"id": "threads-affiliate", "prefer": ["threads","coupang"], "icon": "🧵", "title": "스레드로 제휴 수익", "desc": "짧은 글 + 쿠팡 링크/블로그 유입으로 수익",
     "steps": [("스레드 직접 수익화", "스레드는 아직 직접 수익이 거의 없다는 점 이해"),
               ("잘 되는 글", "반응 오는 글 형식 따라 쓰기"),
               ("쿠팡파트너스", "프로필·댓글에 쿠팡 파트너스·블로그 링크"),
               ("어필리에이트 퍼널", "스레드 → 블로그 → 제휴 링크로 퍼널 만들기"),
               ("대가성 문구 표기", "광고 표기 지키기")]},
    {"id": "naver-creator", "prefer": ["naver"], "icon": "🟢", "title": "네이버 블로그 · 클립 크리에이터", "desc": "네이버 생태계 안에서 광고 + 협찬 + 숏폼",
     "steps": [("애드포스트", "블로그 애드포스트 현황 확인 후 신청"),
               ("인플루언서", "주제 하나로 네이버 인플루언서 지원"),
               ("브랜드커넥트", "브랜드커넥트로 협찬·제휴 받기"),
               ("클립(Clip)", "네이버 클립 광고 인센티브 도전"),
               ("프리미엄콘텐츠", "유료 구독 콘텐츠로 확장")]},
    {"id": "insta-reels", "prefer": ["instagram","facebook"], "icon": "📸", "title": "인스타 릴스 · 협찬", "desc": "릴스로 팔로워를 모아 브랜드 협찬과 제휴로",
     "steps": [("초보자 단계별 로드맵", "프로페셔널 계정 전환과 주제 정하기"),
               ("브랜드 콘텐츠", "파트너십 광고 라벨로 협찬 받기"),
               ("크리에이터 마켓플레이스", "크리에이터 마켓플레이스 등록"),
               ("Affiliate", "제휴 링크로 수수료 받기"),
               ("원본 콘텐츠", "재업로드 대신 원본 위주로")]},
    {"id": "knowledge", "prefer": ["etc","naver","kakao"], "icon": "🎁", "title": "내 노하우 팔기", "desc": "전자책 → 강의 → 구독으로 쌓아 가는 지식 판매",
     "steps": [("크몽", "노하우를 전자책(PDF)으로 만들어 크몽에 올리기"),
               ("클래스101", "반응 좋은 주제로 온라인 강의"),
               ("프리미엄콘텐츠(유료", "네이버 프리미엄콘텐츠로 정기 구독"),
               ("응원하기", "브런치스토리에서 글로 팬 모으기"),
               ("뉴스레터", "플랫폼 의존 줄이는 구독자 목록 만들기")]},
]


def resolve_roadmaps(items):
    out = []
    for r in ROADMAPS:
        steps = []
        for find, say in r["steps"]:
            f = find.lower()
            pref = [it for p in r.get("prefer", []) for it in items if it["category"] == p]
            hit = None
            for pool in (pref, items):
                hit = next((it for it in pool if f in it["title"].lower()), None) or                       next((it for it in pool if f in text_of(it)), None)
                if hit:
                    break
            if not hit:
                print(f"  ! 로드맵 '{r['title']}' 단계 '{find}' 항목 못 찾음", file=sys.stderr)
            steps.append({"item": hit["id"] if hit else None, "say": say})
        out.append({k: r[k] for k in ("id", "icon", "title", "desc")} | {"steps": steps})
    return out


def main():
    items, batches = load_collected()
    apply_link_status(items)
    order = {t: i for i, t in enumerate(TYPES)}
    items.sort(key=lambda x: ([p[0] for p in PLATFORMS].index(x["category"]), order[x["type"]], x["title"]))
    data = {
        "built_at": datetime.now(KST).strftime("%Y-%m-%d %H:%M"),
        "platforms": [{"id": i, "name": n, "icon": c} for i, n, c in PLATFORMS],
        "methods": [{"id": i, "name": n, "icon": c} for i, n, c, _w in METHODS],
        "types": TYPES,
        "items": items,
        "batches": sorted(batches, key=lambda b: b["id"], reverse=True),
        "roadmaps": resolve_roadmaps(items),
        "news": load_news(),
    }
    with open(os.path.join(DATA, "money.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    with open(os.path.join(DATA, "money.js"), "w", encoding="utf-8") as f:
        f.write("// 자동 생성 파일 — 직접 고치지 말고 python tools/build_data.py 를 실행하세요\n")
        f.write("window.MONEY_DATA = ")
        json.dump(data, f, ensure_ascii=False)
        f.write(";\n")
    cnt = {}
    for it in items:
        cnt[it["category"]] = cnt.get(it["category"], 0) + 1
    print(f"항목 {len(items)}개 · 회차 {len(batches)}개 · 뉴스 {len(data['news'].get('items', []))}개")
    print("  " + " · ".join(f"{k} {v}" for k, v in cnt.items()))


if __name__ == "__main__":
    main()
