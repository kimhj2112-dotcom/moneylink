# -*- coding: utf-8 -*-
"""수집 항목의 링크가 실제로 열리는지 확인 -> data/link_status.json

사용법:  python tools/check_links.py      (확인 후 build_data.py 자동 실행)
- 제미나이·Meta AI가 준 링크는 가끔 없는 주소일 수 있어서, 열어 보고 결과를 기록한다.
- 사이트에서는 열리지 않는 링크에 '확인 필요' 표시가 붙는다.
"""
import glob, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "link_status.json")
KST = timezone(timedelta(hours=9))
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"


def urls():
    s = set()
    for p in glob.glob(os.path.join(ROOT, "data", "collected", "*.json")):
        with open(p, encoding="utf-8") as f:
            for it in json.load(f).get("items", []):
                for l in it.get("links", []):
                    if l.get("url", "").startswith("http"):
                        s.add(l["url"])
    return sorted(s)


def check(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ko-KR,ko"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return url, {"ok": r.status < 400, "status": r.status, "final": r.geturl()}
    except urllib.error.HTTPError as e:
        # 404·410 만 '깨짐'. 그 밖(400·403·429·3xx 반복 등)은 봇 차단인 경우가 많아 '알 수 없음'
        return url, {"ok": False if e.code in (404, 410) else None, "status": e.code}
    except Exception as e:
        return url, {"ok": None, "status": str(e)[:80]}


def main():
    now = datetime.now(KST).strftime("%Y-%m-%d")
    with ThreadPoolExecutor(8) as ex:
        res = dict(ex.map(check, urls()))
    for v in res.values():
        v["checked"] = now
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"checked": now, "links": res}, f, ensure_ascii=False, indent=1)
    bad = [u for u, v in res.items() if v["ok"] is False]
    unk = [u for u, v in res.items() if v["ok"] is None]
    print(f"링크 {len(res)}개 · 정상 {len(res) - len(bad) - len(unk)} · 깨짐 {len(bad)} · 확인불가 {len(unk)}")
    for u in bad:
        print("  ✗ " + u)
    for u in unk:
        print("  ? " + u, res[u]["status"])
    if "--no-build" not in sys.argv:
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_data.py")], check=False)


if __name__ == "__main__":
    main()
