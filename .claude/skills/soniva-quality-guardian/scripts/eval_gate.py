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
    p.click("#ayarac"); r.check("girişliyken Ayarlar açık", p.locator("#ayartema").is_visible()); p.click("#profil")
    p.evaluate("sahteCikis()"); p.wait_for_selector("#benimsayfa .girkilit")
    r.check("çıkış yapınca kilitleniyor", not p.locator("#benozet").is_visible())
    p.evaluate("sekmeSec('ayar')"); r.check("çıkış sonrası Ayarlar kilitli", p.locator("#ayarsayfa .kilitgiris").is_visible() and p.locator("#ayartema").count() == 0)
    r.check("sayfa hatası yok", not errors, errors)
print(f"== {r.name}: {r.n - r.fail}/{r.n} geçti"); sys.exit(1 if r.fail else 0)
