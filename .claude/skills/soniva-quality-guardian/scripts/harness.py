"""SONİVA testleri için ortak düzenek: depo https://s.test/ altında sunulur, Deezer taklit edilir.
Gerçek ağa hiçbir istek gitmez."""
import io, json, math, random, struct, sys, wave
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[4]
SITE = "https://s.test/"
SR = 22050

def synth(bpm=120, freqs=(220.0, 277.18, 329.63), amp=0.5, click=0.5, secs=12, seed=1):
    """Bilinen tempo ve akora sahip sentetik WAV üretir."""
    rnd = random.Random(seed); period = SR * 60 / bpm; out = bytearray()
    for i in range(int(SR * secs)):
        tone = sum(math.sin(2 * math.pi * f * i / SR) for f in freqs) / max(len(freqs), 1)
        k = i % period
        hit = click * (rnd.random() * 2 - 1) * math.exp(-k / 300) if k < 1500 else 0
        out += struct.pack("<h", int(max(-1, min(1, amp * (0.6 * tone + hit))) * 32000))
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(out))
    return b.getvalue()

def track(i):
    return {"id": i, "title": f"Şarkı {i}", "preview": f"https://p.test/{i}", "duration": 120 + i * 7,
            "artist": {"id": 100 + i, "name": f"Sanatçı {i}"},
            "album": {"id": 200 + i, "title": f"Albüm {i}", "cover_small": "", "cover_medium": ""}}

def deezer(path):
    ids = range(1, 7)
    if path.startswith("/track/"): return track(int(path.split("/")[2]))
    if path.startswith("/album/"): return {"genre_id": 1}
    if path.startswith("/search/artist"): return {"data": []}
    if path.startswith("/search/playlist"): return {"data": [{"id": 1}]}
    if "artists" in path or path.endswith("/related"): return {"data": [{"id": 101, "name": "Sanatçı 1"}]}
    return {"data": [track(i) for i in ids]}

@contextmanager
def app(viewport=(390, 844), tutorial=False, previews=None, sw="block", device=None, account=None, ilk=False):
    """(page, errors, calls) verir. errors: sayfa hataları, calls: istenen Deezer yolları."""
    previews = previews or {i: synth(bpm=120 if i < 4 else 90, seed=i,
                            freqs=(220, 277.18, 329.63) if i < 4 else (1500, 2100)) for i in range(1, 7)}
    errors, calls = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        opts = {k: v for k, v in (device or {}).items() if k != "default_browser_type"} or {"viewport": {"width": viewport[0], "height": viewport[1]}}
        ctx = browser.new_context(service_workers=sw, **opts)
        def site(route):
            rel = urlparse(route.request.url).path.lstrip("/") or "index.html"
            f = (ROOT / rel).resolve()
            if ROOT in f.parents and f.is_file():
                types = {".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
                         ".json": "application/json", ".png": "image/png"}
                route.fulfill(body=f.read_bytes(), content_type=types.get(f.suffix, "text/plain"))
            else: route.fulfill(status=404, body="")
        def config(route):
            # varsayılan: hesap kapalı. account="out"/"in" ise sahte Firebase ile açık
            js = "window.SONIVA_FIREBASE=null;"
            if account:
                user = "null" if account == "out" else "{uid:'u1'}"
                js = ("window.SONIVA_FIREBASE={};(()=>{let f,u=" + user + ";window.sahteCikis=()=>f(u=null);"
                      "const doc=()=>({get:async()=>({exists:true,data:()=>({kullanici:'deneme',fav:[],listeler:[],son:[]})})});"
                      "const batch=()=>({set(r,v){(window.yazilanlar||=[]).push(v)},delete(){},commit:async()=>{}});"
                      "window.firebase={initializeApp(){},auth:()=>({onAuthStateChanged(g){f=g;setTimeout(()=>g(u),0)},async signOut(){f(u=null)}}),firestore:()=>({doc,batch})}})();")
            route.fulfill(content_type="application/javascript", body=js)
        def api(route):
            u = urlparse(route.request.url); cb = parse_qs(u.query).get("callback", [None])[0]
            if not cb: return route.abort()
            calls.append(u.path)
            route.fulfill(content_type="application/javascript", body=f"{cb}({json.dumps(deezer(u.path))})")
        def preview(route):
            i = int(route.request.url.rsplit("/", 1)[1])
            route.fulfill(body=previews[i], content_type="audio/wav", headers={"access-control-allow-origin": "*"})
        ctx.route("**/*", lambda r: r.abort())
        ctx.route(SITE + "**", site)
        ctx.route(SITE + "firebase-config.js*", config)
        ctx.route("https://api.deezer.com/**", api)
        ctx.route("https://p.test/**", preview)
        if not ilk: ctx.add_init_script("try{localStorage.setItem('dil_secildi','1')}catch{}")
        if not tutorial: ctx.add_init_script("try{localStorage.setItem('tanitildi','1')}catch{}")
        page = ctx.new_page(); page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(SITE + "index.html")
        try: yield page, errors, calls
        finally: browser.close()

class Report:
    def __init__(self, name): self.name, self.fail, self.n = name, 0, 0
    def check(self, label, ok, detail=""):
        self.n += 1; self.fail += not ok
        print(("GEÇTİ " if ok else "KALDI ") + label + (f"  [{detail}]" if detail else ""))
    def done(self):
        print(f"== {self.name}: {self.n - self.fail}/{self.n} geçti"); sys.exit(1 if self.fail else 0)
