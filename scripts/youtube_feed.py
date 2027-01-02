# 유튜브 채널의 최신 영상 목록(영상·쇼츠·실시간 방송)을 content/youtube.json에 저장
import json, urllib.request, xml.etree.ElementTree as ET, os, time, sys
CH = "UCZk6qvQXKI8SWhzezPYdBaw"
URLS = ["https://www.youtube.com/feeds/videos.xml?channel_id=" + CH,
        "https://www.youtube.com/feeds/videos.xml?playlist_id=UU" + CH[2:]]
ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
       "Accept-Language": "ko-KR,ko;q=0.9"}

def fetch():
    last = None
    for attempt in range(4):
        for u in URLS:
            try:
                req = urllib.request.Request(u, headers=HDR)
                data = urllib.request.urlopen(req, timeout=30).read()
                return ET.fromstring(data)
            except Exception as e:
                last = e
                print("실패:", u, e)
        time.sleep(10 * (attempt + 1))
    raise last

try:
    root = fetch()
except Exception as e:
    print("유튜브 목록을 가져오지 못했습니다. 다음 시간에 다시 시도합니다:", e)
    sys.exit(0)

items = []
for e in root.findall("a:entry", ns):
    link = e.find("a:link", ns)
    href = link.get("href") if link is not None else ""
    items.append({
        "id": e.findtext("yt:videoId", default="", namespaces=ns),
        "title": e.findtext("a:title", default="", namespaces=ns),
        "date": e.findtext("a:published", default="", namespaces=ns)[:10],
        "short": "/shorts/" in href,
    })
path = "content/youtube.json"
new = json.dumps({"items": items}, ensure_ascii=False, indent=2) + "\n"
old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
if items and new != old:
    os.makedirs("content", exist_ok=True)
    open(path, "w", encoding="utf-8").write(new)
    print("갱신:", len(items), "개")
else:
    print("변경 없음")
