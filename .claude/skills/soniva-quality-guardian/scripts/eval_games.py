"""Oyun modları: puan, canlar, kısa dinleme, kapak, sonuç ekranı, rekorlar, çeviri. Deezer taklit."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
import harness
r = Report("oyunlar")
orig = harness.deezer
def data(path):
    if path.startswith("/chart") or path.startswith("/playlist/"):
        return {"data": [dict(harness.track(i), album={"id": i, "cover_medium": SITE + "icon-192.png"}) for i in range(1, 13)]}
    return orig(path)
harness.deezer = data
prev = {i: synth(secs=12, seed=i) for i in range(1, 13)}
def start(p, ad):
    p.evaluate("sekmeSec('kesfet');oyunMenu()"); p.locator(".oyun button", has_text=ad).click(); p.wait_for_selector(".oyun .sik")
def answer(p, right=True):
    # doğru şarkı: çalan önizlemenin kimliği ya da kapak sorusunda tüm şıklar denenerek bulunamayacağı için ses kimliği
    i = p.evaluate("Number(oyunSes.src.split('/').pop())")
    s = p.locator(".oyun .sik")
    for n in range(4):
        if s.nth(n).inner_text().startswith(f"Şarkı {i} ·") == right: s.nth(n).click(); return
with app(previews=prev) as (p, err, calls):
    start(p, "Şarkıyı tahmin et")
    for n in range(10):
        answer(p); p.locator(".oyun button.ana").click()
    t = p.inner_text("#izgara")
    r.check("10 soruluk tur ve sonuç ekranı", "10 / 10" in t and "En uzun seri: 10" in t and "Yeni rekor" in t, t[:200])
    r.check("rekorlar kaydediliyor", p.evaluate("[oku('rekor_klasik'),oku('rekor_puan')]")[0] == 10 and p.evaluate("Number(oku('rekor_puan'))") > 1000)
    start(p, "Üç can")
    for n in range(3):
        answer(p, False); p.locator(".oyun button.ana").click()
    t = p.inner_text("#izgara"); r.check("üç yanlışta oyun bitiyor, kaçırılanlar listeleniyor", "0 / 3" in t and "Kaçırdığın şarkılar" in t and p.locator("#izgara .k:not(.oyun)").count() == 3, t[:150])
    start(p, "İlk saniyeler"); p.locator(".oyun button", has_text="2 saniye").click(); p.wait_for_timeout(2600)
    r.check("kısa dinleme 2 saniyede duruyor", p.evaluate("oyunSes.paused && oyunSes.currentTime<3"))
    p.locator(".oyun button", has_text="Biraz daha").click(); r.check("biraz daha 5 saniye", p.locator(".oyun button", has_text="5 saniye").count() == 1)
    start(p, "Kapaktan"); r.check("kapak bulanık ve sessiz", p.locator(".oyun img.bulanik").count() == 1 and p.evaluate("oyunSes.paused"))
    p.locator(".oyun .sik").first.click(); r.check("cevaptan sonra kapak netleşiyor", p.locator(".oyun img.bulanik").count() == 0 and p.locator(".oyun .dogru").count() == 1)
    p.evaluate("oyunMenu()"); p.select_option("#oyuntur", "trap"); calls.clear(); p.locator(".oyun button", has_text="Sanatçıyı").click(); p.wait_for_selector(".oyun .sik")
    r.check("müzik türü seçimi", "/search/playlist" in calls and "/playlist/1/tracks" in calls, str(calls))
    p.evaluate("oyunMenu()"); p.select_option("#oyuntur", "fav"); p.locator(".oyun button", has_text="Şarkıyı").click(); p.wait_for_timeout(300)
    r.check("favori yetersizse uyarı", "en az 4" in p.inner_text("#durum"))
    p.evaluate("oyunMenu()"); p.select_option("#oyuntur", "pop"); p.check("#sureli"); p.locator(".oyun button", has_text="Şarkıyı").click(); p.wait_for_selector(".oyun .sik")
    answer(p); p.wait_for_timeout(1100); r.check("süreli modda kendiliğinden sonraki soru", p.locator(".oyun .dogru").count() == 0 and "1 / 1" in p.inner_text("#izgara"))
    p.select_option("#dil", "en", force=True); p.evaluate("oyunMenu()"); p.wait_for_timeout(200); t = p.inner_text(".oyun")
    r.check("oyun menüsü İngilizce", "Three lives" in t and "Guess the cover" in t and "Turkish rap" in p.locator("#oyuntur").text_content(), t[:200])
    p.set_viewport_size({"width": 360, "height": 740}); r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1)
    if len(sys.argv) > 1: p.screenshot(path=sys.argv[1])
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
