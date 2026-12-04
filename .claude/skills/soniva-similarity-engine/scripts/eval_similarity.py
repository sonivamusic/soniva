import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""puan() değişmezleri: aralık, kendine benzerlik, simetri, ayırt etme, tempo katları."""
r = Report("benzerlik")
prev = {1: synth(120, seed=1), 2: synth(121, seed=2), 3: synth(97, freqs=(1480.0, 2093.0), amp=0.07, click=0.9, seed=3)}
with app(previews=prev) as (p, err, calls):
    a, b, c = (p.evaluate("u=>analiz(u)", f"https://p.test/{i}") for i in (1, 2, 3))
    s = lambda x, y: p.evaluate("v=>puan(v[0],v[1])", [x, y])
    aa, ab, ac, ba = s(a, a), s(a, b), s(a, c), s(b, a)
    for n, v in (("aynı", aa), ("yakın", ab), ("uzak", ac)): print(" ", n, {k: round(x, 3) for k, x in v.items()})
    r.check("tüm puanlar 0..1", all(-1e-9 <= x <= 1 + 1e-9 for v in (aa, ab, ac) for x in v.values()))
    r.check("kendisiyle benzerlik ~1", aa["ikisi"] > 0.99)
    r.check("simetri (genel puan, fark < 0.05)", abs(ab["ikisi"] - ba["ikisi"]) < 0.05, f'{abs(ab["ikisi"]-ba["ikisi"]):.4f}')
    r.check("yakın şarkı uzak şarkıdan yüksek", ab["ikisi"] > ac["ikisi"] + 0.1)
    exp = .3*ab["beat"] + .3*ab["melodi"] + .2*ab["enerji"] + .2*ab["tini"]
    r.check("ağırlıklar .3/.3/.2/.2", abs(exp - ab["ikisi"]) < 1e-9)
    half = dict(a, bpm=a["bpm"] / 2)
    r.check("yarım tempo cezalandırılmıyor", abs(s(a, half)["beat"] - aa["beat"]) < 1e-9)
r.done()
