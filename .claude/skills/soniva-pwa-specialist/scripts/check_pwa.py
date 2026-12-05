import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""PWA: manifest, ikon boyutları, service worker kaydı, çevrimdışı açılış, ses önbelleğe alınmıyor."""
import struct
r = Report("pwa")
m = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
r.check("manifest temel alanları", all(m.get(k) for k in ("name", "start_url", "display", "icons")))
for ic in m["icons"]:
    d = (ROOT / ic["src"]).read_bytes()[:24]; w, h = struct.unpack(">II", d[16:24])
    r.check(f'ikon {ic["src"]} boyutu', f"{w}x{h}" == ic["sizes"], f"{w}x{h}")
r.check("maskable ikon (Android)", any(i.get("purpose") == "maskable" for i in m["icons"]))
head = (ROOT / "index.html").read_text(encoding="utf-8")[:1500]
r.check("iPhone ayarları (viewport-fit, apple meta, 180px ikon)", all(x in head for x in ("viewport-fit=cover", "apple-mobile-web-app-capable", 'href="icon-180.png"')))
# Chromium ile cihaz öykünmesi; gerçek Safari değildir.
with sync_playwright() as pw: cihazlar = {c: pw.devices[c] for c in ("iPhone SE", "iPhone 14 Pro Max", "Pixel 7", "Galaxy S9+")}
for cihaz, d in cihazlar.items():
    with app(viewport=(d["viewport"]["width"], d["viewport"]["height"]), device=d) as (p, err, calls):
        p.click("#s-pl"); p.evaluate("plGoster('Deneme',[1,2,3,4].map(i=>({id:i,title:'Ş'+i,preview:'',artist:{id:i,name:'A'+i},album:{id:i}})))"); p.wait_for_timeout(200)
        tasma = p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        kucuk = p.evaluate("[...document.querySelectorAll('.plust button,#sekmeler button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<44).length")
        yazi = p.evaluate("sekmeSec('ayar'),parseFloat(getComputedStyle(document.querySelector('#ayardil')).fontSize)")
        r.check(f"{cihaz}: taşma yok, düğmeler en az 44px, seçim yazısı 16px", tasma <= 1 and kucuk == 0 and yazi >= 16 and not err, f"{tasma} {kucuk} {yazi} {err[:2]}")
        if len(sys.argv) > 1: p.screenshot(path=f"{sys.argv[1]}/{cihaz.replace(' ', '_')}.png")
sw = (ROOT / "sw.js").read_text()
r.check("service worker yalnızca sayfa gezinmesini önbelleğe alıyor (Deezer ses saklama yasağı)", 'mode!="navigate"' in sw)
with app(sw="allow") as (p, err, calls):
    reg = p.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(z=>setTimeout(()=>z(false),8000))])")
    r.check("service worker kaydı", reg)
print("NOT: çevrimdışı açılış ve gerçek telefon kurulumu otomatik doğrulanmıyor (references/pwa.md).")
r.done()
