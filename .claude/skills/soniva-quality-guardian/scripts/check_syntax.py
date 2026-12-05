import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""Satır içi scriptlerin ve JS dosyalarının sözdizimi denetimi."""
r = Report("sözdizimi")
html = (ROOT / "index.html").read_text(encoding="utf-8")
blocks = [b for b in re.findall(r"<script>(.*?)</script>", html, re.S)]
with tempfile.TemporaryDirectory() as d:
    items = [(f"index.html blok {i+1}", b) for i, b in enumerate(blocks)]
    items += [(f, (ROOT / f).read_text(encoding="utf-8")) for f in ("hesap.js", "sw.js", "firebase-config.js", "aktarim.js", "aktarim-config.js", "arayuz.js", "oyun.js", "liste.js", "benim.js", "kesif.js", "tarif.js", "liste-ek.js", "calar.js", "profil.js", "sozler.js", "eglence.js", "sade.js", "ayarlar.js", "tamsarki.js", "youtube-config.js")]
    for name, src in items:
        f = Path(d) / "x.js"; f.write_text(src, encoding="utf-8")
        p = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        r.check(name, p.returncode == 0, p.stderr[-300:])
r.done()
