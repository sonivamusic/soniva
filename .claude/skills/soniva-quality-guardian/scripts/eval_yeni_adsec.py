#!/usr/bin/env python3
"""Yeni sürümde kullanıcı adı değiştirme (haftada bir), eski adın yönlendirmesi, arkadaş listesinin kendini düzeltmesi. Sahte Firebase."""
import json
from harness import app, track, SITE, Report
R = Report("yeni sürüm kullanıcı adı değiştirme")
def sahte(db):
    return ("window.SONIVA_FIREBASE={};(()=>{const db=JSON.parse(localStorage.sdb||'null')||" + json.dumps(db) + ";window.db=db;for(const k in db){for(const f in db[k]){const x=db[k][f];if(x&&typeof x=='object'&&x.ms!==undefined){const m=x.ms;db[k][f]={toMillis:()=>m}}}}const yaz=()=>{try{localStorage.sdb=JSON.stringify(db)}catch{}};"
            "const red=()=>{throw Error('permission-denied')};const TS=()=>({toMillis:()=>Date.now()});"
            "const cozum=v=>{if(v&&v.__ts){return{...v,adT:TS()}}return v};"
            "const sonuc=v=>{if(!v)return v;v={...v};for(const k in v){if(v[k]&&v[k].__sv)v[k]=TS()}return v};"
            "const doc=p=>({p,onSnapshot:(g,h)=>{setTimeout(()=>g({exists:!!db[p],data:()=>db[p]}),0);return()=>{}},get:async()=>({exists:!!db[p],data:()=>db[p]}),set:async v=>{db[p]=sonuc(v);yaz()},delete:async()=>{if(!db[p])red();delete db[p];yaz()}});"
            "const collection=y=>{const q=async()=>({docs:Object.keys(db).filter(k=>k.startsWith(y+'/')&&!k.slice(y.length+1).includes('/')).map(k=>({id:k.slice(y.length+1),data:()=>db[k]}))});const c={limit:()=>c,orderBy:()=>c,startAt:()=>c,get:q};return c};"
            "const batch=()=>{const i=[];return{set(r,v){i.push(()=>db[r.p]=sonuc(v))},update(r,v){i.push(()=>{if(!db[r.p])red();db[r.p]=sonuc({...db[r.p],...v})})},delete(r){i.push(()=>delete db[r.p])},commit:async()=>{i.forEach(f=>f());yaz()}}};"
            "const fs=()=>({doc,batch,collection});fs.FieldValue={serverTimestamp:()=>({__sv:1})};"
            "window.firebase={initializeApp(){},auth:()=>({onAuthStateChanged(g){setTimeout(()=>g({uid:'u1'}),0)},async signOut(){}}),firestore:fs}})();")
def temel():
    return {"users/u1": {"kullanici": "deneme", "fav": [], "listeler": [], "son": [], "tercih": {"arkadaslar": ["ayse"], "kartAcik": False}},
            "usernames/deneme": {"uid": "u1"}, "usernames/ayse": {"uid": "u2"}, "profiles/deneme": {"uid": "u1", "fav": [], "son": [], "listeler": []},
            "profiles/ayse": {"uid": "u2", "fav": [], "son": [], "listeler": []},
            "takipciler/ayse/kisiler/deneme": {"uid": "u1", "hedef": "u2"}, "takipciler/deneme": {"uid": "u1", "acik": True},
            "gelen/deneme/ogeler/ayse_takip": {"kimden": "ayse", "uid": "u2", "t": 1, "tip": "takip", "ad": "ayse"}}
