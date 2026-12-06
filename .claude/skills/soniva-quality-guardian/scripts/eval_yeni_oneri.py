#!/usr/bin/env python3
"""Yeni sürüm: ana sayfada Senin İçin, beğenilere göre öneri."""
from harness import app, SITE, Report
R = Report("yeni sürüm Senin İçin")
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html"); p.wait_for_selector("text=Beğendiğin şarkılarda ♡"); R.check("beğeni yokken açıklama", True)
    p.evaluate("localStorage.fav=JSON.stringify([{id:1,title:'Şarkı 1',artist:{id:101,name:'Sanatçı 1'},album:{id:201}}]);localStorage.sevmedi='[2]'"); p.reload()
    p.wait_for_selector("text=Beğendiğin şarkılara göre seçildi."); b = p.locator(".bolum", has_text="Beğendiğin şarkılara göre"); b.locator(".kart").first.wait_for()
    ad = b.locator(".kart b").all_inner_texts(); R.check("öneriler geliyor; beğenilen ve gizlenen yok", ad and "Şarkı 1" not in ad and "Şarkı 2" not in ad, ad)
    R.check("benzer sanatçılar sorgulanıyor", "/artist/101/related" in calls, calls)
    p.click(".bolum:has-text('Senin İçin') header a"); p.wait_for_selector("h1:text-is('Sana özel')"); p.wait_for_selector(".satirlar li"); R.check("tümünü gör", True)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth")); R.check("sayfa hatası yok", not err, err)
R.done()
