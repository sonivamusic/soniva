import sys, json, re, subprocess, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
"""Uçtan uca regresyon: arama, benzerlik, favori, geçmiş, playlist, paylaşım, yedek, dil, görünüm."""
r = Report("regresyon")
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None
LS = "k=>JSON.parse(localStorage.getItem(k)||'[]')"
def overflow(p): return p.evaluate("document.documentElement.scrollWidth - window.innerWidth")
with app() as (p, err, calls):
    p.fill("#q", "deneme"); p.press("#q", "Enter")
    p.wait_for_function("document.querySelectorAll('.ayrinti').length>=5", timeout=90000)
    p.wait_for_function("document.querySelector('#ilerleme').hidden", timeout=90000)
    r.check("arama ve benzer şarkı analizi", p.locator("#izgara .k").count() >= 6, p.inner_text("#durum"))
    r.check("arama geçmişi kaydı", p.evaluate(LS, "gec") == ["deneme"])
    p.locator('#izgara [title="Favori"]').nth(1).click()
    fav = p.evaluate(LS, "fav"); r.check("favoriye ekleme", len(fav) == 1)
    r.check("favori tıklaması sonuçları silmiyor", p.locator("#izgara .k").count() >= 6)
    p.locator('#izgara .daha').nth(1).click(); p.locator('#sarkimenu button', has_text="Listeye ekle").click()
    p.once("dialog", lambda d: d.accept("Test listesi")); p.locator("dialog button", has_text="Yeni liste").click()
    l = p.evaluate(LS, "listeler"); r.check("playlist oluşturma ve şarkı ekleme", len(l) == 1 and len(l[0]["l"]) == 1)
    p.locator('#izgara [title="Dinle"]').first.click(); p.wait_for_timeout(1200)
    r.check("son dinlenenler kaydı", len(p.evaluate(LS, "son")) >= 1)
    p.reload()
    r.check("yenilemeden sonra veriler korunuyor", p.evaluate(LS, "fav") == fav and p.evaluate(LS, "listeler") == l)
    p.evaluate("SONIVA_AKTARIM.spotifyClientId=SONIVA_AKTARIM.youtubeClientId=''")  # yedek (kimliksiz) aktarım yolu
    p.click("#s-pl"); p.click("#plbtn"); p.locator(".satirk button", has_text="Aç").click()
    r.check("playlist açma", p.locator("#izgara .k").count() == 1)
    for ad, yol in (("Spotify'a aktar", "freetext-to-spotify"), ("YouTube Music'e aktar", "freetext-to-youtube-music")):
        p.locator("#izgara .plust button", has_text=ad).click()
        href = p.locator("#izgara .aktar a").get_attribute("href")
        r.check(f"aktarım: {ad}", href.endswith(yol) and l[0]["l"][0]["title"] in p.input_value("#izgara .aktar textarea"), href)
    r.check("üstte tema ve dil seçimi yok", not p.locator("#dil").is_visible() and not p.locator("#dilkutu select:visible").count())
    p.select_option("#dil", "en", force=True); p.wait_for_timeout(150)
    r.check("YouTube Music metinleri çevriliyor", "choose YouTube Music" in p.inner_text("#izgara .aktar") and p.locator("button", has_text="Export to YouTube Music").count() == 1)
    p.set_viewport_size({"width": 360, "height": 740}); r.check("aktarım paneli mobilde taşmıyor", overflow(p) <= 1)
    p.screenshot(path="/tmp/aktar.png"); p.select_option("#dil", "tr", force=True); p.set_viewport_size({"width": 390, "height": 844})
    p.click("#profil")
    p.locator("#benimsayfa summary", has_text="Diğer").click()
    with p.expect_download() as dl: p.locator("#benimsayfa button", has_text="Yedekle").click()
    y = json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    r.check("yedek dosyası", y.get("soniva") == 1 and len(y["fav"]) == 1 and len(y["listeler"]) == 1)
    p.evaluate("location.hash='liste='+kodla({a:'Paylaşılan',t:[1,2]})")
    p.wait_for_function("document.querySelectorAll('#izgara .k').length==2", timeout=15000)
    r.check("paylaşım linki açılıyor", "Paylaşılan" in p.inner_text("#durum"))
    r.check("paylaşılan liste kendiliğinden kaydedilmiyor", p.evaluate(LS, "listeler") == l)
    for d in ["en", "de", "fr", "es", "ar", "tr"]:
        p.select_option("#dil", d, force=True); p.wait_for_timeout(150)
        r.check(f"dil {d}: görünüm taşmıyor", overflow(p) <= 1, str(overflow(p)))
    missing = p.evaluate("""()=>{const all=new Set(DILLER.flatMap(d=>Object.keys(SOZ[d])));
      return [...all].flatMap(k=>DILLER.filter(d=>!SOZ[d][k]).map(d=>d+':'+k))}""")
    r.check("her çeviri anahtarı 5 dilde var", not missing, ", ".join(missing[:8]))
    bad = p.evaluate("KALIP.filter(k=>k[1].length!==DILLER.length).length"); r.check("değişkenli çeviriler 5 dilde", bad == 0)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
