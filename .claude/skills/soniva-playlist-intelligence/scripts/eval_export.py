import sys, json, base64, hashlib
from pathlib import Path
from urllib.parse import urlparse, parse_qs
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "soniva-quality-guardian" / "scripts"))
from harness import *
import harness
"""Doğrudan aktarım: taklit Spotify ve Google ile uçtan uca. Gerçek hesaplara istek gitmez."""
r = Report("doğrudan aktarım")
CFG = 'window.SONIVA_AKTARIM={spotifyClientId:"sp-test",youtubeClientId:"yt-test"};'
def T(i, title=None, artist=None):
    t = harness.track(i); t["title"] = title or t["title"]; t["artist"]["name"] = artist or t["artist"]["name"]; return t
SONGS = [T(1), T(2), T(3, "Yok Şarkı"), T(1), dict(T(4, "Şarkı 2", "Sanatçı 2"))]  # tekrarlar: aynı id ve aynı ad
log = {"auth": [], "token": [], "create": [], "add": [], "search": 0}
mode = {"deny": False, "state": None, "fail_add": 0, "quota_after": 99}
CORS = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
def reply(rt, body, status=200):
    rt.fulfill(status=status, headers=CORS, content_type="application/json", body=json.dumps(body))
def authorize(rt):
    q = {k: v[0] for k, v in parse_qs(urlparse(rt.request.url).query).items()}; log["auth"].append(q)
    back = q["redirect_uri"] + ("?error=access_denied" if mode["deny"] else "?code=abc") + "&state=" + (mode["state"] or q["state"])
    rt.fulfill(content_type="text/html", body=f"<script>location.replace({json.dumps(back)})</script>")
def found(query): return next((i for i in (1, 2) if f"Şarkı {i}" in query), None)
def spotify(rt):
    q = rt.request; u = urlparse(q.url)
    if q.method == "OPTIONS": return rt.fulfill(status=204, headers=CORS)
    if u.path.endswith("/search"):
        i = found(parse_qs(u.query)["q"][0])
        return reply(rt, {"tracks": {"items": [{"uri": f"spotify:track:{i}", "name": f"Şarkı {i}", "artists": [{"name": f"Sanatçı {i}"}]}] if i else []}})
    if u.path == "/v1/me/playlists": log["create"].append(q.post_data_json); return reply(rt, {"id": "PL1"}, 201)
    if u.path == "/v1/playlists/PL1/items":
        if mode["fail_add"]: mode["fail_add"] -= 1; return reply(rt, {}, 500)
        log["add"].append(q.post_data_json["uris"]); return reply(rt, {}, 201)
    reply(rt, {}, 404)
def youtube(rt):
    q = rt.request; u = urlparse(q.url)
    if q.method == "OPTIONS": return rt.fulfill(status=204, headers=CORS)
    if u.path.endswith("/search"):
        log["search"] += 1
        if log["search"] > mode["quota_after"]: return reply(rt, {"error": {"errors": [{"reason": "quotaExceeded"}]}}, 403)
        i = found(parse_qs(u.query)["q"][0])
        return reply(rt, {"items": [{"id": {"videoId": f"v{i}"}, "snippet": {"title": f"Sanatçı {i} - Şarkı {i}", "channelTitle": "x"}}] if i else []})
    if u.path.endswith("/playlists"): log["create"].append(q.post_data_json); return reply(rt, {"id": "YTPL"})
    log["add"].append(q.post_data_json["snippet"]["resourceId"]["videoId"]); reply(rt, {})
GIS = "window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken:()=>setTimeout(()=>c.callback({access_token:'g'}),50)})}}}"
def wire(p, cfg=CFG):
    c = p.context
    c.route(SITE + "aktarim-config.js", lambda rt: rt.fulfill(content_type="application/javascript", body=cfg))
    c.route(SITE + "?**", lambda rt: rt.fulfill(content_type="text/html; charset=utf-8", body=(ROOT / "index.html").read_bytes()))
    c.route("https://accounts.spotify.com/authorize**", authorize)
    def token(rt):
        log["token"].append({k: v[0] for k, v in parse_qs(rt.request.post_data).items()}); reply(rt, {"access_token": "s"})
    c.route("https://accounts.spotify.com/api/token", token)
    c.route("https://api.spotify.com/**", spotify); c.route("https://www.googleapis.com/youtube/**", youtube)
    c.route("https://accounts.google.com/gsi/client", lambda rt: rt.fulfill(content_type="application/javascript", body=GIS))
    p.reload()
def show(p): p.click("#s-pl"); p.evaluate("l=>plGoster('Deneme listesi',l)", SONGS)
def press(p, name): p.locator("#izgara .aktarsatir button", has_text=name).click()
def done(p, text): p.wait_for_function("t=>document.querySelector('#izgara .aktar')?.innerText.includes(t)", arg=text, timeout=20000); return p.inner_text("#izgara .aktar")
def reset():
    for k in ("auth", "token", "create", "add"): log[k].clear()
    log["search"] = 0; mode.update(deny=False, state=None, fail_add=0, quota_after=99)

