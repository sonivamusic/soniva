#!/usr/bin/env python3
"""Yeni sürümde arkadaşlar ve profil görme. Sahte Firebase (belgeler window.db'de)."""
from harness import app, track, SITE, Report
R = Report("yeni sürüm arkadaşlar")
def sahte(kartKapali):
    fav = track(3)
    db = {"users/u1": {"kullanici": "deneme", "fav": [], "listeler": [], "son": []}, "profiles/deneme": {"uid": "u1", "fav": [], "son": [], "listeler": []},
          "profiles/ayse": {"uid": "u2", "fav": [fav], "son": [], "listeler": [{"id": 1, "ad": "Yaz", "l": [fav]}]}, "kartlar/ayse": {"uid": "u2", "ad": "Ayşe <b>x</b>", "hakkinda": "Merhaba", "foto": "https://kotu.test/x.png", "simge": "🎸", "renk": "#1d9bf0"}}
    import json
    return ("window.SONIVA_FIREBASE={};(()=>{const db=JSON.parse(localStorage.sdb||'null')||" + json.dumps(db) + ";window.db=db;const yaz=()=>localStorage.sdb=JSON.stringify(db);"
            "const kapali=p=>" + ("p.startsWith('kartlar/')" if kartKapali else "false") + ";const red=()=>{throw Error('permission-denied')};"
            "const izleyen=window.izleyen={};window.degis=(p,v)=>{db[p]=v;(izleyen[p]||[]).forEach(f=>f())};"
            "const doc=p=>({p,onSnapshot:(g,h)=>{const f=()=>{if(kapali(p))return h(Error());g({exists:!!db[p],data:()=>db[p]})};(izleyen[p]||=new Set()).add(f);setTimeout(f,0);return()=>izleyen[p].delete(f)},get:async()=>{if(kapali(p))red();return{exists:!!db[p],data:()=>db[p]}},set:async v=>{if(kapali(p))red();db[p]=v;yaz()},delete:async()=>{if(kapali(p)||!db[p])red();delete db[p];yaz()}});"
            "const collection=y=>{const q=async()=>{if(window.kapaliTakip)red();return{docs:Object.keys(db).filter(k=>k.startsWith(y+'/')).map(k=>({id:k.slice(y.length+1),data:()=>db[k]}))}};const c={limit:()=>c,get:q};return c};"
            "const batch=()=>{const i=[];return{set(r,v){i.push(()=>db[r.p]=v)},delete(r){i.push(()=>delete db[r.p])},commit:async()=>{i.forEach(f=>f());yaz()}}};"
            "window.firebase={initializeApp(){},auth:()=>({onAuthStateChanged(g){setTimeout(()=>g({uid:'u1'}),0)},async signOut(){}}),firestore:()=>({doc,batch,collection})}})();")
