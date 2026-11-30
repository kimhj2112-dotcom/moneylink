# -*- coding: utf-8 -*-
"""최신 수익화 뉴스·공식 공지 자동 수집 -> data/news.json

사용법:  python tools/update_trends.py          (수집 후 build_data.py 자동 실행)
         python tools/update_trends.py --no-build
- 외부 라이브러리 없이(표준 라이브러리만) RSS를 읽는다.
- Google 뉴스 RSS 검색(키워드별) + 플랫폼 공식 블로그 RSS
- 최근 DAYS일 안의 글만, 제목 기준 중복 제거, 플랫폼 태그 자동 부착
- 매주 자동으로 돌리려면 .github/workflows/update-trends.yml 또는 작업 스케줄러 사용
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "news.json")
KST = timezone(timedelta(hours=9))
DAYS = 45
PER_QUERY = 8
UA = "Mozilla/5.0 (compatible; moneylink-trends/1.0)"

# (플랫폼, 검색어)
QUERIES = [
    ("youtube", "유튜브 수익화 정책"),
    ("youtube", "유튜브 쇼츠 수익"),
    ("youtube", "유튜브 쇼핑 제휴"),
    ("coupang", "쿠팡 파트너스"),
    ("adsense", "구글 애드센스 정책"),
    ("naver", "네이버 클립 크리에이터 수익"),
    ("naver", "네이버 블로그 수익화"),
    ("kakao", "카카오 크리에이터 수익"),
    ("threads", "스레드 수익화"),
    ("instagram", "인스타그램 크리에이터 수익화"),
    ("facebook", "페이스북 콘텐츠 수익화"),
    ("etc", "부업 수익화 트렌드 AI"),
]
# 공식 블로그 RSS (실패해도 무시)
FEEDS = [
    ("youtube", "YouTube 공식 블로그", "https://blog.youtube/rss/"),
]


def gnews_url(q):
    return "https://news.google.com/rss/search?" + urllib.parse.urlencode(
        {"q": f"{q} when:{DAYS}d", "hl": "ko", "gl": "KR", "ceid": "KR:ko"})


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()


def parse_date(s):
    if not s:
        return None
    try:
        return parsedate_to_datetime(s).astimezone(KST)
    except Exception:
        pass
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone(KST)
    except Exception:
        return None


def parse_rss(xml, platform, default_source, limit):
    root = ET.fromstring(xml)
    out = []
    for it in root.iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        src_el = it.find("source")
        source = (src_el.text if src_el is not None else default_source) or default_source
        # Google 뉴스 제목 끝의 " - 언론사" 제거
        if source and title.endswith(" - " + source):
            title = title[: -len(" - " + source)]
        dt = parse_date(it.findtext("pubDate"))
        if not title or not link:
            continue
        out.append({"title": title, "link": link, "source": source, "platform": platform,
                    "date": dt.strftime("%Y-%m-%d") if dt else None, "_dt": dt})
        if len(out) >= limit:
            break
    return out


def norm(t):
    return re.sub(r"[\W_]+", "", t.lower())[:40]


def main():
    cutoff = datetime.now(KST) - timedelta(days=DAYS)
    got, errors = [], []
    for platform, q in QUERIES:
        try:
            got += parse_rss(fetch(gnews_url(q)), platform, "Google 뉴스", PER_QUERY)
        except Exception as e:
            errors.append(f"{q}: {e}")
    for platform, name, url in FEEDS:
        try:
            got += [x | {"official": True} for x in parse_rss(fetch(url), platform, name, 6)]
        except Exception as e:
            errors.append(f"{name}: {e}")

    seen, items = set(), []
    for x in sorted(got, key=lambda x: x["_dt"] or cutoff, reverse=True):
        k = norm(x["title"])
        if k in seen or (x["_dt"] and x["_dt"] < cutoff):
            continue
        seen.add(k)
        x.pop("_dt")
        items.append(x)

    if not items and os.path.exists(OUT):
        print("새 뉴스를 못 가져와서 기존 news.json 을 유지합니다.", *errors, sep="\n  ")
        return 1
    data = {"updated": datetime.now(KST).strftime("%Y-%m-%d %H:%M"), "days": DAYS, "items": items}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"뉴스 {len(items)}개 저장 -> data/news.json")
    for e in errors:
        print("  ! " + e)
    if "--no-build" not in sys.argv:
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_data.py")], check=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())
