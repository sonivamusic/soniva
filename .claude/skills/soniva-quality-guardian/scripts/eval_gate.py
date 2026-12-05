#!/usr/bin/env python3
"""Benim sayfası giriş kilidi (sahte Firebase)."""
import sys
from harness import app, Report
r = Report("giriş kilidi")
with app(account="out") as (p, errors, _):
    p.click("#profil"); p.wait_for_selector("#bengiris")
    r.check("girişsiz Benim içeriği gizli", not p.locator("#benozet").is_visible())
    p.click("#bengiris"); r.check("giriş düğmesi hesap penceresini açıyor", p.locator("#hesap").is_visible())
    p.locator("#hesap button", has_text="Kapat").click()
    p.click("#kilitayar"); r.check("Ayarlar girişsiz açılıyor", p.locator("#ayarsayfa").is_visible())
    r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    r.check("sayfa hatası yok", not errors, errors)
with app(account="in") as (p, errors, _):
    p.click("#profil"); p.wait_for_selector("#benozet")
    r.check("girişliyken Benim açık", not p.locator("#benkilit").is_visible())
    p.evaluate("sahteCikis()"); p.wait_for_selector("#benkilit")
    r.check("çıkış yapınca kilitleniyor", not p.locator("#benozet").is_visible())
    r.check("sayfa hatası yok", not errors, errors)
print(f"== {r.name}: {r.n - r.fail}/{r.n} geçti"); sys.exit(1 if r.fail else 0)
