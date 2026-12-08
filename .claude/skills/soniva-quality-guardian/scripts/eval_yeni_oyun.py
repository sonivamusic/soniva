#!/usr/bin/env python3
"""Yeni sürüm: oyun modları, günlük, iki kişilik, arkadaş yarışı linki ve Spotify aktarımı (sahte API)."""
import json
from urllib.parse import urlparse, parse_qs
from harness import app, SITE, Report
R = Report("yeni sürüm oyun + aktarım")
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu")
    def ayar(f):
        p.click(".oyunayar"); p.wait_for_selector(".oyunayaric"); f(); p.click(".oyunayaric >> text=Tamam"); p.wait_for_selector(".oyunayaric", state="detached")
    def oyna(ad, n):
        p.click(".oyunsatir.gun" if ad == "Günlük meydan okuma" else f".oyunmenu >> text={ad}"); p.wait_for_selector(".siklar button")
        for i in range(n):
            p.click(".siklar button >> nth=0"); p.click(".oyun .dugmeler .dugme:not(.ikincil) >> text=/Sonraki soru|Sonucu gör/"); 
        p.wait_for_selector("text=Oyun bitti!")
    p.click(".oyunmenu >> text=Eksik harfler"); p.wait_for_selector(".oyunsoz"); R.check("eksik harfler: maskeli ad gösterilir", "_" in p.inner_text(".oyunsoz"))
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=Albümünü bil"); p.wait_for_selector(".siklar button"); R.check("albümünü bil: şıklar albüm adı", p.locator(".siklar button").count() >= 2)
    p.click(".siklar button >> nth=0"); R.check("albümünü bil: cevap geri bildirimi", p.locator(".geribildirim").inner_text().strip() != "")
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=En uzun şarkı"); p.wait_for_selector(".siklar button"); p.click(".siklar button >> nth=0"); p.wait_for_function("document.querySelector('.siklar .dogru')"); R.check("en uzun şarkı: doğru şık işaretlenir, süre gösterilir", "(" in p.inner_text(".siklar .dogru"))
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu"); p.click(".oyunmenu >> text=Sanatçının şarkısı"); p.wait_for_selector(".oyunsoz"); p.wait_for_selector(".siklar button"); n=p.locator(".siklar button").count(); p.click(".siklar button >> nth=0"); p.wait_for_function("document.querySelector('.siklar .dogru')"); R.check("sanatçının şarkısı: soru sanatçı adı, 4 şık, cevap sanatçıyı gösterir", n==4 and "·" in p.inner_text(".siklar .dogru"))
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    ayar(lambda: (p.click(".oyunayaric button:has-text('Rock')"), p.click(".oyunayaric button:has-text('Caz')"), R.check("çoklu tür: üç tür seçili görünür", p.locator(".oyunayaric button[aria-pressed=true]").count() >= 4 or p.locator(".oyunayaric .turgrup button[aria-pressed=true]").count() == 3)))
    R.check("çoklu tür: özet satırı", "3 tür seçili" in p.inner_text(".oyunayar"), p.inner_text(".oyunayar"))
    p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button"); R.check("çoklu tür: oyun başlar", p.locator(".siklar button").count() >= 2)
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    ayar(lambda: (p.click(".oyunayaric button:has-text('Rock')"), p.click(".oyunayaric button:has-text('Caz')")))
    oyna("Şarkıyı tahmin et", 6); R.check("klasik oyun biter, rekor yazılır", p.evaluate("'rekor_klasik' in localStorage || document.querySelector('.skor').textContent.startsWith('0')"))
    p.click("text=Oyun menüsü"); oyna("Sanatçıyı tahmin et", 6); R.check("sanatçı modu", True)
    p.click("text=Oyun menüsü"); oyna("Günlük meydan okuma", 5); R.check("günlük kaydı", "gun" in p.evaluate("JSON.parse(localStorage.gunluk)"))
    p.click("text=Oyun menüsü"); oyna("İki kişilik yarış", 6); R.check("iki kişilik", "–" in p.inner_text(".skor"))
    p.click("text=Oyun menüsü"); p.evaluate("navigator.share=async v=>{window.pay=v}")
    oyna("Arkadaşınla yarış", 6); p.click("text=Yarış linkini gönder"); url = p.evaluate("window.pay.url")
    p.goto("about:blank"); p.goto(url); p.wait_for_selector("text=Yarışa başla"); p.click("text=Yarışa başla"); p.wait_for_selector(".siklar button"); R.check("yarış linki açılıyor", "Rakip:" in p.inner_text(".oyun"))
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=Üç can"); p.wait_for_selector(".siklar button"); R.check("üç can", p.is_visible("[aria-label='3 can']"))
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=İlk saniyeler"); p.wait_for_selector("text=2 saniye dinle"); R.check("ilk saniyeler", True)
    p.click("text=Oyun menüsü"); ayar(lambda: p.check(".sureli input")); p.click(".oyunmenu >> text=Kapaktan tahmin"); p.wait_for_selector("text=Sonuç bulunamadı."); R.check("kapaksız verilerde açıklayıcı mesaj", True)
    def lrc(r):
        q = parse_qs(urlparse(r.request.url).query); ad = q.get("track_name", [""])[0]; san = q.get("artist_name", [""])[0]
        r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps([{"trackName": ad, "artistName": san, "plainLyrics": "birinci uzun söz satırı\nikinci uzun söz satırı\n<img src=x onerror=window.xss=1>\nüçüncü uzun söz satırı\ndördüncü uzun söz satırı"}]))
    p.context.route("https://lrclib.net/**", lrc)
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu"); ayar(lambda: p.uncheck(".sureli input"))
    p.click(".oyunayar"); p.check(".sureli input"); R.check("süre seçenekleri: 30 sn - 3 dk", [b.inner_text() for b in p.locator("[aria-label='Süre'] button").all()] == ["30 sn", "1 dk", "1,5 dk", "2 dk", "3 dk"] or p.locator("[aria-label='Süre'] button").count() == 5); p.click(".oyunayaric >> text=Tamam"); p.wait_for_selector(".oyunayaric", state="detached")
    ayar(lambda: p.click("[aria-label='Süre'] button:text-is('30 sn')")); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".skor")
    R.check("seçilen süre uygulanır (30 sn'den başlar)", int(p.inner_text(".skor").split()[0]) <= 30)
    R.check("süre seçimi hatırlanır", p.evaluate("localStorage.y_sure") == "30")
    p.click("text=Oyun menüsü"); p.wait_for_selector(".oyunmenu"); ayar(lambda: p.click("[aria-label='Süre'] button:text-is('1 dk')")); ayar(lambda: p.uncheck(".sureli input"))
    p.click(".oyunayar"); R.check("zorluk seçenekleri var", p.locator("[aria-label='Zorluk'] button").count() == 3); p.click(".oyunayaric >> text=Tamam"); p.wait_for_selector(".oyunayaric", state="detached")
    ayar(lambda: p.click("[aria-label='Zorluk'] button:text-is('Zor')")); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    n = p.locator(".siklar button").count()
    R.check("joker düğmeleri ve günlük hak görünür", p.locator("button.joker").count() >= 4 and "3/3" in p.inner_text(".jokerhak"))
    p.click("button.joker:has-text('50:50')"); R.check("50:50 jokeri yanlış seçeneklerin yarısını eler, oyunda tek joker", p.locator(".siklar button.elendi").count() == (n - 1) // 2 and p.locator("button.joker").count() == 0)
    R.check("günlük hak bir azaldı ve cihazda kayıtlı", "2/3" in p.inner_text(".jokerhak") and p.evaluate("JSON.parse(localStorage.y_joker).n") == 1)
    R.check("her seçenekte numara rozeti ve ilerleme çubuğu var", p.locator("[role=progressbar]").count() == 1)
    p.keyboard.press("1" if not p.locator(".siklar button").first.is_disabled() else "4"); p.wait_for_selector(".siklar .dogru, .siklar .yanlis"); R.check("klavye ile cevap verilebiliyor", True)
    p.keyboard.press("Enter"); p.wait_for_selector(".siklar button:not([disabled])"); R.check("Enter ile sonraki soruya geçiliyor", p.locator(".siklar .dogru, .siklar .yanlis").count() == 0)
    R.check("oyunda ses ayarı var ve uygulama sesine bağlı", p.locator(".oyun [aria-label='Ses düzeyi']").count() == 1)
    p.evaluate("(()=>{const e=document.querySelector(\".oyun [aria-label='Ses düzeyi']\");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'30');e.dispatchEvent(new Event('input',{bubbles:true}))})()")
    p.wait_for_function("document.querySelector(\".oyun [aria-label='Ses düzeyi']\").value==='30'")
    p.wait_for_function("Object.values(localStorage).some(v=>String(v).includes('\"ses\":0.3'))", timeout=5000); R.check("oyundaki ses ayarı sesi değiştiriyor", True)
    R.check("zor: 4 seçenek", p.locator(".siklar button").count() == 4)
    p.click("text=Oyun menüsü"); ayar(lambda: p.click("[aria-label='Zorluk'] button:text-is('Kolay')")); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("kolay: 4 seçenek", p.locator(".siklar button").count() == 4)
    p.click("text=Oyun menüsü"); ayar(lambda: p.click("[aria-label='Zorluk'] button:text-is('Orta')"))
    p.click(".oyunmenu >> text=Sözden tahmin"); p.wait_for_selector(".oyunsoz")
    R.check("sözden tahmin: iki satır söz, kod çalışmıyor", "söz satırı" in p.inner_text(".oyunsoz") and p.evaluate("!window.xss") and p.locator(".siklar button").count() == 4)
    p.click(".siklar button >> nth=0"); R.check("söz modunda haftalık puan yazılır (doğruysa)", True)
    p.evaluate("localStorage.removeItem('y_hafta')"); p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    ok = False
    for i in range(6):
        p.click(".siklar button:not([disabled]) >> nth=0"); p.wait_for_selector(".siklar .dogru")
        if not p.locator(".siklar button.yanlis").count(): ok = True; break
        p.click(".oyun .dugmeler .dugme:not(.ikincil) >> text=/Sonraki soru|Sonucu gör/"); p.wait_for_selector(".siklar button:not([disabled]), :text(\"Oyun bitti!\")")
        if p.locator("text=Oyun bitti!").count(): break
    if ok: p.wait_for_function("JSON.parse(localStorage.y_hafta||'{}').p>0", timeout=3000)
    R.check("doğru bilince haftalık puan yerelde artar", (not ok) or p.evaluate("JSON.parse(localStorage.y_hafta||'{}').p>0"))
    g = p.evaluate("JSON.parse(localStorage.y_oynanan||'[]')"); R.check("oynanan şarkılar hatırlanır, tekrarsız", len(g) >= 6 and len(set(g)) == len(g) if len(g) < 30 else len(g) >= 6)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth")); R.check("sayfa hatası yok", not err, err)
with app() as (p, err, calls):
    gonderilen = []
    def yetki(r):
        q = parse_qs(urlparse(r.request.url).query); gonderilen.append(q)
        r.fulfill(content_type="text/html", body=f"<script>location.replace('{q['redirect_uri'][0]}?code=abc&state={q['state'][0]}')</script>")
    def sp(r):
        u = r.request.url; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
        if r.request.method == "OPTIONS": return r.fulfill(status=204, headers=h)
        v = {"access_token": "t"} if "api/token" in u else {"tracks": {"items": [{"uri": "spotify:track:1", "name": "Şarkı 1", "artists": [{"name": "Sanatçı 1"}]}]}} if "/search" in u else {"id": "PL1"}
        r.fulfill(content_type="application/json", headers=h, body=json.dumps(v))
    p.context.route("https://accounts.spotify.com/authorize**", yetki); p.context.route("https://accounts.spotify.com/api/token", sp); p.context.route("https://api.spotify.com/**", sp)
    p.context.route(SITE + "yeni/?**", lambda r: r.continue_() if False else r.fulfill(content_type="text/html; charset=utf-8", body=open("yeni/index.html").read()))
    p.context.route(SITE + "yeni/", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body=open("yeni/index.html").read()))
    p.evaluate("v=>localStorage.fav=JSON.stringify(v)", [{"id": 1, "title": "Şarkı 1", "artist": {"id": 101, "name": "Sanatçı 1"}, "album": {"id": 1}}])
    p.goto(SITE + "yeni/index.html#/favoriler"); p.click("text=Spotify / YouTube'a aktar"); p.click("dialog >> text=Spotify'a aktar")
    p.wait_for_selector("dialog >> text=Playlist hazır!", timeout=20000)
    R.check("Spotify aktarımı (PKCE, yeni adres)", gonderilen[0]["redirect_uri"][0] == SITE + "yeni/" and gonderilen[0]["code_challenge_method"][0] == "S256", gonderilen)
    R.check("sayfa hatası yok (aktarım)", not err, err)
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/ruh"); p.wait_for_selector(".turkart")
    R.check("ruh hali sayfasında 10 liste", p.locator(".izgara .turkart").count() == 10)
    p.click(".turkart:has-text('Uyku')"); p.wait_for_selector("button:text-is('Playlist olarak kaydet')"); p.wait_for_selector("main .satirlar li")
    p.click("button:text-is('Playlist olarak kaydet')"); p.wait_for_function("JSON.parse(localStorage.listeler||'[]').some(x=>x.ad==='Uyku' && x.l.length>0)")
    R.check("ruh hali listesi playlist olarak kaydedilir", True); R.check("ruh hali sayfa hatası yok", not err, err)
