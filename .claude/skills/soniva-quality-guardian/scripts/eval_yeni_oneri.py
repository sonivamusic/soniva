#!/usr/bin/env python3
"""Yeni sürüm: ana sayfada Senin İçin, beğenilere göre öneri."""
from harness import app, SITE, Report
R = Report("yeni sürüm Senin İçin")
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html"); p.wait_for_selector("text=Beğendiğin şarkılarda ♡"); R.check("beğeni yokken açıklama", True)
    p.evaluate("localStorage.son=JSON.stringify([{id:3,title:'Şarkı 3',artist:{id:103,name:'Sanatçı 3'},album:{id:203}}])"); p.reload(); p.wait_for_selector("text=Beğendiğin şarkılarda ♡")
    R.check("son dinlenenlerden öneri yapılmıyor", "/artist/103/related" not in calls, calls)
    p.evaluate("localStorage.fav=JSON.stringify([{id:1,title:'Şarkı 1',artist:{id:101,name:'Sanatçı 1'},album:{id:201}},{id:6,title:'Şarkı 6',artist:{id:106,name:'Sanatçı 6'},album:{id:206}}]);localStorage.sevmedi='[2]'"); p.reload()
    p.wait_for_selector("text=Beğendiğin «Şarkı 1» şarkısına benzer"); b = p.locator(".bolum", has_text="şarkısına benzer"); b.locator(".kart").first.wait_for()
    ad = b.locator(".kart b").all_inner_texts(); R.check("öneriler geliyor; beğenilen ve gizlenen yok", ad and "Şarkı 1" not in ad and "Şarkı 2" not in ad, ad)
    R.check("benzer sanatçılar sorgulanıyor", "/artist/101/related" in calls, calls)
    p.click(".begeniler button:text-is('Şarkı 6')"); p.wait_for_selector("text=Beğendiğin «Şarkı 6» şarkısına benzer"); b.locator(".kart").first.wait_for()
    R.check("başka beğeni seçilince onun benzerleri", "/artist/106/related" in calls and p.locator("a:text-is('Sesine göre benzerlerini bul')").get_attribute("href") == "#/benzer/6")
    p.click(".bolum:has-text('Senin İçin') header a"); p.wait_for_selector("h1:text-is('Sana özel')"); p.wait_for_selector(".satirlar li"); R.check("tümünü gör", True)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth")); R.check("sayfa hatası yok", not err, err)
R.done()
