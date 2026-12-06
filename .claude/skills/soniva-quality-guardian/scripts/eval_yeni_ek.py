#!/usr/bin/env python3
"""Yeni sürüm: tarifle playlist, paylaşım linki, indirme, açıklama, analiz, yedek, günün şarkısı."""
from harness import app, SITE, Report
R = Report("yeni sürüm liste ekleri")
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/kesfet"); p.wait_for_selector("text=Günün şarkısı"); p.wait_for_function("localStorage.gunun"); R.check("günün şarkısı", True)
    p.goto(SITE + "yeni/index.html#/listelerim"); p.click("text=Tarif ederek playlist oluştur"); p.fill("[aria-label='Playlist tarifi']", "yağmurlu havaya sakin şarkılar"); p.click("button:text-is('Playlist oluştur')")
    p.wait_for_selector("[aria-label='Liste açıklaması']", timeout=20000); R.check("tarifle playlist", p.evaluate("JSON.parse(localStorage.listeler)[0].l.length>0"))
    p.fill("[aria-label='Liste açıklaması']", "deneme"); p.locator("[aria-label='Liste açıklaması']").blur(); R.check("açıklama", p.evaluate("JSON.parse(localStorage.listeler)[0].aciklama") == "deneme")
    p.evaluate("navigator.share=async v=>{window.pay=v}"); p.click("text=Link paylaş"); url = p.evaluate("window.pay.url")
    with p.expect_download() as d: p.click("text=CSV indir")
    R.check("CSV", d.value.suggested_filename.endswith(".csv"))
    p.click("text=Listeyi analiz et"); p.wait_for_selector("text=/önizlemesinden ölçüldü|analiz edilemedi/", timeout=60000); R.check("analiz sonucu", True)
    p.goto("about:blank"); p.goto(url); p.wait_for_selector("text=Listelerime kaydet"); p.click("text=Listelerime kaydet"); R.check("paylaşılan liste kaydedildi", p.evaluate("JSON.parse(localStorage.listeler).length") == 2)
    p.goto(SITE + "yeni/index.html#/ayarlar"); p.wait_for_selector("text=Yedek indir")
    with p.expect_download() as d: p.click("text=Yedek indir")
    yol = d.value.path(); p.evaluate("localStorage.removeItem('listeler')"); p.reload(); p.set_input_files("input[type=file]", yol); p.wait_for_selector("text=Yedek yüklendi"); R.check("yedekten yükleme", p.evaluate("JSON.parse(localStorage.listeler).length") == 2)
    R.check("sayfa hatası yok", not err, err)
R.done()
