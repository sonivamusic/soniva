"""Keşfet 'Benim' bölümü: sayılar, favoriler/son ekranı, sanatçılar, rekorlar. Deezer taklit."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
r = Report("benim bölümü")
with app() as (p, err, calls):
    p.evaluate("sekmeSec('kesfet')")
    n = lambda: p.locator(".sayikutu b").all_inner_texts()
    r.check("boş durumda sayılar sıfır", n() == ["0", "0", "0"], str(n()))
    p.evaluate("const t=i=>({id:i,title:'Şarkı '+i,preview:'https://p.test/'+i,artist:{id:i,name:'Sanatçı '+(i%2)},album:{id:i,cover_small:'',cover_medium:''}});fav=[t(1),t(2),t(3)];yaz('fav',fav);yaz('son',[t(4)]);yaz('rekor_kapak',7);yaz('rekor_puan',900)")
    p.wait_for_timeout(100)
    s = p.inner_text("#benozet")
    r.check("sayılar kendiliğinden güncelleniyor", n() == ["3", "0", "1"], str(n()))
    r.check("sanatçılar ve rekorlar", "Sanatçı 1" in s and "En yüksek skor: 7" in s and "En yüksek puan: 900" in s, s)
    p.locator(".sayikutu").first.click(); r.check("favoriler ekranı", p.locator("#izgara .satirsarki").count() == 3)
    p.fill("[aria-label='Listede ara']", "Şarkı 2"); r.check("favorilerde arama", p.locator("#izgara .satirsarki:visible").count() == 1)
    p.locator("#izgara button", has_text="Liste olarak").click(); p.wait_for_timeout(100)
    r.check("favoriler listeye kaydediliyor", p.evaluate("listeler.length==1&&listeler[0].l.length==3&&fav.length==3") and n()[1] == "1")
    p.locator(".sayikutu").nth(2).click(); p.once("dialog", lambda d: d.accept()); p.locator("#izgara button", has_text="Geçmişi temizle").click(); p.wait_for_timeout(100)
    r.check("geçmiş temizleme favorilere dokunmuyor", p.evaluate("oku('son').length==0&&fav.length==3") and n()[2] == "0")
    p.set_viewport_size({"width": 360, "height": 740}); r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1)
    if len(sys.argv) > 1: p.set_viewport_size({"width": 390, "height": 844}); p.locator("#benozet").evaluate("e=>e.closest('.bolumkutu').scrollIntoView()"); p.wait_for_timeout(900); p.screenshot(path=sys.argv[1])
    p.select_option("#dil", "en"); p.wait_for_timeout(200); s = p.inner_text("#benozet")
    r.check("İngilizce", "Your artists" in s and "Favourites" in s and "Best points: 900" in s, s)
    p.locator("#benozet .satir button").first.click(); p.wait_for_timeout(500)
    r.check("sanatçıya dokununca arama", p.input_value("#q").startswith("Sanatçı") and p.locator("#arasayfa").is_visible())
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
