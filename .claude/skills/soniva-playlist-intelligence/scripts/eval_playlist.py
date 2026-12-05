import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""Otomatik playlist kuralları: istenen sayı, tekrar yok, sanatçı başına en çok 2; sıralama korunur."""
import harness
r = Report("playlist")
def many(path):
    if path.startswith("/playlist/"):
        return {"data": [dict(harness.track(i), artist={"id": i % 15, "name": f"A{i%15}"}) for i in range(1, 61)] * 2}
    return orig(path)
orig = harness.deezer; harness.deezer = many
with app() as (p, err, calls):
    p.evaluate("plYap('pop',20)"); p.wait_for_function("document.querySelectorAll('#izgara .k').length>0")
    t = p.evaluate("[...document.querySelectorAll('#izgara .k')].map(k=>[k.querySelector('b').textContent,k.querySelector('small').textContent])")
    r.check("istenen sayıda şarkı", len(t) == 20, str(len(t)))
    r.check("tekrar eden şarkı yok", len({x[0] for x in t}) == len(t))
    r.check("sanatçı başına en çok 2", max(sum(y[1] == x[1] for y in t) for x in t) <= 2)
    p.locator("#izgara .plust button", has_text="Kaydet").click(); p.click("#s-pl"); p.evaluate("listeAc(listeler[0])")
    before = p.evaluate("listeler[0].l.map(x=>x.id)")
    p.locator('#izgara .daha').first.click(); p.locator('#sarkimenu button', has_text="Aşağı taşı").click()
    after = p.evaluate("listeler[0].l.map(x=>x.id)")
    r.check("elle sıralama", after[:2] == before[:2][::-1] and sorted(after) == sorted(before))
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
