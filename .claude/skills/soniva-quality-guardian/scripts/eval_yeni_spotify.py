#!/usr/bin/env python3
"""Yeni sürümde Spotify'da çalan şarkı: bağlama, canlı gösterim, arkadaşa yayın, son dinlenenlere ekleme. Sahte Firebase."""
import json
from harness import app, track, SITE, Report
R = Report("yeni sürüm Spotify canlı")
def sahte(db):
    return ("window.SONIVA_FIREBASE={};(()=>{const db=JSON.parse(localStorage.sdb||'null')||" + json.dumps(db) + ";window.db=db;const izleyen=window.izleyen={};window.degis=(p,v)=>{db[p]=v;(izleyen[p]||[]).forEach(f=>f())};for(const k in db){for(const f in db[k]){const x=db[k][f];if(x&&typeof x=='object'&&x.ms!==undefined){const m=x.ms;db[k][f]={toMillis:()=>m}}}}const yaz=()=>{try{localStorage.sdb=JSON.stringify(db)}catch{}};"
            "const red=()=>{throw Error('permission-denied')};const TS=()=>({toMillis:()=>Date.now()});"
            "const cozum=v=>{if(v&&v.__ts){return{...v,adT:TS()}}return v};"
            "const sonuc=v=>{if(!v)return v;v={...v};for(const k in v){if(v[k]&&v[k].__sv)v[k]=TS()}return v};"
            "const doc=p=>({p,onSnapshot:(g,h)=>{const f=()=>g({exists:!!db[p],data:()=>db[p]});(izleyen[p]||=new Set()).add(f);setTimeout(f,0);return()=>izleyen[p].delete(f)},get:async()=>({exists:!!db[p],data:()=>db[p]}),set:async v=>{db[p]=sonuc(v);yaz();(izleyen[p]||[]).forEach(f=>f())},delete:async()=>{if(!db[p])red();delete db[p];yaz();(izleyen[p]||[]).forEach(f=>f())}});"
            "const collection=y=>{const q=async()=>({docs:Object.keys(db).filter(k=>k.startsWith(y+'/')&&!k.slice(y.length+1).includes('/')).map(k=>({id:k.slice(y.length+1),data:()=>db[k]}))});const c={limit:()=>c,orderBy:()=>c,startAt:()=>c,get:q};return c};"
            "const batch=()=>{const i=[];return{set(r,v){i.push(()=>db[r.p]=sonuc(v))},update(r,v){i.push(()=>{if(!db[r.p])red();db[r.p]=sonuc({...db[r.p],...v})})},delete(r){i.push(()=>delete db[r.p])},commit:async()=>{i.forEach(f=>f());yaz()}}};"
            "const fs=()=>({doc,batch,collection});fs.FieldValue={serverTimestamp:()=>({__sv:1})};"
            "window.firebase={initializeApp(){},auth:()=>({onAuthStateChanged(g){setTimeout(()=>g({uid:'u1'}),0)},async signOut(){}}),firestore:fs}})();")
import time
def temel():
    return {"users/u1": {"kullanici": "deneme", "fav": [], "listeler": [], "son": [], "tercih": {"arkadaslar": ["ayse"]}},
            "usernames/deneme": {"uid": "u1"}, "usernames/ayse": {"uid": "u2"}, "profiles/deneme": {"uid": "u1", "fav": [], "son": [], "listeler": []},
            "profiles/ayse": {"uid": "u2", "fav": [], "son": [], "listeler": []}}
CAL = {"is_playing": True, "progress_ms": 45000, "item": {"type": "track", "id": "sp1", "name": "Deneme Şarkısı <b>x</b>", "artists": [{"name": "Sanatçı Bir"}, {"name": "Sanatçı İki"}], "external_urls": {"spotify": "https://open.spotify.com/track/sp1"}}}
istek = []
def spotify(route):
    u = route.request.url
    istek.append(u)
    if "currently-playing" in u: return route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps(CAL))
    return route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"access_token": "yeni", "expires_in": 3600, "refresh_token": "r"}))
