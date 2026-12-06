#!/usr/bin/env python3
"""Yeni React sürümü (yeni/): sayfalar, çalar, playlist, favori, tema, premium, taşma. Sahte Deezer ile."""
import json, sys
from urllib.parse import urlparse, parse_qs
from harness import app, track, synth, SITE, Report

def dz(path):
    t = [track(i) for i in range(1, 7)]
    art = {"id": 101, "name": "Sanatçı 1", "nb_fan": 1200}
    alb = {"id": 201, "title": "Albüm 1", "artist": art, "release_date": "2025-01-01", "record_type": "album"}
    pl = {"id": 301, "title": "Liste 1", "nb_tracks": 6}
    p = path.strip("/").split("/")
    if p[0] == "track": return track(int(p[1]))
    if p[0] == "album": return {**alb, "tracks": {"data": t}}
    if p[0] == "playlist": return {**pl, "tracks": {"data": t}}
    if p[0] == "artist":
        if len(p) == 2: return art
        return {"data": t if p[2] == "top" else [alb] if p[2] == "albums" else [art]}
    last = p[-1]
    if last in ("playlists", "playlist"): return {"data": [pl]}
    if last in ("artists", "artist"): return {"data": [art]}
    if last in ("albums", "album", "selection"): return {"data": [alb]}
    return {"data": t}

def hazirla(page):
    def api(route):
        u = urlparse(route.request.url)
        route.fulfill(content_type="application/javascript", body=f"{parse_qs(u.query)['callback'][0]}({json.dumps(dz(u.path))})")
    page.context.route("https://api.deezer.com/**", api)
    page.context.route("https://lrclib.net/**", lambda r: r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"},
        body=json.dumps([{"trackName": "Şarkı 1", "artistName": "Sanatçı 1", "plainLyrics": "a\nb", "syncedLyrics": "[00:01.00] birinci\n[00:31.00] ikinci"}])))

KLASIK = {"fav": [track(2)], "listeler": [{"id": 9, "ad": "Eski liste", "l": [track(3)]}], "son": [track(4)]}
R = Report("yeni sürüm")
TASMA = "document.documentElement.scrollWidth - innerWidth"
shots = sys.argv[1] if len(sys.argv) > 1 else None
for boy in [(320, 640), (390, 844), (820, 1180), (1280, 800), (1920, 1080)]:
    with app(viewport=boy) as (page, errors, calls):
        hazirla(page)
        page.evaluate("v=>{for(const k in v)localStorage.setItem(k,JSON.stringify(v[k]))}", KLASIK)
        once = page.evaluate("JSON.stringify([localStorage.fav,localStorage.listeler,localStorage.son])")
        page.goto(SITE + "yeni/index.html"); page.wait_for_selector(".vitrin"); page.wait_for_selector(".satirlar li")
        genis = boy[0] >= 1000
        R.check(f"{boy} doğru gezinme", page.is_visible("aside.yan") == genis and page.is_visible(".altmenu") != genis)
        if shots and boy[0] in (390, 1280): page.wait_for_timeout(600); page.screenshot(path=f"{shots}/ana-{boy[0]}.png")
        page.click(".satirlar .satiric >> nth=0"); page.wait_for_selector(".altcalar")
        page.wait_for_function("document.querySelector('.anacal').ariaLabel==='Duraklat'")
        tasan = []
        for y in ["", "ara", "ara/test", "kesfet", "tur/pop", "sanatci/101", "album/201", "liste/301", "listelerim", "benim-liste/9", "favoriler", "favoriler/album", "gecmis", "ayarlar", "premium", "kitaplik"]:
            page.evaluate("h=>location.hash='#/'+h", y); page.wait_for_timeout(450 if shots else 120)
            page.wait_for_function("!document.querySelector('main [aria-busy]')", timeout=15000)
            if page.evaluate(TASMA) > 0: tasan.append((y, page.evaluate(TASMA)))
            if page.locator("main >> text=İçerik yüklenemedi").count() or page.locator("main >> text=Sayfa bulunamadı").count(): tasan.append((y, "hata"))
            if shots and boy[0] in (390, 1280) and y in ("ara", "sanatci/101", "ayarlar", "premium", "kesfet"): page.screenshot(path=f"{shots}/{y.split('/')[0]}-{boy[0]}.png")
        R.check(f"{boy} tüm sayfalar açılıyor, taşma yok", not tasan, tasan)
        R.check(f"{boy} çalar düğmeleri yuvarlak, logo renkli", page.evaluate("[...document.querySelectorAll('.altcalar .yuvar')].every(b=>b.getBoundingClientRect().height<60) && new Set([...document.querySelectorAll('.logo linearGradient')].map(g=>g.id)).size===document.querySelectorAll('.logo').length"))
        page.click(".altcalar .simdi"); page.wait_for_selector("dialog.tam[open]"); page.wait_for_selector(".sozakis button")
        R.check(f"{boy} tam ekran taşmıyor", page.evaluate("(d=>d.scrollWidth-d.clientWidth)(document.querySelector('dialog.tam'))") <= 0)
        if shots and boy[0] in (390, 1280): page.wait_for_timeout(500); page.screenshot(path=f"{shots}/tam-{boy[0]}.png")
        page.click("dialog.tam [aria-label=Kapat]")
        if genis:
            page.evaluate("location.hash='#/'"); page.click(".altcalar [aria-label='Çalma sırası']"); page.wait_for_selector(".sirapanel li"); page.wait_for_timeout(300)
            R.check(f"{boy} sıra paneli", page.evaluate(TASMA) <= 0)
            if shots and boy[0] == 1280: page.screenshot(path=f"{shots}/sira-1280.png")
        R.check(f"{boy} klasik favori ve listeler korunuyor", page.evaluate("[localStorage.fav,localStorage.listeler]") == __import__("json").loads(once)[:2])
        R.check(f"{boy} sayfa hatası yok", not errors, errors)

