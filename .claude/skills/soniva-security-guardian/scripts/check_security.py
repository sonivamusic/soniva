import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""XSS ve gizlilik denetimi: tehlikeli DOM kullanımı, kötü niyetli veriyle deneme, güvenlik kuralı değişmezleri."""
import harness
r = Report("güvenlik")
src = {f: (ROOT / f).read_text(encoding="utf-8") for f in ("index.html", "hesap.js", "aktarim.js", "arayuz.js", "oyun.js", "liste.js", "benim.js", "kesif.js", "tarif.js", "liste-ek.js", "calar.js", "profil.js", "sozler.js", "eglence.js", "sade.js", "ayarlar.js", "tamsarki.js")}
for f, s in src.items():
    hits = re.findall(r"\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(", s)
    r.check(f"{f}: tehlikeli DOM/kod çalıştırma yok", not hits, str(hits[:5]))
    links = [l for l in re.findall(r'target:\s*"_blank"[^}]*', s) if "noopener" not in l]
    r.check(f"{f}: yeni sekme bağlantıları noopener", not links)
    hosts = set(re.findall(r'src[=:]\s*["\']https://([^/"\']+)', s))
    r.check(f"{f}: dış script kaynakları izinli", hosts <= {"api.deezer.com", "www.gstatic.com", "accounts.google.com", "lrclib.net"} | ({"www.youtube.com"} if f == "tamsarki.js" else set()), str(hosts))
rules = (ROOT / "firestore.rules").read_text(encoding="utf-8")
r.check("kurallarda koşulsuz izin yok", not re.search(r"allow [a-z, ]+:\s*if true", rules))
listeler = re.findall(r"allow (?:read|list)\b[^;]*;", rules)
r.check("profil listeleme kapalı; istisnalar: takipçi listesi, gelen kutusu, gönderdiklerim, ortak playlist (yalnız üyeler), kullanıcı adları (yalnız ad, en çok 50), haftalık sıralama (en çok 50)", all(("benimAdim(ad)" in l or "uyeUid" in l or "/usernames" in l or l.endswith("<= 50;") and "giris()" in l) and "giris()" in l and "request.query.limit" in l for l in listeler) and len(listeler) <= 6, str(listeler))
r.check("özel veriler yalnız sahibine", "allow get, delete: if ben(uid)" in rules)
EVIL = '<img src=x onerror="window.__xss=1">'
orig = harness.deezer
def evil(path):
    d = orig(path)
    for t in ([d] if "title" in d else d.get("data", [])):
        if "title" in t: t["title"] = EVIL; t["artist"]["name"] = EVIL
    return d
harness.deezer = evil
with app() as (p, err, calls):
    p.evaluate("populer()"); p.wait_for_function("document.querySelectorAll('#izgara .k').length>0"); p.wait_for_timeout(500)
    r.check("kötü niyetli şarkı adı metin olarak basılıyor", p.evaluate("!window.__xss && document.querySelector('#izgara b').textContent.startsWith('<img')"))
    p.evaluate("location.hash='liste='+kodla({a:%s,t:[1]})" % json.dumps(EVIL)); p.wait_for_timeout(1000)
    r.check("kötü niyetli liste adı çalışmıyor", p.evaluate("!window.__xss"))
    p.evaluate("location.hash='liste=%%%bozuk'"); p.wait_for_timeout(500)
    r.check("bozuk paylaşım linki hataya yol açmıyor", not err, "; ".join(err[:3]))
r.done()
