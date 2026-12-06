#!/usr/bin/env python3
"""Yeni sürüm: istatistik, müzik profili, Sana özel, paylaşım kartı."""
import json
from harness import app, SITE, Report
R = Report("yeni sürüm kişisel")
with app() as (p, err, calls):
    s = {"id": 1, "title": "Şarkı 1", "artist": {"id": 101, "name": "Sanatçı 1"}, "album": {"id": 201}, "preview": "https://p.test/1"}
    p.evaluate("v=>{localStorage.fav=JSON.stringify([v]);localStorage.listeler=JSON.stringify([{id:1,ad:'D',l:[v]}])}", s)
    p.goto(SITE + "yeni/index.html#/favoriler"); p.click("[aria-label='Şarkı 1 çal']"); p.wait_for_function("localStorage.istatistik", timeout=30000)
    R.check("10 sn sonra sayılır", p.evaluate("JSON.parse(localStorage.istatistik).s['1'].n") == 1)
    p.goto(SITE + "yeni/index.html#/muzik"); p.wait_for_selector("text=En çok dinlediğin şarkılar"); R.check("müzik profili", True)
    p.click("text=Dinleme istatistiğini sil"); p.click("dialog button:text-is('Sil')"); p.wait_for_selector("text=Henüz yeterli dinleme yok"); R.check("istatistik silme", True)
    p.goto(SITE + "yeni/index.html#/ozel"); p.wait_for_selector(".satirlar li"); R.check("sana özel", True)
    p.goto(SITE + "yeni/index.html#/benim-liste/1"); p.click("text=Paylaşım kartı"); p.wait_for_selector(".kartresim")
    with p.expect_download() as d: p.evaluate("navigator.canShare=()=>false"); p.click("text=Paylaş veya indir")
    R.check("paylaşım kartı", d.value.suggested_filename == "soniva-kart.png")
    p.goto("about:blank"); p.goto(SITE + "yeni/index.html#/benzer/1"); p.wait_for_selector(".etiketler span:has-text('benzerlik')", timeout=60000); R.check("benzer sayfası nedenlerle açılıyor", True)
    p.click(".satirlar [aria-label='Diğer'] >> nth=0"); h = p.get_attribute("dialog >> text=Spotify'da aç", "href"); y = p.get_attribute("dialog >> text=YouTube'da aç", "href")
    R.check("menüde Spotify ve YouTube'da aç", h.startswith("https://open.spotify.com/search/") and "youtube.com/results?search_query=" in y)
    p.keyboard.press("Escape"); p.click(".satirlar .satiric >> nth=0"); p.click("[aria-label='Tam ekran oynatıcı']")
    R.check("tam ekranda Spotify ve YouTube'da aç", p.is_visible("text=Spotify'da aç") and p.is_visible("text=YouTube'da aç"))
    R.check("sayfa hatası yok", not err, err)
R.done()
