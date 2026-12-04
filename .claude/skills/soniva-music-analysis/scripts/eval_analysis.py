import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""analiz() fonksiyonunu bilinen sentetik seslerle ölçer. --update ile taban çizgisi yenilenir."""
r = Report("müzik analizi")
BASE = Path(__file__).with_name("baseline.json")
cases = {i: b for i, b in enumerate([75, 90, 100, 120, 128, 140, 170], 1)}
prev = {i: synth(bpm=b, freqs=(440.0,), seed=i) for i, b in cases.items()}
prev[8] = synth(bpm=120, freqs=(440.0,), amp=0.05); prev[9] = synth(bpm=120, freqs=(3000.0,), click=0.1); prev[10] = synth(bpm=120, freqs=(80.0,), click=0.1)
with app(previews=prev) as (p, err, calls):
    res = {i: p.evaluate("u=>analiz(u)", f"https://p.test/{i}") for i in prev}
found = {}
for i, b in cases.items():
    got = res[i]["bpm"]; found[str(b)] = got
    exact = abs(got - b) <= 3; octave = any(abs(got - b * k) <= 3 for k in (0.5, 2))
    print(f"  tempo {b:>3} -> {got:>3}  " + ("tam" if exact else "yarım/çift" if octave else "YANLIŞ"))
if "--update" in sys.argv: BASE.write_text(json.dumps(found, indent=1) + "\n")
base = json.loads(BASE.read_text()) if BASE.exists() else None
r.check("taban çizgisi dosyası var", base is not None)
if base: r.check("tempo sonuçları taban çizgisinden sapmadı", all(abs(found[k] - base[k]) <= 2 for k in base), json.dumps(found))
kroma = res[4]["kroma"]; r.check("440 Hz için baskın nota La (indeks 9)", kroma.index(max(kroma)) == 9, str(kroma.index(max(kroma))))
r.check("kısık ses daha düşük dB", res[8]["db"] < res[4]["db"] - 10)
r.check("tiz ses daha parlak", res[9]["parlak"] > res[10]["parlak"] * 2, f'{res[9]["parlak"]:.0f} / {res[10]["parlak"]:.0f}')
r.check("bas oranı 80 Hz için daha yüksek", res[10]["bas"] > res[9]["bas"] + 0.1)
r.check("vektör boyutları 12 ve 32", all(len(v["kroma"]) == 12 and len(v["ritim"]) == 32 for v in res.values()))
r.done()
