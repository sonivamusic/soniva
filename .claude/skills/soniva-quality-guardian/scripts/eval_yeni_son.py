#!/usr/bin/env python3
"""Yeni sürüm: profil kartı, sevilen sanatçılar, analiz önbelleği, benzerlik ayarı, sesli arama dili."""
from harness import app, SITE, Report
R = Report("yeni sürüm son eksikler")
with app() as (p, err, calls):
    s = {"id": 1, "title": "Şarkı 1", "artist": {"id": 101, "name": "Sanatçı 1"}, "album": {"id": 201}, "preview": "https://p.test/1"}
    p.evaluate("v=>{localStorage.fav=JSON.stringify([v]);localStorage.istatistik=JSON.stringify({s:{1:{p:v,n:2,z:Date.now()}},a:{'2026-12':{'Sanatçı 1':2}},t:{}})}", s)
    p.goto(SITE + "yeni/index.html#/muzik"); p.wait_for_selector("text=Sevdiğin sanatçılar"); p.click("text=Paylaşım kartı"); p.wait_for_selector(".kartresim"); R.check("profil paylaşım kartı ve sevilen sanatçılar", p.is_visible("a:text-is('Sanatçı 1')"))
    p.goto("about:blank"); p.goto(SITE + "yeni/index.html#/benzer/1"); p.wait_for_selector(".etiketler span:has-text('benzerlik')", timeout=60000); p.wait_for_function("JSON.parse(localStorage.analiz2||'[]').length>1", timeout=30000)
    R.check("analiz cihazda saklanıyor", p.evaluate("JSON.parse(localStorage.analiz2).length") > 1)
    p.wait_for_timeout(3000); istek = []; p.on("request", lambda r: r.url.startswith("https://p.test/") and istek.append(r.url))
    p.reload(); p.wait_for_selector(".etiketler span:has-text('benzerlik')", timeout=60000); p.wait_for_timeout(1500); R.check("yenileyince ses yeniden indirilmiyor", not istek, istek)
    p.goto(SITE + "yeni/index.html#/ayarlar"); p.click("button:text-is('Ritim')"); R.check("ayarlarda benzerlik ölçütü", p.evaluate("localStorage.y_mod") == '"beat"')
    p.click("text=Analiz önbelleğini temizle"); p.click("dialog button:text-is('Sil')"); R.check("önbellek temizleme", p.evaluate("localStorage.getItem('analiz2')") is None)
    p.add_init_script("window.SpeechRecognition=class{start(){window.sesLang=this.lang}}"); p.evaluate("localStorage.dil='de'"); p.goto("about:blank"); p.goto(SITE + "yeni/index.html#/ara"); p.click(".arakutu button >> nth=0"); R.check("sesli arama seçili dilde", p.evaluate("window.sesLang") == "de-DE")
    p.goto("about:blank"); p.goto(SITE + "yeni/index.html"); p.wait_for_selector(".satirlar li"); say = lambda: len([c for c in calls if c == "/chart/0/tracks"]); once = say()
    once = say(); p.evaluate("(()=>{const n=Date.now;Date.now=()=>n()+11*60000;document.dispatchEvent(new Event('visibilitychange'))})()"); p.wait_for_timeout(2500); R.check("10 dakika sonra geri dönünce güncellenir, ekran boşalmıyor", say() > once and p.locator(".satirlar li").count() > 0, (once, say()))
    R.check("sayfa hatası yok", not err, err)
R.done()