for boy in [(390, 844), (1280, 800)]:
    with app(viewport=boy, account="in") as (p, err, calls):
        db = temel(); db["canli/ayse"] = {"uid": "u2", "t": int(time.time() * 1000), "b": "Arkadaş Şarkısı", "a": "Biri", "u": "https://open.spotify.com/track/x"}
        p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
        p.context.route("https://api.spotify.com/**", spotify); p.context.route("https://accounts.spotify.com/api/**", spotify)
        p.context.route(SITE + "aktarim-config.js*", lambda r: r.fulfill(content_type="application/javascript", body="window.SONIVA_AKTARIM={spotifyClientId:'abc',youtubeClientId:''}"))
        p.goto(SITE + "yeni/index.html#/profil"); p.wait_for_selector(".spkart")
        R.check(f"{boy} bağlı değilken bağla düğmesi ve kısıt notu var", p.locator(".spkart button:text-is(\"Spotify'ı bağla\")").count() == 1 and "geliştirici" in p.inner_text(".spkart"))
        p.evaluate("localStorage.y_sp_token=JSON.stringify({a:'a',r:'r',e:Date.now()+3600000})"); p.reload(); p.wait_for_selector(".spsimdi b")
        R.check(f"{boy} şu an çalan şarkı görünür (düz metin)", "Deneme Şarkısı <b>x</b> · Sanatçı Bir, Sanatçı İki" in p.inner_text(".spsimdi") and p.locator(".spsimdi b b").count() == 0)
        R.check(f"{boy} varsayılan: arkadaşlara kapalı, yayın yazılmadı", not p.is_checked(".spkart label:has-text('arkadaşlar') input") and p.evaluate("!db['canli/deneme']"))
        p.wait_for_function("JSON.parse(localStorage.son||'[]').length>0", timeout=15000)
        R.check(f"{boy} Spotify şarkısı son dinlenenlere eklendi (10 sn üzeri)", True)
        p.check(".spkart label:has-text('arkadaşlar') input"); p.wait_for_function("window.db['canli/deneme']", timeout=8000)
        c = p.evaluate("db['canli/deneme']")
        R.check(f"{boy} izin verilince canlı şarkı yazılıyor, biçim kurallara uygun", set(c) == {"uid", "t", "b", "a", "u"} and c["u"].startswith("https://open.spotify.com/") and c["uid"] == "u1", c)
        p.uncheck(".spkart label:has-text('arkadaşlar') input"); p.wait_for_function("!window.db['canli/deneme']", timeout=8000)
        R.check(f"{boy} izin kapanınca canlı kayıt siliniyor", True)
        p.evaluate("location.hash='#/arkadaslar'"); p.wait_for_selector(".arkadaslar li .aktif.simdi >> text=Arkadaş Şarkısı", timeout=10000)
        R.check(f"{boy} arkadaşın Spotify şarkısı arkadaş etkinliğinde görünür", True)
        p.evaluate("degis('canli/ayse',{...db['canli/ayse'],t:Date.now()-200000})"); p.wait_for_function("!document.body.innerText.includes('Arkadaş Şarkısı')", timeout=40000)
        R.check(f"{boy} eski (90 sn üzeri) kayıt gösterilmiyor", True)
        p.evaluate("location.hash='#/profil'"); p.wait_for_selector(".spkart"); p.click(".spkart button:text-is('Bağlantıyı kes')")
        R.check(f"{boy} bağlantı kesilince anahtar siliniyor", p.evaluate("!localStorage.y_sp_token") and p.locator(".spkart button:text-is(\"Spotify'ı bağla\")").count() == 1)
        R.check(f"{boy} taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        R.check(f"{boy} sayfa hatası yok", not err, err)
# dönüş: bizim başlattığımız bağlantı anahtarı kaydeder; yabancı state aktarım koduna gider
with app(viewport=(1280, 800), account="in") as (p, err, calls):
    db = temel()
    p.context.route(SITE + "firebase-config.js*", lambda r: r.fulfill(content_type="application/javascript", body=sahte(db)))
    p.context.route("https://api.spotify.com/**", spotify); p.context.route("https://accounts.spotify.com/api/**", spotify)
    p.context.route(SITE + "aktarim-config.js*", lambda r: r.fulfill(content_type="application/javascript", body="window.SONIVA_AKTARIM={spotifyClientId:'abc',youtubeClientId:''}"))
    p.goto(SITE + "yeni/index.html#/profil"); p.wait_for_selector(".spkart")
    p.evaluate("localStorage.y_sp_bekleyen=JSON.stringify({dogrulayici:'v',durum:'dur1',t:Date.now()})")
    p.goto(SITE + "yeni/index.html?code=kod&state=dur1#/profil"); p.wait_for_function("!!localStorage.y_sp_token", timeout=10000)
    t = p.evaluate("JSON.parse(localStorage.y_sp_token)")
    R.check("dönüşte anahtar kaydedildi, adres temizlendi", t["a"] == "yeni" and "code=" not in p.evaluate("location.href"), t)
    R.check("sayfa hatası yok (dönüş)", not err, err)
R.done()
