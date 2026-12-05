"""Keşif nedenleri, önbellek, tarifle playlist, liste ekleri, tam ekran çalar, profil, günlük oyun. Deezer taklit."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
import harness
r = Report("platform")
orig = harness.deezer
state = {"fail": False}
def data(path):
    if state["fail"]: return {"error": {"message": "kota"}}
    if path.startswith("/album/"): return {"genre_id": 1, "genres": {"data": [{"name": "Pop"}]}}
    return orig(path)
harness.deezer = data
prev = {i: synth(bpm=120, secs=14, seed=i) for i in range(1, 7)}
S = sys.argv[1] if len(sys.argv) > 1 else None
with app(previews=prev) as (p, err, calls):
    b = lambda t: p.locator("button:visible", has_text=t)
    p.fill("#q", "deneme"); p.press("#q", "Enter")
    p.wait_for_function("document.querySelector('#durum').textContent.startsWith('Hazır')", timeout=60000)
    t = p.locator(".neden").first.inner_text()
    r.check("öneri nedenleri ölçümden geliyor", "Benzer tempo (" in t and "Aynı tür" in t, t)
    r.check("analiz önbelleği yalnızca sayı saklıyor", p.wait_for_function("localStorage.analiz2") and p.evaluate("!localStorage.analiz2.includes('http')"))
    if S: p.screenshot(path=S + "oneri.png")
    calls.clear(); p.evaluate("Promise.all([api('chart/0/tracks?limit=7'),api('chart/0/tracks?limit=7')])"); p.evaluate("api('chart/0/tracks?limit=7')")
    r.check("API önbelleği", calls.count("/chart/0/tracks") == 1, str(calls))
    c = p.evaluate("[tarifCozumle('Hüzünlü Türkçe alternatif rock'),tarifCozumle('2000’ler yabancı pop'),tarifCozumle('Gece araba kullanırken dinlenecek şarkılar'),tarifCozumle('Yağmurlu havaya uygun sakin şarkılar'),tarifCozumle('Enerjik spor müzikleri')]")
    r.check("tarif çözümleme", c[0]["etiketler"] == ["Türkçe", "Hüzünlü", "Alternatif rock"] and "2000'lar" in c[1]["etiketler"] and "Yabancı" in c[1]["etiketler"] and "Gece sürüşü" in c[2]["etiketler"] and "Yağmurlu hava" in c[3]["etiketler"] and "Spor" in c[4]["etiketler"], str([x["etiketler"] for x in c]))
    p.evaluate("sekmeSec('pl')"); p.click("#tarifkutu summary"); p.fill("#tarifkutu textarea", "Enerjik spor müzikleri"); p.click("#tarifkutu button[type=submit]"); p.wait_for_selector(".anlasilan")
    r.check("tariften playlist", p.locator("#izgara .satirsarki").count() >= 4)
    p.evaluate("listeler=[];yeniListe('=Kötü',[1,2,3].map(i=>({id:i,title:'=Şarkı '+i,preview:'https://p.test/'+i,artist:{id:i,name:'S'+i},album:{id:i,cover_small:'',cover_medium:''}})));listeAc(listeler[0])")
    menu = lambda: p.locator(".listearac summary").click()
    menu(); p.once("dialog", lambda d: d.accept("Yaz listesi")); b("Açıklama").click()
    r.check("liste açıklaması", p.inner_text(".aciklama") == "Yaz listesi")
    menu()
    with p.expect_download() as dl: b("CSV indir").click()
    csv = Path(dl.value.path()).read_text("utf-8-sig"); r.check("CSV indirme ve formül koruması", '"\'=Şarkı 1"' in csv and "deezer.com/track/3" in csv, csv[:120])
    b("Listeyi analiz et").click(); p.wait_for_function("document.querySelector('.listeanaliz')?.textContent.includes('önizlemesinden')", timeout=60000)
    s = p.inner_text(".listeanaliz"); r.check("liste analizi", "Ortalama tempo" in s and "Pop · 3" in s, s)
    h = p.locator(".tut"); a, z = h.nth(0).bounding_box(), p.locator("#izgara .satirsarki").nth(2).bounding_box()
    h.nth(0).scroll_into_view_if_needed(); p.evaluate("document.querySelector('.satirsarki').scrollIntoView()"); p.wait_for_timeout(300)
    a, z = h.nth(0).bounding_box(), p.locator("#izgara .satirsarki").nth(1).bounding_box()
    p.mouse.move(a["x"] + 10, a["y"] + 10); p.mouse.down(); p.mouse.move(a["x"] + 10, z["y"] + z["height"] * .8, steps=8); p.mouse.up(); p.wait_for_timeout(200)
    r.check("sürükleyerek sıralama", p.evaluate("listeler[0].l.map(x=>x.id)") == [2, 1, 3], str(p.evaluate("listeler[0].l.map(x=>x.id)")))
    b("Tümünü çal").first.click(); p.wait_for_function("!$('ses').paused")
    p.click("#tamac"); p.wait_for_selector("#tamcalar[open]")
    b("Sıra").click(); r.check("tam ekran ve kuyruk", p.locator("#tamcalar .onerisatir").count() == 3)
    p.locator("#tamcalar [title='Sonraki']").click(); p.wait_for_timeout(300); r.check("sonraki şarkı", p.inner_text("#tamcalar h2") == "=Şarkı 1", p.inner_text("#tamcalar h2"))
    if S: p.screenshot(path=S + "tam.png")
    b("Kapat").click(); p.evaluate("document.activeElement.blur()"); p.keyboard.press("Space"); p.wait_for_timeout(200); r.check("klavye: boşluk duraklatır", p.evaluate("$('ses').paused"))
    p.keyboard.press("n"); p.wait_for_timeout(400); r.check("klavye: N sonraki", p.evaluate("sirada") == 2)
    p.wait_for_function("Object.keys(istatistik().t).length>0", timeout=30000)
    p.evaluate("sekmeSec('benim')"); p.click("#profilac"); s = p.inner_text(".profil")
    r.check("profil gerçek dinlemeden", "1 dinleme · 1 farklı şarkı" in s and "Pop" in s, s[:200])
    if S: p.screenshot(path=S + "profil.png")
    p.uncheck("#gecmisac"); p.evaluate("yaz('son',[{id:9}])"); r.check("geçmiş kapatılınca kaydedilmiyor", p.evaluate("oku('son').every(x=>x.id!=9)"))
    p.once("dialog", lambda d: d.accept()); b("Dinleme verilerimi sil").click(); r.check("veri silme listelere dokunmuyor", p.evaluate("Object.keys(istatistik().s).length==0&&listeler.length==1"))
    p.evaluate("oyunMenu()"); b("Günlük meydan okuma").click(); p.wait_for_selector(".oyun .sik")
    for i in range(5): p.locator(".oyun .sik").first.click(); p.locator(".oyun button.ana:visible").click()
    r.check("günlük meydan okuma tek hak", "Bugünkü sonuç" in p.inner_text("#izgara"))
    state["fail"] = True; p.evaluate("sekmeSec('ara');ara('yepyeni')"); p.wait_for_selector(".hatakutu")
    state["fail"] = False; b("Tekrar dene").click(); p.wait_for_function("!document.querySelector('.hatakutu')&&document.querySelectorAll('#izgara .k').length>0")
    r.check("hata ekranı ve tekrar dene", True)
    p.select_option("#dil", "en", force=True); p.evaluate("sekmeSec('kesfet');oyunMenu()"); p.wait_for_timeout(200)
    r.check("İngilizce", "Daily challenge" in p.inner_text(".oyun"))
    p.set_viewport_size({"width": 360, "height": 740}); r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
with app(viewport=(1366, 820), sw="allow") as (p, err, calls):
    p.evaluate("navigator.serviceWorker.ready"); p.wait_for_timeout(500)
    if S: p.screenshot(path=S + "pc.png")
    r.check("masaüstü açılış hatasız", not err, "; ".join(err[:3]))
r.done()
