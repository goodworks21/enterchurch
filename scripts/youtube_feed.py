# 유튜브 채널의 최신 영상 목록(영상·쇼츠·실시간 방송)을 content/youtube.json에 저장
# 유튜브 공식 API(YT_API_KEY)를 먼저 쓰고, 키가 없으면 RSS를 시도합니다.
import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET, os, re, time, sys
CH = "UCZk6qvQXKI8SWhzezPYdBaw"
UPLOADS = "UU" + CH[2:]
KEY = os.environ.get("YT_API_KEY", "").strip()
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126 Safari/537.36"}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=30).read()

def api(path, **q):
    q["key"] = KEY
    return json.loads(get("https://www.googleapis.com/youtube/v3/" + path + "?" + urllib.parse.urlencode(q)))

def secs(d):  # PT1M30S -> 90
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not m: return 0
    dd, h, mi, s = (int(x or 0) for x in m.groups())
    return dd * 86400 + h * 3600 + mi * 60 + s

def from_api():
    pl = api("playlistItems", part="contentDetails", playlistId=UPLOADS, maxResults=25)
    ids = [it["contentDetails"]["videoId"] for it in pl.get("items", [])]
    if not ids: return []
    vs = api("videos", part="snippet,contentDetails,status", id=",".join(ids), maxResults=25)
    byid = {v["id"]: v for v in vs.get("items", [])}
    out = []
    for vid in ids:
        v = byid.get(vid)
        if not v: continue
        st, sn = v.get("status", {}), v.get("snippet", {})
        if st.get("privacyStatus") != "public" or not st.get("embeddable", True): continue
        if sn.get("liveBroadcastContent") == "upcoming": continue
        dur = secs(v.get("contentDetails", {}).get("duration"))
        out.append({"id": vid, "title": sn.get("title", ""), "date": sn.get("publishedAt", "")[:10],
                    "short": 0 < dur <= 180 and sn.get("liveBroadcastContent") == "none" and not v.get("liveStreamingDetails")})
    return out[:15]

def from_rss():
    ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
    root = ET.fromstring(get("https://www.youtube.com/feeds/videos.xml?channel_id=" + CH))
    out = []
    for e in root.findall("a:entry", ns):
        link = e.find("a:link", ns)
        out.append({"id": e.findtext("yt:videoId", default="", namespaces=ns),
                    "title": e.findtext("a:title", default="", namespaces=ns),
                    "date": e.findtext("a:published", default="", namespaces=ns)[:10],
                    "short": "/shorts/" in (link.get("href") if link is not None else "")})
    return out

items = []
for attempt in range(3):
    try:
        items = from_api() if KEY else from_rss()
        break
    except Exception as e:
        print("실패:", "API" if KEY else "RSS", e)
        time.sleep(10 * (attempt + 1))
if not items:
    print("유튜브 목록을 가져오지 못했습니다." + ("" if KEY else " (YT_API_KEY가 설정되지 않음)"))
    sys.exit(0)

path = "content/youtube.json"
new = json.dumps({"items": items}, ensure_ascii=False, indent=2) + "\n"
old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
if new != old:
    os.makedirs("content", exist_ok=True)
    open(path, "w", encoding="utf-8").write(new)
    print("갱신:", len(items), "개")
else:
    print("변경 없음")
