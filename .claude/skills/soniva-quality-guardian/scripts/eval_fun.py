"""Karaoke, iki şarkının ortası, benzerlik ayarı, paylaşım kartı, arkadaş yarışı. Dış servisler taklit."""
import sys, json, base64
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
import harness
r = Report("yeni eğlence özellikleri")
orig = harness.deezer
def data(path):
    if path.startswith("/chart"): return {"data": [harness.track(i) for i in range(1, 9)]}
    return orig(path)
harness.deezer = data
prev = {i: synth(bpm=120 if i < 5 else 90, secs=12, seed=i) for i in range(1, 9)}
def lrc(route):
    route.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps([{"trackName": "Şarkı 1", "artistName": "Sanatçı 1", "plainLyrics": "deneme a\ndeneme b\ndeneme c", "syncedLyrics": "[00:50.00] deneme a\n[00:52.00] deneme b\n[00:54.00] deneme c"}]))
S = sys.argv[1] if len(sys.argv) > 1 else None
with app(previews=prev) as (p, err, calls):
    p.context.route("https://lrclib.net/**", lrc)
    b = lambda t: p.locator("button:visible", has_text=t)
    p.evaluate("sozAc({id:1,title:'Şarkı 1',preview:'https://p.test/1',artist:{id:101,name:'Sanatçı 1'},album:{id:201}})")
    b("Karaoke").click(); b("deneme a").click(); p.wait_for_function("window.calanSarki&&!$('ses').paused"); p.wait_for_timeout(300)
    b("deneme a").click(); p.wait_for_selector(".ksatir.simdi")
    first = p.inner_text(".ksatir.simdi"); p.wait_for_function("document.querySelector('.ksatir.simdi').textContent=='deneme b'", timeout=8000)
    r.check("karaoke dokunuşla hizalanıp ilerliyor", first == "deneme a")
    if S: p.screenshot(path=S + "karaoke.png")
    b("Karaoke").click(); r.check("düz söze dönüş", p.locator("#sozpencere pre").count() == 1); p.locator("#sozpencere .sozust button").click()
    p.fill("#q", "x"); p.press("#q", "Enter"); p.wait_for_function("$('durum').textContent.startsWith('Hazır')", timeout=60000)
    r.check("ayar varsayılan olarak gizli", not p.locator("#agirlikkutu").is_visible())
    p.click("#ayarbtn"); p.select_option("#mod", "ozel")
    p.evaluate("for(const i of document.querySelectorAll('#agirlikkutu input')){i.value=i.dataset.k=='tini'?100:0;i.dispatchEvent(new Event('input'))}")
    r.check("benzerlik ayarı sıralamayı belirliyor", p.evaluate("$('mod').value=='ozel'&&sonuc.every(x=>Math.abs(x.s.ozel-x.s.tini)<1e-9)") and p.evaluate("oku('agirlik').tini") == 100)
    if S: p.screenshot(path=S + "ayar.png")
    p.evaluate("sekmeSec('kesfet')"); r.check("ayar yalnızca Ara sayfasında", not p.locator("#agirlikkutu").is_visible())
    p.evaluate("sekmeSec('ara')"); k = p.locator("#izgara .k").nth(1); r.check("karttaki yüzde satırı gizli", not k.locator(".ayrinti").is_visible())
    k.locator(".daha").click(); m = p.inner_text("#sarkimenu")
    r.check("şarkı menüsü yazılı seçeneklerle", all(x in m for x in ("Listeye ekle", "Sözler", "Paylaş", "Spotify'da aç", "Beğendim", "Beat %")), m)
    if S: p.screenshot(path=S + "menu.png")
    b("Beğendim").click(); p.wait_for_selector("#sarkimenu", state="detached", timeout=5000); r.check("menüden beğenme çalışıyor", p.evaluate("sevdi.length") == 1 and p.locator("#sarkimenu").count() == 0)
    p.evaluate("sekmeSec('kesfet');populer()"); p.wait_for_selector("#izgara .k"); p.evaluate("plGoster('d',[1,2].map(i=>({id:i,title:'Ş'+i,preview:'x',artist:{id:i,name:'S'},album:{id:i}})))")
    p.evaluate("sekmeSec('pl')") if False else None
    r.check("hazır listede az düğme", p.locator("#izgara>.plust:not(.aktarsatir)>button").count() == 2)
    p.evaluate("sekmeSec('kesfet');oyunMenu()"); p.wait_for_timeout(200)
    if S: p.screenshot(path=S + "oyunmenu.png")
    p.click("#ortadugme")
    for i in range(2):
        f = p.locator(".orta form").nth(i); f.locator("input").fill("a"); f.locator("button").click()
        p.locator(".orta .onerilist").nth(i).locator("button").nth(i).click()
    b("Ortasını bul").click(); p.wait_for_function("$('durum').textContent=='İki şarkıya da uyanlar'", timeout=60000)
    t = p.inner_text("#izgara"); ids = p.evaluate("[...document.querySelectorAll('#izgara .k b')].map(e=>e.textContent)")
    r.check("iki şarkının ortası", "İkisine uyum %" in t and "Şarkı 1" not in ids and "Şarkı 2" not in ids and len(ids) >= 3, str(ids))
    p.evaluate("sekmeSec('pl');listeler=[];yeniListe('Çok uzun bir liste adı '.repeat(4),[1,2,3].map(i=>({id:i,title:'Şarkı '+i,preview:'x',artist:{id:i,name:'S'+i},album:{id:i}})));listeAc(listeler[0])")
    p.click(".listearac summary"); b("Paylaşım kartı").click(); p.wait_for_selector("#kartpencere img")
    if S: p.screenshot(path=S + "kart.png")
    with p.expect_download() as dl: b("Paylaş veya indir").click()
    r.check("paylaşım kartı PNG", Path(dl.value.path()).read_bytes()[:4] == b"\x89PNG")
    b("Kapat").click()
    p.evaluate("navigator.share=undefined;navigator.clipboard.writeText=async t=>{window.link=t};sekmeSec('kesfet');oyunMenu()"); b("Arkadaşınla yarış").click(); r.check("yarış açıklaması", "Nasıl oynanır" in p.inner_text("#izgara")); b("Başla").click()
    def play():
        seen = []
        for n in range(8):
            p.wait_for_selector(".oyun .sik:enabled"); i = p.evaluate("Number(oyunSes.src.split('/').pop())"); seen.append((i, p.locator(".oyun .sik").all_inner_texts()))
            p.locator(".oyun .sik", has_text=f"Şarkı {i} ·").click(); p.locator(".oyun button.ana:visible").click()
        return seen
    a = play(); b("Yarış linkini gönder").click(); p.wait_for_function("window.link")
    link = p.evaluate("window.link"); p.evaluate("h=>location.hash=h", link.split("#")[1]); p.wait_for_selector("#izgara button.ana")
    r.check("linkten açılınca gönderenin skoru", "8/8" in p.inner_text("#izgara"))
    b("▶ Çal").last.click() if False else p.locator("#izgara .oyun button.ana").click()
    c = play(); r.check("iki oyuncu aynı soruları aynı sırayla görüyor", a == c); r.check("sonuç karşılaştırması ve geri gönderme", "Berabere" in p.inner_text("#izgara") and "Sonucu arkadaşına gönder" in p.inner_text("#izgara"))
    for bad in ["abc", base64.urlsafe_b64encode(b'{"i":[1,2,3,4],"s":99}').decode().rstrip("=")]:
        p.evaluate("h=>location.hash=h", "yaris=" + bad); p.wait_for_timeout(200); r.check("bozuk link reddediliyor", "Geçersiz" in p.inner_text("#durum"))
    p.select_option("#dil", "en", force=True); p.evaluate("oyunMenu()"); p.wait_for_timeout(200); r.check("İngilizce", "Challenge a friend" in p.inner_text(".oyun"))
    p.set_viewport_size({"width": 360, "height": 740}); r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