with app(viewport=(390, 844)) as (page, errors, calls):
    hazirla(page)
    page.evaluate("v=>{for(const k in v)localStorage.setItem(k,JSON.stringify(v[k]))}", KLASIK)
    page.goto(SITE + "yeni/index.html#/favoriler"); page.wait_for_selector(".satirlar li")
    R.check("klasik favori kopyalandı", "Şarkı 2" in page.inner_text("main"))
    veri = lambda: page.evaluate("""(()=>{const o=k=>JSON.parse(localStorage.getItem(k)||'null'),v=o('y_veri')||{fav:{}};return{...v,listeler:o('listeler')||[],gecmis:o('son')||[],fav:{...v.fav,sarki:o('fav')||[]}}})()""")
    page.evaluate("location.hash='#/listelerim'"); page.click("text=Yeni playlist"); page.click("dialog >> text=Boş playlist oluştur"); page.fill("dialog input", "Deneme"); page.click("dialog >> text=Oluştur")
    page.wait_for_selector("main >> text=Deneme")
    page.evaluate("location.hash='#/album/201'"); page.wait_for_selector(".satirlar li")
    for i in (0, 1):
        page.click(f".satirlar [aria-label='Diğer'] >> nth={i}"); page.click("dialog >> text=Deneme")
    l = veri()["listeler"][0]
    R.check("listeye ekleme", [p["id"] for p in l["l"]] == [1, 2], l)
    page.evaluate("i=>location.hash='#/benim-liste/'+i", l["id"]); page.click("text=Düzenle")
    page.click("[aria-label='Aşağı taşı'] >> nth=0")
    R.check("sıralama", [p["id"] for p in veri()["listeler"][0]["l"]] == [2, 1])
    page.click("[aria-label='Listeden çıkar'] >> nth=0"); R.check("çıkarma", len(veri()["listeler"][0]["l"]) == 1)
    page.fill(".duzen input", "Yeni ad"); R.check("yeniden adlandırma", veri()["listeler"][0]["ad"] == "Yeni ad")
    page.click("text=Playlist'i sil"); page.click("dialog button:text-is('Sil')"); page.wait_for_selector("h1 >> text=Playlist'lerim")
    R.check("silme yalnız o listeyi siliyor", [x["ad"] for x in veri()["listeler"]] == ["Eski liste"])
    for yol, tur in (("sanatci/101", "sanatci"), ("album/201", "album"), ("liste/301", "liste")):
        page.evaluate("h=>location.hash='#/'+h", yol); page.click(".dugmeler button[aria-pressed]")
        R.check("favori " + tur, len(veri()["fav"][tur]) == 1)
    page.evaluate("location.hash='#/ara'"); page.fill(".arakutu input", "şarkı"); page.wait_for_selector("main .satirlar li")
    page.click(".cipler >> text=Albümler"); page.wait_for_selector("main .izgara .kart"); R.check("arama filtresi", page.locator("main .satirlar").count() == 0)
    page.press(".arakutu input", "Enter"); page.wait_for_timeout(300); R.check("arama geçmişi", veri()["aramalar"] == ["şarkı"])
    page.evaluate("location.hash='#/album/201'"); page.click(".dugmeler >> text=Çal"); page.wait_for_selector(".altcalar")
    page.click(".altcalar [aria-label='Sonraki']"); page.wait_for_function("document.querySelector('.altcalar b').textContent==='Şarkı 2'")
    page.wait_for_function("JSON.parse(localStorage.son)[0].id===2"); R.check("sonraki ve geçmiş", True)
    page.evaluate("location.hash='#/ayarlar'"); page.click(".temalar [data-tema=altin]")
    R.check("tema", page.evaluate("document.documentElement.dataset.tema") == "altin")
    page.reload(); page.wait_for_selector(".temalar"); R.check("tema kalıcı", page.evaluate("document.documentElement.dataset.tema") == "altin")
    page.evaluate("location.hash='#/premium'"); t = page.inner_text("main")
    R.check("premium: satışta değil, ödeme yok", "Henüz satışta değil" in t and page.locator("main input").count() == 0)
    R.check("etkileşimde sayfa hatası yok", not errors, errors)
R.done()
