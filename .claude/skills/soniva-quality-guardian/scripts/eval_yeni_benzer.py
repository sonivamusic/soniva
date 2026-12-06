#!/usr/bin/env python3
"""Yeni sürüm: benzer şarkı analizi, 👍👎, iki şarkının ortası, tam şarkı (sahte YouTube), uyku zamanlayıcısı."""
import json
from harness import app, SITE, Report
R = Report("yeni sürüm benzer + tam şarkı")
YT = "window.YT={Player:class{constructor(e,o){e.textContent=o.videoId;window.ytvideo=o.videoId;setTimeout(()=>o.events.onReady(),0)}getCurrentTime(){return 5}destroy(){}}};window.onYouTubeIframeAPIReady()"
with app() as (p, err, calls):
    p.context.route("https://www.googleapis.com/youtube/**", lambda r: r.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"},
        body=json.dumps({"items": [{"id": {"videoId": "abcdefghijk"}, "snippet": {"title": "Sanatçı 1 - Şarkı 1", "channelTitle": "Sanatçı 1"}}]})))
    p.context.route("https://www.youtube.com/iframe_api", lambda r: r.fulfill(content_type="application/javascript", body=YT))
    p.goto(SITE + "yeni/index.html#/benzer/1"); p.wait_for_selector("text=Yaklaşık", timeout=30000)
    p.wait_for_function("!document.querySelector('.ilerlemekutu')", timeout=60000)
    adlar = lambda: p.locator("main .satirlar >> nth=1").locator(".metin b").all_inner_texts()
    l = adlar(); R.check("benzerlik sıralaması", len(l) == 5 and set(l[:2]) == {"Şarkı 2", "Şarkı 3"}, l)
    R.check("yüzde gösteriliyor", "benzerlik" in p.inner_text(".etiketler") and "BPM" in p.inner_text(".etiketler"))
    p.click("main .satirlar >> nth=1 >> [aria-label=Diğer] >> nth=0"); p.click("dialog >> text=Bir daha önerme")
    R.check("gizleme", len(adlar()) == 4 and len(p.evaluate("JSON.parse(localStorage.sevmedi)")) == 1)
    p.click(".cipler >> text=Özel ayar"); R.check("özel ayar", p.locator(".agirlik input").count() == 4)
    p.click("main .satirlar >> nth=0 >> .satiric"); p.click(".altcalar .simdi"); p.click("text=Tam şarkıyı dinle")
    p.wait_for_function("window.ytvideo==='abcdefghijk'"); R.check("tam şarkı videosu", p.is_visible(".ytalan.acik"))
    p.select_option("[aria-label='Uyku zamanlayıcısı']", "15"); p.click("text=30 saniyelik önizlemeye dön"); R.check("önizlemeye dönüş", not p.is_visible(".ytalan.acik"))
    p.click("dialog.tam [aria-label=Kapat]"); p.evaluate("location.hash='#/orta'")
    for i in (1, 2):
        p.fill(f"[aria-label='{i}. şarkı']", "x"); p.press(f"[aria-label='{i}. şarkı']", "Enter"); p.wait_for_selector(f".ortaalan >> nth={i-1} >> .cipler button"); p.click(f".ortaalan >> nth={i-1} >> .cipler button >> nth={i-1}")
    p.click("text=Ortasını bul"); p.wait_for_selector("text=İkisine uyum", timeout=60000); R.check("iki şarkının ortası", True)
    R.check("taşma yok", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    R.check("sayfa hatası yok", not err, err)
R.done()
