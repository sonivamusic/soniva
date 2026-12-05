#!/usr/bin/env python3
"""Yeni sürümde hesap: kilit, giriş durumu, profil, klasikle ortak kayıt, çıkışta temizlik. Sahte Firebase."""
from harness import app, track, SITE, Report
R = Report("yeni sürüm hesap")
for boy in [(320, 640), (1280, 800)]:
    with app(viewport=boy, account="out") as (p, err, calls):
        p.goto(SITE + "yeni/index.html#/ayarlar"); p.wait_for_selector("main >> text=Ayarları görmek için giriş yap.")
        R.check(f"{boy} ayarlar kilitli", p.locator("main .temalar").count() == 0)
        p.evaluate("location.hash='#/profil'"); p.wait_for_selector("main >> text=Profilini görmek için giriş yap.")
        p.click("main button:text-is('Google ile giriş yap')"); R.check(f"{boy} giriş penceresi", p.is_visible("dialog >> text=Google ile giriş yap"))
        R.check(f"{boy} sayfa hatası yok", not err, err)
    with app(viewport=boy, account="in") as (p, err, calls):
        p.goto(SITE + "yeni/index.html#/profil"); p.wait_for_selector(".profil")
        p.wait_for_timeout(300)
        p.fill("[aria-label='Adını yaz']", "Deniz"); p.click(".renkler button >> nth=2")
        p.wait_for_function("(window.yazilanlar||[]).some(v=>v.tercih?.ben?.ad==='Deniz')", timeout=8000)
        v = p.evaluate("window.yazilanlar.filter(v=>v.kullanici).pop()")
        R.check(f"{boy} profil buluta, belge biçimi kurallara uygun", set(v) == {"kullanici", "fav", "listeler", "son", "tercih"} and v["tercih"]["ben"]["renk"] == "#1d9bf0", v)
        R.check(f"{boy} klasik anahtarla ortak", p.evaluate("JSON.parse(localStorage.ben).ad") == "Deniz")
        pr = p.evaluate("window.yazilanlar.filter(v=>v.uid).pop()")
        R.check(f"{boy} herkese açık profil varsayılan boş", pr["fav"] == [] and pr["son"] == [] and pr["listeler"] == [] and "tercih" not in pr, pr)
        R.check(f"{boy} taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.evaluate("location.hash='#/'"); p.click("[aria-label='Hesap']" if boy[0] < 1000 else ".hesapdugme")
        p.click("dialog button:text-is('Çıkış yap')"); p.wait_for_function("!localStorage.sahip")
        R.check(f"{boy} çıkışta cihazdan siliniyor", p.evaluate("localStorage.ben==='{}' && localStorage.fav==='[]'"))
        R.check(f"{boy} sayfa hatası yok (girişli)", not err, err)
with app(account="out") as (p, err, calls):
    p.evaluate("v=>{localStorage.fav=JSON.stringify([v]);localStorage.y_veri=JSON.stringify({fav:{sarki:[{...v,id:5}]},listeler:[{id:1,ad:'Deneme',l:[]}],gecmis:[]})}", track(2))
    p.goto(SITE + "yeni/index.html#/favoriler"); p.wait_for_selector(".satirlar li")
    R.check("ilk denemedeki kayıtlar ortak kayda eklendi", p.evaluate("[JSON.parse(localStorage.fav).map(x=>x.id).join(), JSON.parse(localStorage.listeler)[0].ad]") == ["2,5", "Deneme"])
R.done()
