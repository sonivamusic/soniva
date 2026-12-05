#!/usr/bin/env python3
"""Benim sayfası giriş kilidi (sahte Firebase)."""
import sys
from harness import app, Report
r = Report("giriş kilidi")
with app(account="out") as (p, errors, _):
    p.click("#profil"); p.wait_for_selector("#benimsayfa .kilitgiris")
    r.check("girişsiz Benim içeriği gizli", not p.locator("#benozet").is_visible())
    p.click("#benimsayfa .kilitgiris"); r.check("giriş düğmesi hesap penceresini açıyor", p.locator("#hesap").is_visible())
    p.locator("#hesap button", has_text="Kapat").click()
    p.evaluate("sekmeSec('ayar')"); p.wait_for_selector("#ayarsayfa .kilitgiris")
    r.check("girişsiz Ayarlar kilitli", p.locator("#ayarsayfa .bolumkutu").count() == 1 and p.locator("#ayartema").count() == 0)
    r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    r.check("sayfa hatası yok", not errors, errors)
with app(account="out", ilk=True, tutorial=True) as (p, errors, _):
    p.wait_for_selector("#dilsor[open]")
    r.check("ilk açılışta dil soruluyor", p.locator("#dilsor button").count() == 6)
    p.keyboard.press("Escape"); r.check("seçmeden geçilmiyor", p.locator("#dilsor[open]").count() == 1)
    p.locator("#dilsor button", has_text="English").click()
    r.check("seçilen dil uygulanıyor, sonra tanıtım", p.evaluate("$('dil').value=='en'&&!$('dilsor')") and p.locator("dialog[open]").count() == 1)
    p.reload(); p.wait_for_timeout(500)
    r.check("ikinci açılışta sorulmuyor, dil korunuyor", p.locator("#dilsor").count() == 0 and p.evaluate("$('dil').value") == "en")
    p.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close());sekmeSec('ayar')")
    r.check("girişsiz dil değiştirilemiyor", p.locator("#dil:visible,#ayardil").count() == 0)
    r.check("sayfa hatası yok", not errors, errors)
with app(account="in") as (p, errors, _):
    p.click("#profil"); p.wait_for_selector("#benozet")
    r.check("girişliyken Benim açık", not p.locator("#benimsayfa .girkilit").is_visible())
    import base64, struct, zlib
    def png():
        c=lambda t,d: struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d))
        return b"\x89PNG\r\n\x1a\n"+c(b"IHDR",struct.pack(">IIBBBBB",40,30,8,2,0,0,0))+c(b"IDAT",zlib.compress(b"".join(b"\x00"+b"\xaa\x33\x77"*40 for _ in range(30))))+c(b"IEND",b"")
    p.set_input_files("#bendosya", files=[{"name":"a.png","mimeType":"image/png","buffer":png()}]); p.wait_for_selector("#benavatar img")
    p.fill("#benad","Deneme Adı"); p.fill("#benhakkinda","kısa yazı"); p.locator("#benrenkler button").nth(2).click(); p.wait_for_timeout(2500)
    son=p.evaluate("yazilanlar.filter(v=>v.tercih).pop().tercih.ben")
    r.check("profil hesaba kaydediliyor", son["ad"]=="Deneme Adı" and son["hakkinda"]=="kısa yazı" and son["foto"].startswith("data:image/jpeg"))
    r.check("profil herkese açık kayda girmiyor", p.evaluate("yazilanlar.filter(v=>v.uid).every(v=>!JSON.stringify(v).includes('Deneme Adı'))"))
    r.check("üst düğmede fotoğraf", p.locator("#profil img").count()==1)
    p.set_input_files("#bendosya", files=[{"name":"b.png","mimeType":"image/png","buffer":b"bozuk"}]); p.wait_for_function("$('benuyari').textContent.length>0"); r.check("bozuk fotoğraf reddediliyor", p.locator("#benavatar img").count()==1)
    r.check("profil taşmıyor", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    if len(sys.argv)>1: p.screenshot(path=sys.argv[1], full_page=True)
    p.click("#ayarac"); r.check("girişliyken Ayarlar açık", p.locator("#ayartema").is_visible()); p.click("#profil")
    p.click("#hesapbtn"); p.locator("#hesap button", has_text="Çıkış yap").click(); p.wait_for_selector("#benimsayfa .girkilit")
    r.check("çıkışta profil cihazdan siliniyor", p.evaluate("!JSON.stringify(localStorage).includes('Deneme Adı') && !document.querySelector('#profil img')"))
    r.check("çıkış yapınca kilitleniyor", not p.locator("#benozet").is_visible())
    p.evaluate("sekmeSec('ayar')"); r.check("çıkış sonrası Ayarlar kilitli", p.locator("#ayarsayfa .kilitgiris").is_visible() and p.locator("#ayartema").count() == 0)
    r.check("sayfa hatası yok", not errors, errors)
print(f"== {r.name}: {r.n - r.fail}/{r.n} geçti"); sys.exit(1 if r.fail else 0)
