#!/usr/bin/env python3
"""Yeni sürüm: kaydırarak keşfet, tarz sanatçıları, otomatik liste, açık/özel tema, tanıtım."""
from harness import app, SITE, Report, ROOT
R = Report("yeni sürüm keşfet ve görünüm")
with app(tutorial=True) as (p, err, calls):
    p.evaluate("localStorage.clear();localStorage.dil_secildi='1'")
    p.goto(SITE + "yeni/index.html"); p.click("dialog >> text=İleri"); p.click("dialog >> text=İleri"); p.click("dialog >> text=Başla"); R.check("tanıtım", p.evaluate("localStorage.tanitildi") == "1")
    p.goto(SITE + "yeni/index.html#/kaydir"); p.click("text=♥ Beğen"); p.wait_for_function("JSON.parse(localStorage.fav||'[]').length==1"); p.click("button:text-is('Geç')"); R.check("kaydırarak keşfet", True)
    p.goto(SITE + "yeni/index.html#/tur/pop"); p.wait_for_selector("text=Bu tarzdaki sanatçılar"); p.wait_for_selector(".bolum .kart.yuvarlak"); R.check("tarza göre sanatçılar", True)
    p.goto(SITE + "yeni/index.html#/listelerim"); p.click("text=Yeni playlist"); p.wait_for_selector("dialog >> text=Ne tür bir playlist olsun?"); p.click("dialog .cipler >> text=Rock"); p.wait_for_selector("[aria-label='Liste açıklaması']", timeout=20000); R.check("otomatik liste", p.evaluate("JSON.parse(localStorage.listeler)[0].l.length>0"))
    p.goto(SITE + "yeni/index.html#/ayarlar"); p.click("button:has-text('Açık')"); R.check("açık tema", p.evaluate("document.documentElement.dataset.tema") == "acik"); p.screenshot(path="/tmp/acik.png")
    p.click("button:has-text('Kendi rengim')"); p.fill("input[type=range] >> nth=0", "90"); R.check("kendi rengim", "90deg" in p.evaluate("document.documentElement.style.filter"))
    p.click("text=Tanıtımı göster"); p.wait_for_selector("dialog >> text=Hoş geldin!"); R.check("yardımdan tanıtım", True)
    R.check("manifest", (ROOT / "yeni/manifest.json").exists()); R.check("sayfa hatası yok", not err, err)
R.done()
