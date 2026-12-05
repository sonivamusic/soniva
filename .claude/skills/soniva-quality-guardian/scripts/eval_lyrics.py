"""Sözler uygulama içinde açılıyor. LRCLIB taklit; metin uydurma test satırlarıdır."""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
r = Report("sözler")
mode = {"m": "ok"}; asked = []
def lrc(route):
    asked.append(route.request.url)
    if mode["m"] == "err": return route.fulfill(status=503, body="", headers={"access-control-allow-origin": "*"})
    item = {"trackName": "Sarki 1", "artistName": "Sanatçı 1", "plainLyrics": "deneme satırı bir\n<img src=x onerror=window.xss=1>"}
    data = {"ok": [{**item, "artistName": "Başka Biri", "plainLyrics": "yanlış"}, item], "yok": [], "ens": [{**item, "plainLyrics": None, "instrumental": True}]}[mode["m"]]
    route.fulfill(content_type="application/json", body=json.dumps(data), headers={"access-control-allow-origin": "*"})
with app() as (p, err, calls):
    p.context.route("https://lrclib.net/**", lrc)
    p.evaluate("sekmeSec('kesfet');populer()"); p.wait_for_selector("#izgara .k")
    k = p.locator("#izgara .k").first; k.locator("button", has_text="⋯").click()
    r.check("dış söz bağlantısı kalmadı", p.locator("a[href*='genius']").count() == 0)
    before = len(p.context.pages); p.locator("#sarkimenu button", has_text="Sözler").click(); p.wait_for_selector("#sozpencere pre")
    t = p.inner_text("#sozpencere pre")
    r.check("sözler uygulama içinde, yeni sekme yok", "deneme satırı bir" in t and len(p.context.pages) == before)
    r.check("yanlış sanatçının sözü seçilmiyor", "yanlış" not in t)
    r.check("metin HTML olarak çalışmıyor", "<img" in t and not p.evaluate("window.xss"))
    if len(sys.argv) > 1: p.screenshot(path=sys.argv[1])
    for m, msg, i in (("yok", "bulunamadı", 1), ("ens", "enstrümantal", 2), ("err", "alınamadı", 3)):
        p.click("#sozpencere .sozust button"); mode["m"] = m
        p.evaluate(f"sozAc({{id:{900+i},title:'Sarki 1 (Remastered)',artist:{{id:1,name:'Sanatçı 1'}},album:{{id:1}}}})"); p.wait_for_function(f"document.querySelector('.sozgovde')?.textContent.includes('{msg}')")
        r.check(msg, True)
    r.check("parantezli ek aramadan çıkarılıyor", "Remastered" not in asked[-1])
    mode["m"] = "ok"; p.locator("#sozpencere button", has_text="Tekrar dene").click(); p.wait_for_selector("#sozpencere pre"); r.check("tekrar dene", True)
    r.check("sözler kalıcı saklanmıyor", p.evaluate("!JSON.stringify(localStorage).includes('deneme satırı')"))
    p.click("#sozpencere .sozust button"); p.locator("#izgara .k").first.locator("button", has_text="▶").first.click(); p.wait_for_function("window.calanSarki")
    p.click("#tamac"); p.click("#tamcalar .sozdugme"); r.check("tam ekran oynatıcıdan sözler", p.locator("#sozpencere").count() == 1)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
