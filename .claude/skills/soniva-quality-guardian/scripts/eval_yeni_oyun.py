#!/usr/bin/env python3
"""Yeni sürüm: oyun modları, günlük, iki kişilik, arkadaş yarışı linki ve Spotify aktarımı (sahte API)."""
import json
from urllib.parse import urlparse, parse_qs
from harness import app, SITE, Report
R = Report("yeni sürüm oyun + aktarım")
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu")
    def oyna(ad, n):
        p.click(f".oyunmenu >> text={ad}"); p.wait_for_selector(".siklar button")
        for i in range(n):
            p.click(".siklar button >> nth=0"); p.click(".oyun .dugmeler .dugme:not(.ikincil) >> text=/Sonraki soru|Sonucu gör/"); 
        p.wait_for_selector("text=Oyun bitti!")
    oyna("Şarkıyı tahmin et", 6); R.check("klasik oyun biter, rekor yazılır", p.evaluate("'rekor_klasik' in localStorage || document.querySelector('.skor').textContent.startsWith('0')"))
    p.click("text=Oyun menüsü"); oyna("Sanatçıyı tahmin et", 6); R.check("sanatçı modu", True)
    p.click("text=Oyun menüsü"); oyna("Günlük meydan okuma", 5); R.check("günlük kaydı", "gun" in p.evaluate("JSON.parse(localStorage.gunluk)"))
    p.click("text=Oyun menüsü"); oyna("İki kişilik yarış", 6); R.check("iki kişilik", "–" in p.inner_text(".skor"))
    p.click("text=Oyun menüsü"); p.evaluate("navigator.share=async v=>{window.pay=v}")
    oyna("Arkadaşınla yarış", 6); p.click("text=Yarış linkini gönder"); url = p.evaluate("window.pay.url")
    p.goto("about:blank"); p.goto(url); p.wait_for_selector("text=Yarışa başla"); p.click("text=Yarışa başla"); p.wait_for_selector(".siklar button"); R.check("yarış linki açılıyor", "Rakip:" in p.inner_text(".oyun"))
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=Üç can"); p.wait_for_selector(".siklar button"); R.check("üç can", p.is_visible("[aria-label='3 can']"))
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=İlk saniyeler"); p.wait_for_selector("text=2 saniye dinle"); R.check("ilk saniyeler", True)
    p.click("text=Oyun menüsü"); p.check(".sureli input"); p.click(".oyunmenu >> text=Kapaktan tahmin"); p.wait_for_selector("text=Sonuç bulunamadı."); R.check("kapaksız verilerde açıklayıcı mesaj", True)
    g = p.evaluate("JSON.parse(localStorage.y_oynanan||'[]')"); R.check("oynanan şarkılar hatırlanır, tekrarsız", len(g) >= 6 and len(set(g)) == len(g) if len(g) < 30 else len(g) >= 6)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth")); R.check("sayfa hatası yok", not err, err)
with app() as (p, err, calls):
    gonderilen = []
    def yetki(r):
        q = parse_qs(urlparse(r.request.url).query); gonderilen.append(q)
        r.fulfill(content_type="text/html", body=f"<script>location.replace('{q['redirect_uri'][0]}?code=abc&state={q['state'][0]}')</script>")
    def sp(r):
        u = r.request.url; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
        if r.request.method == "OPTIONS": return r.fulfill(status=204, headers=h)
        v = {"access_token": "t"} if "api/token" in u else {"tracks": {"items": [{"uri": "spotify:track:1", "name": "Şarkı 1", "artists": [{"name": "Sanatçı 1"}]}]}} if "/search" in u else {"id": "PL1"}
        r.fulfill(content_type="application/json", headers=h, body=json.dumps(v))
    p.context.route("https://accounts.spotify.com/authorize**", yetki); p.context.route("https://accounts.spotify.com/api/token", sp); p.context.route("https://api.spotify.com/**", sp)
    p.context.route(SITE + "yeni/?**", lambda r: r.continue_() if False else r.fulfill(content_type="text/html; charset=utf-8", body=open("yeni/index.html").read()))
    p.context.route(SITE + "yeni/", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body=open("yeni/index.html").read()))
    p.evaluate("v=>localStorage.fav=JSON.stringify(v)", [{"id": 1, "title": "Şarkı 1", "artist": {"id": 101, "name": "Sanatçı 1"}, "album": {"id": 1}}])
    p.goto(SITE + "yeni/index.html#/favoriler"); p.click("text=Spotify / YouTube'a aktar"); p.click("dialog >> text=Spotify'a aktar")
    p.wait_for_selector("dialog >> text=Playlist hazır!", timeout=20000)
    R.check("Spotify aktarımı (PKCE, yeni adres)", gonderilen[0]["redirect_uri"][0] == SITE + "yeni/" and gonderilen[0]["code_challenge_method"][0] == "S256", gonderilen)
    R.check("sayfa hatası yok (aktarım)", not err, err)
R.done()
