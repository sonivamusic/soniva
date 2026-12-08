#!/usr/bin/env python3
"""Yeni sürüm: playlist ekranı (ekleme, arama, sıralama, öneri, geri alma, kopya, kapak, sürükleme, kaydetme)."""
from harness import app, SITE, Report
R = Report("yeni sürüm playlist ekranı")
with app() as (p, err, calls):
    l = "JSON.parse(localStorage.listeler)"
    p.evaluate("localStorage.listeler=JSON.stringify([{id:1,ad:'Deneme',l:[]}])")
    p.goto(SITE + "yeni/index.html#/benim-liste/1"); p.fill("[aria-label='Eklenecek şarkı veya sanatçı']", "şarkı"); p.click("text=Ara ve ekle")
    for i in range(3): p.click(".onerilist button:text-is('Ekle') >> nth=0")
    R.check("arayıp ekleme", p.evaluate(l + "[0].l.length") == 3)
    p.click("text=Geri al"); R.check("geri alma", p.evaluate(l + "[0].l.length") == 2)
    p.select_option("[aria-label='Sırala']", "ters"); R.check("sıralama", p.evaluate(l + "[0].l[0].id") == 2)
    p.fill("[aria-label='Listede ara']", "Şarkı 1"); R.check("listede arama", p.locator(".satirlar li").count() == 1)
    p.fill("[aria-label='Listede ara']", ""); p.click("text=Bu listeye öneriler"); p.wait_for_selector(".onerilist li"); R.check("öneriler", True)
    p.click("button:text-is('Kapak')"); p.click("[aria-label='Simge 🔥']"); R.check("kapak", p.evaluate(l + "[0].simge") == "🔥")
    import base64; png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
    p.set_input_files("[aria-label='Kapak fotoğrafı']", files=[{"name": "k.png", "mimeType": "image/png", "buffer": png}]); p.wait_for_function(l + "[0].foto && " + l + "[0].foto.startsWith('data:image/jpeg')"); R.check("kapak fotoğrafı", p.locator(".listekapak img").count() >= 1)
    p.click("text=Fotoğrafı kaldır"); R.check("kapak fotoğrafı kaldır", not p.evaluate(l + "[0].foto")); p.keyboard.press("Escape"); p.reload()
    p.click("button:text-is('Düzenle')"); p.locator(".tut").nth(1).scroll_into_view_if_needed(); a = p.locator(".tut").nth(0).bounding_box(); b = p.locator(".tut").nth(1).bounding_box(); once = p.evaluate(l + "[0].l[0].id")
    p.mouse.move(a["x"] + 20, a["y"] + 20); p.mouse.down(); p.mouse.move(b["x"] + 20, b["y"] + 20, steps=5); p.mouse.up(); R.check("sürükleme", p.evaluate(l + "[0].l[0].id") != once)
    p.click("button:text-is('Bitti')"); p.click("text=Kopyasını oluştur"); p.wait_for_function(l + ".length==2"); R.check("kopya", True)
    p.evaluate("localStorage.fav=localStorage.son=JSON.stringify(" + l + "[0].l)"); p.goto("about:blank"); p.goto(SITE + "yeni/index.html#/favoriler"); p.click("text=Liste olarak kaydet"); p.wait_for_function(l + ".length==3"); R.check("favorileri liste yapma", True)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth")); R.check("sayfa hatası yok", not err, err)
R.done()
