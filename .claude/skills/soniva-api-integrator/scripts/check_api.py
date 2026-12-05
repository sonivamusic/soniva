import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""Deezer kullanımı: JSONP, istek sınırlayıcı, hata iletimi. --live ile gerçek API yoklanır."""
r = Report("deezer api")
src = (ROOT / "index.html").read_text(encoding="utf-8")
r.check("apiHam yalnızca api() içinden çağrılıyor", len(re.findall(r"\bapiHam\(", src)) == 2)
r.check("Deezer'a doğrudan fetch yok", not re.search(r"fetch\([^)]*api\.deezer", src))
with app() as (p, err, calls):
    stamps = p.evaluate("""async()=>{const t0=Date.now(),s=[];await Promise.all(Array.from({length:50},(_,i)=>api('chart/0/tracks?index='+i).then(()=>s.push(Date.now()-t0))));return s.sort((a,b)=>a-b)}""")
    early = sum(x < 4900 for x in stamps)
    r.check("ilk 5 saniyede en fazla 45 istek", early <= 45, str(early))
    r.check("bekleyen istekler sonradan tamamlanıyor", len(stamps) == 50)
    p.route("https://api.deezer.com/**", lambda rt: rt.abort())
    msg = p.evaluate("api('chart/0/tracks?index=99').then(()=>'ok',e=>e.message)")
    r.check("ağ hatası kullanıcıya iletilebiliyor", msg == "bağlantı hatası", msg)
if "--live" in sys.argv:
    p = subprocess.run(["curl", "-sS", "-m", "15", "https://api.deezer.com/search?q=tarkan&limit=1"], capture_output=True, text=True)
    r.check("gerçek Deezer yanıtı", p.returncode == 0 and '"data"' in p.stdout, (p.stderr or p.stdout)[:200])
else: print("ATLANDI gerçek Deezer yoklaması (--live)")
r.done()