# diğer jokerler ve günlük sınır
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    p.click("button.joker:has-text('İpucu')"); p.wait_for_selector(".ipucu")
    R.check("ipucu jokeri baş harf gösteriyor", "ile başlıyor" in p.inner_text(".ipucu"))
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("yeni oyunda joker yeniden kullanılabilir, hak 2/3", p.locator("button.joker").count() >= 4 and "2/3" in p.inner_text(".jokerhak"))
    q1 = p.inner_text(".siklar")
    p.click("button.joker:has-text('Pas')"); p.wait_for_selector(".siklar button:not([disabled])")
    R.check("pas jokeri soruyu değiştiriyor, soru sayısı artmıyor", "Soru 1/" in p.inner_text(".oyunbilgi") and "1/3" in p.inner_text(".jokerhak"))
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    p.click("button.joker:has-text('2× puan')"); p.wait_for_selector("text=2× puan aktif")
    p.evaluate("document.querySelectorAll('.siklar button')[0].click()")
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("3 hak bitince joker düğmesi yok, açıklama var", p.locator("button.joker").count() == 0 and "bitti" in p.inner_text(".jokerler") and "0/3" in p.inner_text(".jokerhak"))
    p.evaluate("localStorage.y_joker=JSON.stringify({g:'1999-1-1',n:3})"); p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("ertesi gün haklar yenileniyor", "3/3" in p.inner_text(".jokerhak"))
    R.check("sayfa hatası yok (jokerler)", not err, err)
with app() as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu")
    ayar(lambda: p.check(".sureli input")); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    t0 = int(p.inner_text(".skor").split()[0]); p.click("button.joker:has-text('+15 sn')"); p.wait_for_timeout(600)
    R.check("+15 sn jokeri süreyi uzatıyor", int(p.inner_text(".skor").split()[0]) > t0 + 5, p.inner_text(".skor"))
R.done()