for name, vp in [("mobil", (360, 740)), ("masaustu", (1280, 800))]:
    with app(viewport=vp) as (p, err, calls):
        for tab, yan in [("s-ara", "Ana Sayfa"), ("s-kesfet", "Keşfet"), ("s-pl", "Playlist")]:
            p.click("#" + tab) if name == "mobil" else p.locator("#yan nav button", has_text=yan).click(); p.wait_for_timeout(200)
            r.check(f"{name} {tab}: yatay taşma yok", overflow(p) <= 1)
            if shots: shots.mkdir(parents=True, exist_ok=True); p.screenshot(path=str(shots / f"{name}-{tab}.png"))
        r.check(f"{name}: sayfa hatası yok", not err, "; ".join(err[:3]))
with app(viewport=(1440, 900)) as (p, err, calls):
    r.check("bilgisayarda sol menü", p.locator("#yan").is_visible())
    for ad, sec in [("Keşfet", "#kesfet"), ("Playlist", "#plsayfa"), ("Ana Sayfa", "#arasayfa")]:
        p.locator("#yan nav button", has_text=ad).click(); r.check(f"yan menü: {ad}", p.locator(sec).is_visible())
    r.check("bilgisayarda tek Playlist girişi", p.locator("button:visible", has_text="Playlist").evaluate_all("l=>l.filter(b=>b.textContent.trim().replace('🎧','').trim()=='Playlist').length") == 1 and p.locator("#yan nav button").count() == 4)
    p.locator("#yan nav button", has_text="Ayarlar").click(); r.check("yan menü: Ayarlar sayfası", p.locator("#ayarsayfa").is_visible() and p.locator("#ayarsayfa .bolumkutu").count() == 5)
    p.select_option("#ayartema", "mavi"); r.check("ayarlardan tema", p.evaluate("tema.value") == "mavi"); p.select_option("#ayartema", "mor")
    p.select_option("#ayarmod", "beat"); p.uncheck("#ayartur"); r.check("ayarlardan benzerlik", p.evaluate("$('mod').value=='beat'&&!$('tur').checked"))
    p.uncheck("#ayargecmis"); r.check("ayarlardan geçmiş kapatma", p.evaluate("gecmisKapali()")); p.check("#ayargecmis")
    p.evaluate("fav=[{id:1}];yaz('fav',fav);yaz('gec',['a'])"); p.once("dialog", lambda d: d.accept()); p.locator("#ayarsayfa button", has_text="Arama geçmişini sil").click(); r.check("arama geçmişi silme favoriye dokunmuyor", p.evaluate("oku('gec').length==0&&oku('fav').length==1"))
    with p.expect_download(): p.locator("#ayarsayfa button", has_text="Yedekle").click()
    p.select_option("#ayardil", "en"); p.wait_for_timeout(200); r.check("ayarlar İngilizce", "Privacy and data" in p.inner_text("#ayarsayfa") and p.evaluate("$('dil').value") == "en"); p.select_option("#ayardil", "tr")
    p.locator("#yan nav button", has_text="Ana Sayfa").click(); r.check("ayarlar sayfası kapanıyor", not p.locator("#ayarsayfa").is_visible()); p.click("#profil"); p.click("#ayarac"); r.check("Benim sayfasından ayarlar", p.locator("#ayarsayfa").is_visible()); p.locator("#yan nav button", has_text="Ayarlar").click()
    p.click("#acikkoyu"); a = p.evaluate("document.documentElement.dataset.tema"); p.click("#acikkoyu")
    r.check("açık/koyu düğmesi", a == "acik" and p.evaluate("tema.value") == "mor")
    p.select_option("#dil", "ar", force=True); p.wait_for_timeout(200); r.check("Arapça yan menü taşmıyor", overflow(p) <= 1 and p.locator("#yan").bounding_box()["x"] > 700); p.select_option("#dil", "tr", force=True)
    p.click("#profil"); r.check("profil düğmesi Benim sayfasını açıyor", p.locator("#benimsayfa #benozet").is_visible() and not p.locator("#kesfet").is_visible())
    p.locator("#yan nav button", has_text="Keşfet").click(); r.check("Keşfet'te Benim yok", p.locator("#kesfet").is_visible() and not p.locator("#benozet").is_visible() and p.locator("#kesfet #benozet").count() == 0); r.check("sayfa hatası yok (menü)", not err, str(err[:2]))
with app(viewport=(390, 844)) as (p, err, calls):
    r.check("telefonda sol menü gizli", not p.locator("#yan").is_visible())
with app(tutorial=True) as (p, err, calls):
    r.check("ilk açılışta tanıtım", p.locator("#tanitim").is_visible())
r.done()
