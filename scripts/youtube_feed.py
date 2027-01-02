# 유튜브 채널의 최신 영상 목록(영상·쇼츠·실시간 방송)을 content/youtube.json에 저장
import json, urllib.request, xml.etree.ElementTree as ET, os
CH = "UCZk6qvQXKI8SWhzezPYdBaw"
URL = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CH
ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015", "media": "http://search.yahoo.com/mrss/"}
req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
items = []
for e in root.findall("a:entry", ns):
    vid = e.findtext("yt:videoId", default="", namespaces=ns)
    link = (e.find("a:link", ns).get("href") if e.find("a:link", ns) is not None else "")
    items.append({
        "id": vid,
        "title": e.findtext("a:title", default="", namespaces=ns),
        "date": e.findtext("a:published", default="", namespaces=ns)[:10],
        "short": "/shorts/" in link,
    })
path = "content/youtube.json"
new = json.dumps({"items": items}, ensure_ascii=False, indent=2) + "\n"
old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
if items and new != old:
    open(path, "w", encoding="utf-8").write(new)
    print("updated", len(items))
else:
    print("no change")
