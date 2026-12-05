// Playlist'i resmi Spotify Web API (OAuth 2.0 PKCE) ve YouTube Data API (Google belirteci) ile aktarma. Belirteç yalnızca bellekte tutulur.
import { useSyncExternalStore } from "react";
import { Sarki, sade } from "./veri";
import { Pencere } from "./bilesen";
const AYAR = () => (window as any).SONIVA_AKTARIM || {};
const duz = (t: string) => t.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");
const yalin = (t: string) => duz(t.replace(/\([^)]*\)|\[[^\]]*\]| - .*$/g, "")) || duz(t);
const html = (t: string) => String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
type H = "spotify" | "youtube";
type D = { acik: boolean; ad: string; l: Sarki[]; h: H | null; mesaj: string; ilerle: [number, number] | null; eksik: Sarki[]; url: string; eklenen: string; tekrar: null | (() => void); baglan: null | (() => void) };
const bos: D = { acik: false, ad: "", l: [], h: null, mesaj: "", ilerle: null, eksik: [], url: "", eklenen: "", tekrar: null, baglan: null };
let d = bos; const dinleyen = new Set<() => void>(); const koy = (y: Partial<D>) => { d = { ...d, ...y }; dinleyen.forEach(f => f()); };
const useD = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => d);
export function aktarAc(ad: string, l: Sarki[]) { koy({ ...bos, acik: true, ad, l }); if (AYAR().youtubeClientId) gis().catch(() => {}); }
class Hata extends Error { constructor(m: string, public tur: string) { super(m); } }
async function iste(url: string, t: string, govde?: unknown, deneme = 0): Promise<any> {
  let r: Response; try { r = await fetch(url, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + t, ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined }); } catch { throw new Hata("İnternet bağlantısı kurulamadı.", "ag"); }
  if (r.status == 429 && deneme < 3) { await new Promise(z => setTimeout(z, Math.min(+(r.headers.get("Retry-After") || 2), 30) * 1000)); return iste(url, t, govde, deneme + 1); }
  const v = await r.json().catch(() => ({})); if (r.ok) return v; const n = v.error?.errors?.[0]?.reason || "";
  if (r.status == 401) throw new Hata("Oturumun süresi doldu. Aktarma düğmesine tekrar bas.", "oturum");
  if (/quota|rateLimit|dailyLimit/i.test(n)) throw new Hata("YouTube günlük kotası doldu. Yarın tekrar dene.", "kota");
  if (n == "youtubeSignupRequired") throw new Hata("Önce bu Google hesabında bir YouTube kanalı oluşturmalısın.", "kanal");
  if (r.status == 403 && url.includes("spotify")) throw new Hata("Spotify bu hesaba izin vermedi. Hesap uygulamanın kullanıcı listesinde olmalı.", "izin");
  throw new Hata("Aktarım tamamlanamadı.", "diger");
}
const SP = "https://api.spotify.com/v1", YT = "https://www.googleapis.com/youtube/v3";
const platform = {
  spotify: {
    async bul(p: Sarki, t: string) { const ad = yalin(p.title), san = duz(p.artist.name), tn = (s: string) => s.replace(/"/g, " "); for (const q of ['track:"' + tn(p.title) + '" artist:"' + tn(p.artist.name) + '"', p.artist.name + " " + p.title]) { const v = await iste(SP + "/search?type=track&limit=5&q=" + encodeURIComponent(q.slice(0, 240)), t); const x = (v.tracks?.items || []).find((s: any) => { const b = yalin(s.name); return (b.includes(ad) || ad.includes(b)) && s.artists.some((a: any) => { const c = duz(a.name); return c && (c.includes(san) || san.includes(c)); }); }); if (x) return x.uri as string; } return null; },
    async olustur(ad: string, t: string) { const v = await iste(SP + "/me/playlists", t, { name: ad, description: "SONİVA ile oluşturuldu", public: false }); return { id: v.id, url: "https://open.spotify.com/playlist/" + encodeURIComponent(v.id) }; },
    parti: 100, ekle: (id: string, u: string[], t: string) => iste(SP + "/playlists/" + encodeURIComponent(id) + "/items", t, { uris: u }),
  },
  youtube: {
    async bul(p: Sarki, t: string) { let c: any = {}; try { c = JSON.parse(localStorage.getItem("ytbul") || "{}"); } catch {} const e = c[p.id]; if (e && Date.now() - e.t < 30 * 864e5) return e.v as string; const v = await iste(YT + "/search?part=snippet&type=video&videoCategoryId=10&maxResults=5&q=" + encodeURIComponent(p.artist.name + " " + p.title), t); const ad = yalin(p.title), san = duz(p.artist.name); const x = (v.items || []).find((s: any) => { const b = duz(html(s.snippet.title)), k = duz(html(s.snippet.channelTitle)); return b.includes(ad) && (b.includes(san) || k.includes(san)); }); if (!x) return null; c[p.id] = { v: x.id.videoId, t: Date.now() }; try { localStorage.setItem("ytbul", JSON.stringify(c)); } catch {} return x.id.videoId as string; },
    async olustur(ad: string, t: string) { const v = await iste(YT + "/playlists?part=snippet,status", t, { snippet: { title: ad, description: "SONİVA ile oluşturuldu" }, status: { privacyStatus: "private" } }); return { id: v.id, url: "https://music.youtube.com/playlist?list=" + encodeURIComponent(v.id) }; },
    parti: 1, ekle: (id: string, u: string[], t: string) => iste(YT + "/playlistItems?part=snippet", t, { snippet: { playlistId: id, resourceId: { kind: "youtube#video", videoId: u[0] } } }),
  },
};
let calisiyor = false; const isler = new Map<string, { bulunan: Map<number, string>; eklenen: Set<string>; liste: any }>();
const tekil = (l: Sarki[]) => { const g = new Set<string | number>(); return l.filter(p => { const a = duz(p.artist.name) + "|" + duz(p.title); if (g.has(a) || g.has(p.id)) return false; g.add(a).add(p.id); return true; }); };
async function yap(h: H, ad: string, sarkilar: Sarki[], t: string) {
  if (calisiyor) return; calisiyor = true; const P = platform[h], l = tekil(sarkilar), k = h + "|" + ad + "|" + l.map(x => x.id).join();
  const j = isler.get(k) || { bulunan: new Map(), eklenen: new Set<string>(), liste: null }; isler.set(k, j); const eksik: Sarki[] = []; let sorun: any = null; koy({ eksik: [], url: "", eklenen: "", tekrar: null, baglan: null });
  try {
    for (let i = 0; i < l.length; i++) { const s = l[i]; koy({ mesaj: `Şarkılar aranıyor: ${i + 1}/${l.length}`, ilerle: [i, l.length] }); if (j.bulunan.has(s.id)) continue; try { const u = await P.bul(s, t); if (u) j.bulunan.set(s.id, u); else eksik.push(s); } catch (e: any) { if (e.tur != "kota" || !j.bulunan.size) throw e; sorun = e; break; } }
    const uri = [...new Set(l.map(s => j.bulunan.get(s.id)).filter(Boolean))] as string[];
    if (!uri.length) koy({ mesaj: "Hiçbir şarkı bulunamadı; playlist oluşturulmadı." });
    else { if (!j.liste) { koy({ mesaj: "Playlist oluşturuluyor…" }); j.liste = await P.olustur(ad.slice(0, 100).replace(/[<>]/g, "") || "SONİVA", t); } const kalan = uri.filter(u => !j.eklenen.has(u)); for (let i = 0; i < kalan.length; i += P.parti) { const g = kalan.slice(i, i + P.parti); koy({ mesaj: `Şarkılar ekleniyor: ${j.eklenen.size}/${uri.length}`, ilerle: [j.eklenen.size, uri.length] }); await P.ekle(j.liste.id, g, t); g.forEach(u => j.eklenen.add(u)); } koy({ mesaj: sorun ? sorun.message : "Playlist hazır!" }); if (!sorun) isler.delete(k); }
  } catch (e: any) { sorun = e; koy({ mesaj: e instanceof Hata ? e.message : "Aktarım tamamlanamadı." }); }
  koy({ ilerle: null, eksik, url: j.liste?.url || "", eklenen: j.liste ? `${j.eklenen.size}/${l.length} şarkı eklendi.` : "", tekrar: sorun && sorun.tur != "oturum" ? () => yap(h, ad, sarkilar, t) : null }); calisiyor = false;
}
const BEKLEYEN = "y_aktarim_bekleyen";
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const donusAdresi = () => location.origin + location.pathname.replace(/index\.html$/, "");
async function spotify() {
  koy({ h: "spotify", mesaj: "Spotify hesabına yönlendiriliyorsun…" }); const dogrulayici = b64(crypto.getRandomValues(new Uint8Array(64))), durum = b64(crypto.getRandomValues(new Uint8Array(16))); const ozet = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(dogrulayici)));
  try { localStorage.setItem(BEKLEYEN, JSON.stringify({ ad: d.ad, l: d.l.map(sade), dogrulayici, durum, t: Date.now() })); } catch { koy({ mesaj: "Aktarım tamamlanamadı." }); return; }
  location.assign("https://accounts.spotify.com/authorize?" + new URLSearchParams({ client_id: AYAR().spotifyClientId, response_type: "code", redirect_uri: donusAdresi(), scope: "playlist-modify-private", code_challenge_method: "S256", code_challenge: ozet, state: durum }));
}
export async function spotifyDonus() {
  const q = new URLSearchParams(location.search); if (!q.has("state") || !(q.has("code") || q.has("error"))) return; history.replaceState(null, "", location.pathname + location.hash);
  let b: any = null; try { b = JSON.parse(localStorage.getItem(BEKLEYEN)!); localStorage.removeItem(BEKLEYEN); } catch {}
  const gecerli = b && b.durum === q.get("state") && Date.now() - b.t < 6e5 && Array.isArray(b.l);
  koy({ ...bos, acik: true, h: "spotify", ad: gecerli ? b.ad : "", l: gecerli ? b.l : [] });
  if (!gecerli) return koy({ mesaj: "Oturum doğrulanamadı. Aktarma düğmesine tekrar bas." }); if (q.has("error")) return koy({ mesaj: "Bağlantı izni verilmedi." });
  try { const r = await fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code")!, redirect_uri: donusAdresi(), client_id: AYAR().spotifyClientId, code_verifier: b.dogrulayici }) }); const v = await r.json(); if (!r.ok || !v.access_token) throw 0; await yap("spotify", b.ad, b.l, v.access_token); } catch { koy({ mesaj: "Oturum doğrulanamadı. Aktarma düğmesine tekrar bas." }); }
}
let gisS: Promise<unknown> | null = null;
function gis() { const w = window as any; if (w.google?.accounts?.oauth2) return Promise.resolve(); return (gisS ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement("script"), { src: "https://accounts.google.com/gsi/client", onload: ok, onerror: () => { gisS = null; no(Error()); } })))); }
async function youtube() {
  const { ad, l } = d; koy({ h: "youtube", mesaj: "Google bağlantısı hazırlanıyor…" }); try { await gis(); } catch { return koy({ mesaj: "İnternet bağlantısı kurulamadı." }); }
  const baglan = () => (window as any).google.accounts.oauth2.initTokenClient({ client_id: AYAR().youtubeClientId, scope: "https://www.googleapis.com/auth/youtube", callback: (v: any) => { if (!v.access_token) return koy({ mesaj: "Bağlantı izni verilmedi." }); yap("youtube", ad, l, v.access_token); }, error_callback: () => koy({ mesaj: "Giriş penceresi açılamadı veya kapatıldı." }) }).requestAccessToken();
  koy({ mesaj: "YouTube'un günlük kotası sınırlıdır; büyük listelerde bazı şarkılar ertesi güne kalabilir.", baglan }); baglan();
}
export function AktarPenceresi() {
  const s = useD(); if (!s.acik) return null; const metin = s.l.map(p => p.artist.name + " - " + p.title).join("\n");
  return <Pencere baslik="Playlist'i aktar" kapat={() => koy({ acik: false })}><div className="hesapic">
    <div className="dugmeler">{AYAR().spotifyClientId && <button className="dugme" disabled={!s.l.length || calisiyor} onClick={spotify}>Spotify'a aktar</button>}{AYAR().youtubeClientId && <button className="dugme" disabled={!s.l.length || calisiyor} onClick={youtube}>YouTube Music'e aktar</button>}</div>
    <p role="status">{s.mesaj}</p>{s.ilerle && <progress value={s.ilerle[0]} max={s.ilerle[1]} />}{s.baglan && <button className="dugme" onClick={s.baglan}>Google hesabına bağlan ve aktar</button>}
    {s.eklenen && <p>{s.eklenen}</p>}{s.url && <a className="dugme ikincil" href={s.url} target="_blank" rel="noopener">Playlist'i aç</a>}{s.tekrar && <button className="dugme ikincil" onClick={s.tekrar}>Tekrar dene</button>}
    {!!s.eksik.length && <><p>Bulunamayan şarkılar:</p><ul translate="no">{s.eksik.map(p => <li key={p.id}>{p.artist.name} - {p.title}</li>)}</ul></>}
    {!!s.l.length && <details><summary>Elle aktar (TuneMyMusic)</summary><textarea readOnly rows={6} value={metin} translate="no" aria-label="Şarkı listesi" /><div className="dugmeler"><button className="dugme ikincil" onClick={() => navigator.clipboard.writeText(metin).then(() => koy({ mesaj: "Kopyalandı" }), () => koy({ mesaj: "Metni elle kopyala" }))}>Listeyi kopyala</button><a className="dugme ikincil" href="https://www.tunemymusic.com/transfer/freetext-to-spotify" target="_blank" rel="noopener">TuneMyMusic'i aç</a></div></details>}
  </div></Pencere>;
}