for boy, kapali in [((320, 640), False), ((1280, 800), True)]:
    with app(viewport=boy, account="in") as (p, err, calls):
        p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(kapali)))
        p.goto(SITE + "yeni/index.html#/arkadaslar"); p.wait_for_selector("text=Henüz kimseyi takip etmiyorsun.")
        def ekle(ad):
            p.fill("[aria-label='Arkadaşının kullanıcı adı']", ad); p.click(".arkadaslar form button")
        p.click(".arkadaslar a:text-is('Arkadaş bul') >> nth=0"); p.wait_for_selector("h1:text-is('Arkadaş bul')")
        ekle("yokboyle"); p.wait_for_selector(".arkadaslar >> text=Kullanıcı bulunamadı.")
        ekle("@Ayse"); p.wait_for_selector(".arkadaslar li")
        R.check(f"{boy} arama kimseyi eklemiyor", p.evaluate("!(db['users/u1'].tercih?.arkadaslar||[]).length"))
        p.click(".arkadaslar li a"); p.wait_for_selector("main .satirlar li")
        p.click("main button:text-is('Takip et')"); p.wait_for_selector("main button:text-is('Takip ediliyor')")
        p.evaluate("location.hash='#/arkadaslar'"); p.wait_for_selector(".arkadaslar li")
        R.check(f"{boy} arkadaş listesinde arama kutusu yok", p.locator(".arkadaslar form").count() == 0)
        R.check(f"{boy} arkadaş özel belgede", p.evaluate("db['users/u1'].tercih.arkadaslar.join()") == "ayse")
        R.check(f"{boy} herkese açık profilde arkadaş listesi yok", p.evaluate("!('arkadaslar' in db['profiles/deneme'])"))
        R.check(f"{boy} taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.click(".arkadaslar li a"); p.wait_for_selector("main .satirlar li")
        if not kapali:
            R.check("kart: ad düz metin, hakkında görünür", p.inner_text(".kisiprofil h1") == "Ayşe <b>x</b>" and "Merhaba" in p.inner_text(".kisiprofil>header"))
            R.check("kart: dış adresli fotoğraf kullanılmıyor", p.locator(".kisiprofil>header img").count() == 0)
        p.click(".plkartlar button"); R.check(f"{boy} playlist kartı açılıyor", p.locator(".kisiprofil .satirlar li").count() >= 2)
        R.check(f"{boy} kopyala ve aktar düğmeleri var", p.locator("main button:text-is('Kendi listeme kopyala'), main button:text-is(\"Spotify / YouTube Music'e aktar\")").count() == 2)
        p.click("main button:text-is('Kendi listeme kopyala')"); p.wait_for_function("JSON.parse(localStorage.listeler||'[]').some(x=>x.ad==='Yaz')"); R.check(f"{boy} playlist kopyalandı", True)
        p.evaluate("location.hash='#/u/ayse'"); p.wait_for_selector(".kisiprofil .plkartlar button"); p.wait_for_timeout(300)
        if p.get_attribute(".plkartlar button", "aria-expanded") != "true": p.click(".plkartlar button")
        p.wait_for_selector("main button:text-is('Kendi listeme kopyala')")
        p.click("main button:text-is(\"Spotify / YouTube Music'e aktar\")"); p.wait_for_selector("dialog"); R.check(f"{boy} aktarım penceresi açılıyor", True); p.keyboard.press("Escape"); p.evaluate("document.querySelector('dialog [aria-label]')?.click()")
        p.click("main button:text-is(\"Playlist'i takip et\")"); p.wait_for_selector("main button:text-is('Playlist takip ediliyor')")
        R.check(f"{boy} playlist takibi özel belgede", p.evaluate("JSON.stringify(db['users/u1'].tercih.takipListe)") == '[{"u":"ayse","id":1,"ad":"Yaz"}]')
        p.evaluate("location.hash='#/listelerim'"); p.wait_for_selector(".takipliste >> text=Yaz"); p.click(".takipliste > button:first-child"); p.wait_for_selector(".tlsarkilar li")
        R.check(f"{boy} takip edilen playlist Playlist'lerim sayfasında, şarkılar canlı", True)
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],listeler:[]})"); p.wait_for_selector(".takipliste >> text=Artık paylaşılmıyor")
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],listeler:[{id:1,ad:'Yaz',l:[]}]})")
        p.click(".takipliste button.dugme"); p.wait_for_selector("text=Playlist takibi bırakıldı"); R.check(f"{boy} playlist takibi bırakılıyor", p.evaluate("db['users/u1'].tercih.takipListe.length") == 0)
        p.evaluate("location.hash='#/u/ayse'"); p.wait_for_selector("main .satirlar li")
        R.check(f"{boy} profilde taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        R.check(f"{boy} profilde fazla düğme yok", p.locator("main a:text-is('Arkadaş bul'), main a:text-is('Arkadaş etkinliği')").count() == 0)
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],son:[{id:9,title:'Yeni Dinlenen',artist:{id:1,name:'X'},album:{id:1}}]})")
        p.wait_for_selector("main .satirlar >> text=Yeni Dinlenen"); R.check(f"{boy} profil canlı güncelleniyor", True)
        p.evaluate("location.hash='#/arkadaslar'"); p.wait_for_selector(".arkadaslar li >> text=Yeni Dinlenen")
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],aktif:Date.now()-7*60000})"); p.wait_for_selector(".arkadaslar .aktif >> text=Son aktif: 7 dk önce")
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],aktif:Date.now()-5*3600000})"); p.wait_for_selector(".arkadaslar .aktif >> text=Son aktif: 5 sa önce")
        R.check(f"{boy} son aktif zamanı görünüyor", True)
        p.evaluate("degis('profiles/ayse',{...db['profiles/ayse'],aktif:undefined})"); p.wait_for_function("!document.querySelector('.arkadaslar .aktif')"); R.check(f"{boy} paylaşılmıyorsa görünmüyor", True)
        p.evaluate("degis('users/u1',{...db['users/u1'],tercih:{...db['users/u1'].tercih,arkadaslar:[]}})"); p.wait_for_selector("text=Henüz kimseyi takip etmiyorsun.")
        p.evaluate("degis('users/u1',{...db['users/u1'],tercih:{...db['users/u1'].tercih,arkadaslar:['ayse']}})"); p.click(".arkadaslar li a")
        R.check(f"{boy} liste canlı güncelleniyor", True)
        p.click("main button:text-is('Takip ediliyor')"); p.wait_for_selector("main button:text-is('Takip et')")
        p.click("main button:text-is('Takip et')"); p.wait_for_selector("main button:text-is('Takip ediliyor')")
        R.check(f"{boy} takipçi kaydı", p.evaluate("JSON.stringify(db['takipciler/ayse/kisiler/deneme'])") == '{"uid":"u1","hedef":"u2"}')
        p.reload(); p.wait_for_selector("main button:text-is('Takip ediliyor')")
        p.click(".sayibag:has-text('1 takipçi')"); p.wait_for_selector(".kisiprofil .arkadaslar li"); R.check(f"{boy} takipçi sayısı ve listesi", True)
        R.check(f"{boy} yeniden açınca arkadaş duruyor", True)
        p.click("main button:text-is('Takip ediliyor')"); p.wait_for_selector("main button:text-is('Takip et')")
        p.evaluate("location.hash='#/arkadaslar'"); p.wait_for_selector("text=Henüz kimseyi takip etmiyorsun.")
        R.check(f"{boy} çıkarma kaydedildi", p.evaluate("db['users/u1'].tercih.arkadaslar.length") == 0)
        R.check(f"{boy} takibi bırakınca takipçi siliniyor", p.evaluate("!db['takipciler/ayse/kisiler/deneme']"))
        p.evaluate("db['takipciler/deneme/kisiler/ayse']={uid:'u2',hedef:'u1'};db['takipciler/deneme/kisiler/eski']={uid:'u9',hedef:'u8'};location.hash='#/takipciler'")
        p.wait_for_selector("main >> text=1 takipçi"); R.check(f"{boy} beni kim takip ediyor; eski sahibin kaydı sayılmıyor", p.locator(".arkadaslar li").count() == 1)
        g = p.get_by_label("Takipçi sayımı ve listemi herkese göster"); R.check(f"{boy} takipçi listesi varsayılan gizli", not g.is_checked())
        if not kapali:
            g.click(); p.wait_for_function("db['takipciler/deneme']?.acik===true"); R.check("açma kaydediliyor", True)
        R.check(f"{boy} takipçi sayfasında taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.click("[aria-label='Hesap']" if boy[0] < 1000 else ".hesapdugme")
        kutu = p.get_by_label("Adım, fotoğrafım ve hakkımda yazım herkese açık")
        R.check(f"{boy} profil kartı varsayılan kapalı", not kutu.is_checked() and p.evaluate("!db['kartlar/deneme']"))
        kutu.check(); p.click("dialog button:text-is('Kaydet')")
        if kapali:
            p.wait_for_selector("dialog >> text=Profil kartı kaydedilemedi.")
            R.check("kurallar yayınlanmadan: dürüst hata, gerisi çalışıyor", p.evaluate("db['users/u1'].tercih.kartAcik") is False)
        else:
            p.wait_for_selector("dialog >> text=Eşitlendi.")
            R.check("kart açılınca yazılıyor", p.evaluate("db['kartlar/deneme'].uid") == "u1")
            kutu.uncheck(); p.click("dialog button:text-is('Kaydet')"); p.wait_for_function("!db['kartlar/deneme']")
            R.check("kart kapatınca siliniyor", True)
        R.check(f"{boy} sayfa hatası yok", not err, err)
with app(account="out") as (p, err, calls):
    p.goto(SITE + "yeni/index.html#/arkadaslar"); p.wait_for_selector("text=Arkadaşlarını görmek için giriş yap.")
    p.evaluate("location.hash='#/arkadas-ara'"); p.wait_for_selector("text=Arkadaşlarını görmek için giriş yap.")
    R.check("girişsiz kilitli", p.locator(".arkadaslar").count() == 0)
    p.evaluate("location.hash='#/'"); p.set_viewport_size({"width": 1280, "height": 800}); p.wait_for_selector(".yan")
    R.check("girişsizken Kitaplığım bölümü yok", p.locator(".yan a:text-is('Müzik profilim'), .yan a:text-is('Arkadaşlar'), .yan a:text-is('Ayarlar')").count() == 0)
    R.check("girişsizken yan menüde Playlist, Favoriler, Geçmiş yok", p.locator(".yan a:text-is('Playlist'), .yan a:text-is('Favoriler'), .yan a:text-is('Geçmiş')").count() == 0 and p.locator(".yan a:text-is('Keşfet'), .yan a:text-is('Oyunlar')").count() == 2)
    p.evaluate("location.hash='#/'"); p.wait_for_selector(".kisayol"); R.check("girişsizken ana sayfa kısayollarında da yok", p.locator(".kisayol a").count() == 1)
    p.evaluate("location.hash='#/kitaplik'"); p.wait_for_selector(".kitaplik")
    R.check("girişsizken Kitaplık sayfasında kişisel girişler yok", p.locator(".kitaplik a:text-is('Albümler'), .kitaplik a:text-is('Profil'), .kitaplik a:text-is('Arkadaşlar'), .kitaplik a:text-is('Sana özel')").count() == 0 and p.locator(".kitaplik a:text-is('Favoriler'), .kitaplik a:text-is('Geçmiş'), .kitaplik a:text-is(\"Playlist'lerim\")").count() == 0 and p.locator(".kitaplik a:text-is('Oyunlar')").count() == 1)
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    p.goto(SITE + "yeni/index.html"); p.wait_for_selector(".yan a:text-is('Arkadaşlar')"); R.check("girişliyken menü tam", p.locator(".yan a:text-is('Playlist'), .yan a:text-is('Favoriler'), .yan a:text-is('Geçmiş')").count() == 3 and p.locator(".kisayol a").count() == 4)
with app() as (p, err, calls):
    p.evaluate("localStorage.dil='en'"); p.goto(SITE + "yeni/index.html#/arkadaslar"); p.wait_for_timeout(500)
    R.check("hesap kapalıyken hata yok", not err, err)
R.done()