for boy in [(320, 640), (1280, 800)]:
    with app(viewport=boy, account="in") as (p, err, calls):
        p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(temel())))
        p.goto(SITE + "yeni/index.html#/profil"); p.click("main button:text-is('Hesap ve paylaşım ayarları')"); p.wait_for_selector("dialog .adduzen")
        R.check(f"{boy} kullanıcı adı bölümü görünür", p.locator(".adduzen button:text-is('Kullanıcı adını değiştir')").count() == 1)
        R.check(f"{boy} geçersiz ad için düğme kapalı", (p.fill(".adduzen input", "a!"), p.is_disabled(".adduzen button"))[1])
        p.fill(".adduzen input", "ayse"); p.click(".adduzen button"); p.click("dialog button:text-is('Değiştir')")
        p.wait_for_selector(".adduzen >> text=Bu kullanıcı adı alınmış.")
        R.check(f"{boy} alınmış ad reddediliyor", p.evaluate("db['usernames/ayse'].uid==='u2' && db['users/u1'].kullanici==='deneme'"))
        p.fill(".adduzen input", "Yeni_Deneme"); p.click(".adduzen button")
        R.check(f"{boy} onay sorusu çıkıyor", "@yeni_deneme" in p.inner_text("dialog"))
        p.click("dialog button:text-is('Değiştir')")
        p.wait_for_function("window.db['users/u1'].kullanici==='yeni_deneme'")
        p.wait_for_function("window.db['takipciler/ayse/kisiler/yeni_deneme']")
        d = lambda e: p.evaluate(e)
        R.check(f"{boy} yeni ad kayıtlı, eski ad yönlendirme", d("db['usernames/yeni_deneme'].uid==='u1' && db['usernames/deneme'].yeni==='yeni_deneme' && db['usernames/deneme'].uid==='u1'"))
        R.check(f"{boy} profil yeni ada taşındı", d("!!db['profiles/yeni_deneme'] && !db['profiles/deneme']"))
        R.check(f"{boy} takip kaydım ve takipçi ayarım taşındı", d("!!db['takipciler/ayse/kisiler/yeni_deneme'] && !db['takipciler/ayse/kisiler/deneme'] && db['takipciler/yeni_deneme'].acik===true && !db['takipciler/deneme']"))
        R.check(f"{boy} zaman damgası yazıldı, eski ad listede", d("!!db['users/u1'].adT && db['users/u1'].tercih.eskiAdlar[0]==='deneme' && db['users/u1'].tercih.arkadaslar[0]==='ayse'"))
        R.check(f"{boy} bir hafta bekleme gösteriliyor, alan kilitli", p.is_disabled(".adduzen input") and "Bir sonraki değiştirme hakkın" in p.inner_text(".adduzen"))
        R.check(f"{boy} ekrandaki ad güncel", "@yeni_deneme" in p.inner_text(".adduzen") and "@yeni_deneme" in p.inner_text(".pheroi"))
        p.evaluate("location.hash='#/gelen'"); p.wait_for_selector(".gelen")
        R.check(f"{boy} eski adın gelen kutusu hâlâ görünür", "ayse" in p.inner_text(".gelen"))
        R.check(f"{boy} taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        R.check(f"{boy} sayfa hatası yok", not err, err)
# bir hafta dolmuşsa tekrar değiştirilebilir; takip ettiğim kişi adını değiştirmişse listem düzelir ve eski profil adresi yönlendirir
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    db = temel(); db["users/u1"]["adT"] = {"ms": 0}
    db["usernames/ayse"] = {"uid": "u2", "yeni": "ayse2"}; db["usernames/ayse2"] = {"uid": "u2"}; db["profiles/ayse2"] = db.pop("profiles/ayse")
    p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
    p.goto(SITE + "yeni/index.html#/arkadaslar")
    p.wait_for_function("(window.db['users/u1'].tercih.arkadaslar||[])[0]==='ayse2'", timeout=8000)
    R.check("takip ettiğim kişinin yeni adı listeme işlendi", p.evaluate("db['users/u1'].tercih.arkadaslar.join()") == "ayse2")
    p.wait_for_function("window.db['takipciler/ayse2/kisiler/deneme']")
    R.check("takip kaydı yeni ada taşındı, eskisi silindi", p.evaluate("!!db['takipciler/ayse2/kisiler/deneme'] && !db['takipciler/ayse/kisiler/deneme']"))
    p.evaluate("location.hash='#/u/ayse'"); p.wait_for_function("location.hash==='#/u/ayse2'", timeout=8000)
    R.check("eski profil adresi yeni adrese yönlendiriyor", True)
    R.check("sayfa hatası yok (düzeltme)", not err, err)
# eski ad: sahibi geri alabilir, başkası 30 gün dolunca alabilir
import time
simdi = int(time.time() * 1000)
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    db = temel(); db["users/u1"]["adT"] = {"ms": 0}
    db["usernames/benimeski"] = {"uid": "u1", "yeni": "deneme", "sb": {"ms": simdi - 5 * 86400000}}
    db["usernames/yeniyasak"] = {"uid": "u2", "yeni": "x", "sb": {"ms": simdi - 5 * 86400000}}
    db["usernames/serbest"] = {"uid": "u2", "yeni": "x", "sb": {"ms": simdi - 31 * 86400000}}
    p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
    p.goto(SITE + "yeni/index.html#/profil"); p.click("main button:text-is('Hesap ve paylaşım ayarları')"); p.wait_for_selector("dialog .adduzen")
    def dene(ad):
        p.fill(".adduzen input", ad); p.click(".adduzen button"); p.click("dialog button:text-is('Değiştir')")
    dene("yeniyasak"); p.wait_for_selector(".adduzen >> text=Bu kullanıcı adı alınmış.")
    R.check("30 günü dolmamış eski ad başkasına verilmiyor", p.evaluate("db['usernames/yeniyasak'].uid==='u2' && db['users/u1'].kullanici==='deneme'"))
    dene("serbest"); p.wait_for_function("window.db['users/u1'].kullanici==='serbest'")
    R.check("30 günü dolan eski ad alınabiliyor", p.evaluate("db['usernames/serbest'].uid==='u1' && !db['usernames/serbest'].yeni && db['usernames/deneme'].yeni==='serbest' && !!db['usernames/deneme'].sb"))
    p.evaluate("db['users/u1'].adT={toMillis:()=>0}"); p.evaluate("location.hash='#/'"); p.evaluate("location.reload()")
    p.wait_for_selector("body"); p.evaluate("location.hash='#/profil'")
    R.check("sayfa hatası yok (eski ad)", not err, err)
# oyun jokerleri hesaba bağlı
from datetime import date
bugun = f"{date.today().year}-{date.today().month}-{date.today().day}"
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    db = temel(); db["users/u1"]["tercih"]["joker"] = {"g": bugun, "n": 2}
    p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu")
    p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("hesaptaki joker kullanımı başka cihazdan gelir (1/3 kaldı)", "1/3" in p.inner_text(".jokerhak"), p.inner_text(".jokerhak"))
    p.click("button.joker:has-text('İpucu')"); p.wait_for_function("window.db['users/u1'].tercih.joker && window.db['users/u1'].tercih.joker.n===3", timeout=8000)
    R.check("joker kullanımı hesaba yazıldı (3/3 kullanıldı)", True)
    p.click("text=Oyun menüsü"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("hak bitince joker yok", p.locator("button.joker").count() == 0 and "0/3" in p.inner_text(".jokerhak"))
    R.check("sayfa hatası yok (joker hesap)", not err, err)
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    db = temel(); db["users/u1"]["tercih"]["joker"] = {"g": "1999-1-1", "n": 3}
    p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
    p.goto(SITE + "yeni/index.html#/oyunlar"); p.wait_for_selector(".oyunmenu"); p.click(".oyunmenu >> text=Şarkıyı tahmin et"); p.wait_for_selector(".siklar button")
    R.check("eski günün kullanımı bugünü etkilemiyor (3/3)", "3/3" in p.inner_text(".jokerhak"))
R.done()
