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
with app(account="in") as (p, errors, _):
    p.click("#profil"); p.wait_for_selector("#benozet")
    r.check("girişliyken Benim açık", not p.locator("#benimsayfa .girkilit").is_visible())
    p.click("#ayarac"); r.check("girişliyken Ayarlar açık", p.locator("#ayartema").is_visible()); p.click("#profil")
    p.evaluate("sahteCikis()"); p.wait_for_selector("#benimsayfa .girkilit")
    r.check("çıkış yapınca kilitleniyor", not p.locator("#benozet").is_visible())
    p.evaluate("sekmeSec('ayar')"); r.check("çıkış sonrası Ayarlar kilitli", p.locator("#ayarsayfa .kilitgiris").is_visible() and p.locator("#ayartema").count() == 0)
    r.check("sayfa hatası yok", not errors, errors)
print(f"== {r.name}: {r.n - r.fail}/{r.n} geçti"); sys.exit(1 if r.fail else 0)
