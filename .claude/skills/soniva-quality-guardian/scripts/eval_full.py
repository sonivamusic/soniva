"""Tam şarkı: taklit YouTube araması ve oynatıcısı. Gerçek YouTube'a istek gitmez."""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness import *
r = Report("tam şarkı")
mode = {"m": "ok"}; asked = []
def item(v, t, k): return {"id": {"videoId": v}, "snippet": {"title": t, "channelTitle": k}}
def search(route):
    asked.append(route.request.url)
    h = {"access-control-allow-origin": "*"}
    if mode["m"] == "err": return route.fulfill(status=403, body="", headers=h)
    items = [item("yanlis00001", "Bambaşka", "Biri"), item("karaoke0001", "Sanatçı 1 - Sarki 1 karaoke", "Karaoke"), item("dogru000001", "Sanatçı 1 - Sarki 1 (Official)", "Sanatçı 1")]
    route.fulfill(content_type="application/json", headers=h, body=json.dumps({"items": items if mode["m"] == "ok" else items[:1]}))
FAKE = "window.YT={Player:function(e,o){window.yt={o,t:31,yok:false};const f=document.createElement('iframe');e.replaceWith(f);this.getCurrentTime=()=>yt.t;this.destroy=()=>{yt.yok=true;f.remove()};setTimeout(()=>o.events.onReady(),0)}};onYouTubeIframeAPIReady()"
def lrc(route):
    route.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps([{"trackName": "Sarki 1", "artistName": "Sanatçı 1", "plainLyrics": "a", "syncedLyrics": "[00:05.00] uydurma bir\n[00:30.00] uydurma iki\n[00:50.00] uydurma üç"}]))
def song(i): return f"cal({{id:{i},title:'Sarki 1',preview:'https://p.test/1',artist:{{id:1,name:'Sanatçı 1'}},album:{{id:1}}}})"
with app() as (p, err, calls):
    p.context.route("https://www.googleapis.com/youtube/**", search)
    p.context.route("https://www.youtube.com/iframe_api", lambda x: x.fulfill(content_type="application/javascript", body=FAKE))
    p.context.route("https://lrclib.net/**", lrc)
    p.evaluate(song(1)); p.wait_for_function("window.calanSarki"); p.click("#tamac"); p.wait_for_selector("#tamcalar .tamdugme")
    r.check("düğmeye basmadan arama yok", not asked)
    p.click("#tamcalar .tamdugme"); p.wait_for_selector("#tamcalar.tamsarkida .ytalan iframe")
    r.check("doğru video seçiliyor (karaoke ve yanlış şarkı değil)", p.evaluate("yt.o.videoId") == "dogru000001")
    r.check("önizleme duruyor", p.evaluate("$('ses').paused"))
    r.check("gizlilik dostu oynatıcı adresi", "nocookie" in p.evaluate("yt.o.host"))
    p.wait_for_timeout(500); r.check("sözler videonun zamanını izliyor", "uydurma iki" in p.inner_text("#canlisoz .simdi"))
    p.evaluate("yt.t=51"); p.wait_for_timeout(500); r.check("video ilerleyince satır değişiyor", "uydurma üç" in p.inner_text("#canlisoz .simdi"))
    r.check("taşma yok", p.evaluate("$('tamcalar').scrollWidth<=$('tamcalar').clientWidth+1"))
    p.click("#tamcalar .tamdugme"); r.check("önizlemeye dönüş videoyu kapatıyor", p.evaluate("yt.yok") and p.locator("#tamcalar.tamsarkida").count() == 0)
    p.click("#tamcalar .tamdugme"); p.wait_for_selector(".ytalan iframe"); r.check("ikinci kez arama yapılmıyor (kota)", len(asked) == 1)
    p.locator("#tamcalar .kapat").click(); p.wait_for_function("yt.yok && !window.tamKonum", timeout=3000); r.check("pencere kapanınca video kapanıyor", True)
    for m, i, msg in (("yok", 2, "bulunamadı"), ("err", 3, "kullanılamıyor")):
        mode["m"] = m; p.evaluate(song(i)); p.wait_for_function(f"window.calanSarki.id=={i}"); p.click("#tamac"); p.click("#tamcalar .tamdugme")
        p.wait_for_function(f"document.querySelector('.ytdurum')?.textContent.includes('{msg}')"); r.check(msg, p.locator(".ytdurum a").count() == 1); p.locator("#tamcalar .kapat").click()
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
