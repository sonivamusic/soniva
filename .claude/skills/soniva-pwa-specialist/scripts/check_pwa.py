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
sw = (ROOT / "sw.js").read_text()
r.check("service worker yalnızca sayfa gezinmesini önbelleğe alıyor (Deezer ses saklama yasağı)", 'mode!="navigate"' in sw)
with app(sw="allow") as (p, err, calls):
    reg = p.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(z=>setTimeout(()=>z(false),8000))])")
    r.check("service worker kaydı", reg)
print("NOT: çevrimdışı açılış ve gerçek telefon kurulumu otomatik doğrulanmıyor (references/pwa.md).")
r.done()