with app() as (p, err, calls):
    wire(p, 'window.SONIVA_AKTARIM={spotifyClientId:"",youtubeClientId:""};'); show(p)
    r.check("düğmeler playlist'in altında", p.evaluate("document.querySelector('#izgara').lastElementChild.className.includes('aktarsatir')"))
    press(p, "Spotify'a aktar"); r.check("ayarsızken eski elle aktarma çalışıyor", p.locator("#izgara .aktar textarea").count() == 1)
with app() as (p, err, calls):
    wire(p); reset(); show(p); press(p, "Spotify'a aktar"); text = done(p, "Playlist hazır!")
    a, t = log["auth"][0], log["token"][0]
    ch = base64.urlsafe_b64encode(hashlib.sha256(t["code_verifier"].encode()).digest()).decode().rstrip("=")
    r.check("Spotify PKCE akışı", a["code_challenge"] == ch and a["code_challenge_method"] == "S256" and "client_secret" not in t)
    r.check("yalnız gizli playlist izni", a["scope"] == "playlist-modify-private" and a["redirect_uri"] == SITE and log["create"][0]["public"] is False)
    r.check("tek playlist, tekrarsız ekleme", len(log["create"]) == 1 and log["add"] == [["spotify:track:1", "spotify:track:2"]], str(log["add"]))
    r.check("bulunamayan şarkı bildiriliyor", "Yok Şarkı" in text and "2/3" in text, text)
    r.check("playlist bağlantısı", p.locator("#izgara .aktar a").get_attribute("href") == "https://open.spotify.com/playlist/PL1")
    r.check("adres ve geçici veri temizlendi", "code=" not in p.url and p.evaluate("localStorage.getItem('aktarim_bekleyen')") is None)
    r.check("belirteç saklanmıyor", p.evaluate("!JSON.stringify({...localStorage,...sessionStorage}).includes('\"s\"')"))
    p.set_viewport_size({"width": 360, "height": 740}); p.locator("#izgara .aktar").scroll_into_view_if_needed()
    r.check("mobilde taşma yok", p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1)
    if len(sys.argv) > 1: p.screenshot(path=sys.argv[1])
    p.select_option("#dil", "en", force=True); p.wait_for_timeout(200); r.check("sonuç çevriliyor", "Playlist ready!" in p.inner_text("#izgara .aktar"))
    p.select_option("#dil", "tr", force=True)
    reset(); mode["deny"] = True; show(p); press(p, "Spotify'a aktar"); done(p, "izni verilmedi")
    r.check("izin reddi", not log["create"])
    p.locator("#izgara .aktar .yedek").click()
    r.check("başarısız aktarımda TuneMyMusic yedeği", p.locator("#izgara .aktar a").get_attribute("href").endswith("freetext-to-spotify") and "Şarkı 1" in p.input_value("#izgara .aktar textarea"))
    reset(); mode["state"] = "sahte"; show(p); press(p, "Spotify'a aktar"); done(p, "doğrulanamadı")
    r.check("sahte state reddediliyor", not log["token"] and not log["create"])
    reset(); mode["fail_add"] = 1; show(p); press(p, "Spotify'a aktar"); done(p, "tamamlanamadı")
    p.locator("#izgara .aktar button", has_text="Tekrar dene").click(); done(p, "Playlist hazır!")
    r.check("tekrar denemede ikinci playlist açılmıyor", len(log["create"]) == 1 and len(log["add"]) == 1)
    reset(); show(p); press(p, "YouTube Music'e aktar"); text = done(p, "Playlist hazır!")
    r.check("YouTube: gizli playlist ve tekrarsız ekleme", len(log["create"]) == 1 and log["create"][0]["status"]["privacyStatus"] == "private" and log["add"] == ["v1", "v2"], str(log["add"]))
    r.check("başarılı aktarımda yedek düğmesi kalkıyor", p.locator("#izgara .aktar .yedek").count() == 0)
    r.check("YouTube Music bağlantısı", p.locator("#izgara .aktar a").get_attribute("href") == "https://music.youtube.com/playlist?list=YTPL")
    reset(); p.evaluate("localStorage.removeItem('ytbul')"); mode["quota_after"] = 1; show(p); press(p, "YouTube Music'e aktar"); done(p, "kotası doldu")
    r.check("kota dolunca bulunanlar ekleniyor ve bildiriliyor", log["add"] == ["v1"])
    reset(); p.evaluate("localStorage.removeItem('ytbul')"); mode["quota_after"] = 0; show(p); press(p, "YouTube Music'e aktar"); done(p, "kotası doldu")
    r.check("hiç arama yapılamazsa boş playlist açılmıyor", not log["create"])
    harness_orig = harness.deezer
    harness.deezer = lambda path: {"data": [{"id": 7, "name": "Tarkan", "nb_fan": 100000}]} if path.startswith("/search/artist") else harness_orig(path)
    calls.clear(); p.click("#plac"); p.fill("#pl", "Tarkan"); p.press("#pl", "Enter")
    p.wait_for_function("document.querySelector('#durum').textContent.startsWith('Tarkan:')", timeout=15000)
    r.check("sanatçıya göre playlist", "/artist/7/top" in calls)
    r.check("sayfa hatası yok", not err, "; ".join(err[:3]))
r.done()
