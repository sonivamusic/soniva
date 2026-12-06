#!/usr/bin/env python3
"""Yeni sürüm: ilk açılışta dil sorusu, 6 dil, Türkçe kalan metin taraması."""
import re
from harness import app, SITE, Report
R = Report("yeni sürüm diller")
TARA = """()=>{const w=document.createTreeWalker(document.body,4),l=[];let n;while(n=w.nextNode()){const e=n.parentElement;if(!e.closest('script,style,textarea,[translate=no]')&&/[çğışİ]/.test(n.data.replace(/SONİVA/g,'')))l.push(n.data.trim())}return l}"""
with app(ilk=True) as (p, err, calls):
    p.evaluate("localStorage.removeItem('dil_secildi');localStorage.removeItem('dil')")
    p.goto(SITE + "yeni/index.html"); p.wait_for_selector("dialog >> text=English"); p.click("dialog >> text=English"); R.check("ilk açılışta dil sorulur", p.evaluate("localStorage.dil") == "en")
    kalan = {}
    for y in ["", "ara", "kesfet", "listelerim", "favoriler", "gecmis", "oyunlar", "ayarlar", "premium", "kitaplik", "muzik", "ozel", "sanatci/101", "album/201", "orta"]:
        p.goto(SITE + "yeni/index.html#/" + y); p.wait_for_timeout(700); k = p.evaluate(TARA)
        if k: kalan[y] = k
    R.check("İngilizcede Türkçe metin kalmıyor", not kalan, kalan)
    p.goto(SITE + "yeni/index.html#/ayarlar"); p.select_option("select[aria-label='Language']", "de"); p.wait_for_selector("h1:text-is('Einstellungen')"); R.check("Almancaya geçiş", True)
    p.select_option("select[aria-label='Sprache']", "ar"); p.wait_for_selector("h1:text-is('الإعدادات')"); R.check("Arapça sağdan sola", p.evaluate("document.documentElement.dir") == "rtl")
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    p.select_option("select[aria-label='اللغة']", "tr"); p.wait_for_selector("h1:text-is('Ayarlar')"); R.check("Türkçeye dönüş", True)
    R.check("sayfa hatası yok", not err, err)
R.done()
