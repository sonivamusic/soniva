// Spotify'da şu an çalan şarkı: kullanıcı kendi hesabını bağlar (PKCE, yalnızca "user-read-currently-playing").
// SONİVA açıkken 15 sn'de bir bakılır. İsteğe bağlı: takipleştiğin arkadaşlara gösterilir (canli/{ad}), son dinlenenlere eklenir.
// Anahtar (token) yalnızca bu cihazın localStorage'ında durur, buluta yazılmaz.
import { useSyncExternalStore } from "react";
import { useEffect, useState } from "react";
import { al, api, bildir, degistir, oku, sade, Sarki } from "./veri";
import { canliYaz, canliIzle, useHesap } from "./hesap";
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
import { donusAdresi } from "./aktarim";

type Tok = { a: string; r: string; e: number };
type Cal = { id: string; b: string; a: string; u: string; p: number };
type S = { bagli: boolean; cur: Cal | null; hata: string; ayar: { gor: boolean; son: boolean } };
const K = "y_sp_token", B = "y_sp_bekleyen", A = "y_sp";
const AYAR = () => (window as any).SONIVA_AKTARIM || {};
const b64 = (b: Uint8Array | ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jeton = (): Tok | null => { const t = oku(K); return t && typeof t.a == "string" && typeof t.r == "string" && Number.isFinite(t.e) ? t : null; };
const ayarOku = () => { const x = oku(A) || {}; return { gor: x.gor === true, son: x.son !== false }; };
let s: S = { bagli: !!jeton(), cur: null, hata: "", ayar: ayarOku() };
const dinleyen = new Set<() => void>(); const koy = (y: Partial<S>) => { s = { ...s, ...y }; dinleyen.forEach(f => f()); };
export const useSp = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, () => s);
export const spAyarla = (y: Partial<S["ayar"]>) => { const a = { ...s.ayar, ...y }; yazK(A, a); koy({ ayar: a }); if (!a.gor) yayinla(null, true); else if (s.cur) yayinla(s.cur, true); };
export const spVar = () => !!AYAR().spotifyClientId;

export async function spBaglan() {
  const dogrulayici = b64(crypto.getRandomValues(new Uint8Array(64))), durum = b64(crypto.getRandomValues(new Uint8Array(16))), ozet = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(dogrulayici)));
  try { localStorage.setItem(B, JSON.stringify({ dogrulayici, durum, t: Date.now() })); } catch { return bildir("Bağlanılamadı."); }
  location.assign("https://accounts.spotify.com/authorize?" + new URLSearchParams({ client_id: AYAR().spotifyClientId, response_type: "code", redirect_uri: donusAdresi(), scope: "user-read-currently-playing", code_challenge_method: "S256", code_challenge: ozet, state: durum }));
}
export const spKes = () => { try { localStorage.removeItem(K); } catch {} yayinla(null, true); koy({ bagli: false, cur: null, hata: "" }); };
const kaydet = (v: any, eski?: string) => { if (!v?.access_token) throw 0; const t: Tok = { a: v.access_token, r: v.refresh_token || eski || "", e: Date.now() + (Number(v.expires_in) || 3600) * 1000 }; yazK(K, t); return t; };
async function jetonIste(govde: Record<string, string>) { const r = await fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...govde, client_id: AYAR().spotifyClientId }) }); return { ok: r.ok, v: await r.json().catch(() => ({})) }; }
// Spotify'dan dönüş: bizim başlattığımız bağlantıysa true döner (aktarım dönüşü çalışmaz)
export function spDonus(): boolean {
  const q = new URLSearchParams(location.search), st = q.get("state"); let b: any = null; try { b = JSON.parse(localStorage.getItem(B) || "null"); } catch {}
  if (!st || !b || b.durum !== st) return false; history.replaceState(null, "", location.pathname + location.hash); try { localStorage.removeItem(B); } catch {}
  if (q.has("error") || !q.get("code") || Date.now() - b.t > 6e5) { koy({ hata: "Spotify bağlantısı kurulamadı." }); return true; }
  jetonIste({ grant_type: "authorization_code", code: q.get("code")!, redirect_uri: donusAdresi(), code_verifier: b.dogrulayici }).then(({ ok, v }) => { if (!ok) throw 0; kaydet(v); koy({ bagli: true, hata: "" }); bildir("Spotify bağlandı"); yokla(); }).catch(() => koy({ hata: "Spotify bağlantısı kurulamadı." }));
  return true;
}
async function erisim(): Promise<string | null> {
  const t = jeton(); if (!t) return null; if (t.e - Date.now() > 3e4) return t.a;
  try { const { ok, v } = await jetonIste({ grant_type: "refresh_token", refresh_token: t.r }); if (!ok) { if (v?.error === "invalid_grant") spKes(); return null; } return kaydet(v, t.r).a; } catch { return null; }
}
let sonYazim = 0, yayinda = "", eklenen = "", bekle = 0, calisiyor = false;
function yayinla(c: Cal | null, zorla = false) {
  if (!s.ayar.gor || !c) { if (yayinda) { yayinda = ""; canliYaz(null); } return; }
  if (!zorla && yayinda === c.id && Date.now() - sonYazim < 45000) return;
  yayinda = c.id; sonYazim = Date.now(); canliYaz({ b: c.b.slice(0, 120), a: c.a.slice(0, 120), u: c.u.slice(0, 120) });
}
// Spotify şarkısını Deezer'da bulup son dinlenenlere ekler (10 sn'den fazla dinlendiyse)
async function gecmiseEkle(c: Cal) {
  if (!s.ayar.son || !al().gecmisAcik || eklenen === c.id || c.p < 10000) return; eklenen = c.id;
  try { const a = c.a.split(", ")[0].replace(/"/g, ""), r = await api<{ data: Sarki[] }>("search?limit=1&q=" + encodeURIComponent(`artist:"${a}" track:"${c.b.replace(/"/g, "")}"`)); const p = r.data?.[0]; if (p?.preview && p.artist) degistir(d => ({ gecmis: [sade(p), ...d.gecmis.filter(x => x.id !== p.id)].slice(0, 30) })); } catch {}
}
export async function yokla() {
  if (calisiyor || Date.now() < bekle || !jeton()) return; calisiyor = true;
  try {
    const t = await erisim(); if (!t) return;
    const r = await fetch("https://api.spotify.com/v1/me/player/currently-playing?additional_types=track", { headers: { Authorization: "Bearer " + t } });
    if (r.status === 429) { bekle = Date.now() + (Number(r.headers.get("Retry-After")) || 30) * 1000; return; }
    if (r.status === 401) { try { const j = jeton(); if (j) yazK(K, { ...j, e: 0 }); } catch {} return; }
    if (r.status === 403) { koy({ hata: "Spotify bu hesaba izin vermedi. Geliştirici panelinde kullanıcı olarak eklenmen gerekebilir." }); bekle = Date.now() + 6e5; return; }
    if (r.status === 204 || !r.ok) { koy({ cur: null, hata: "" }); yayinla(null); return; }
    const j = await r.json(), i = j?.item;
    if (!j?.is_playing || !i || i.type !== "track" || typeof i.id != "string") { koy({ cur: null, hata: "" }); yayinla(null); return; }
    const c: Cal = { id: i.id, b: String(i.name || "").slice(0, 120), a: (Array.isArray(i.artists) ? i.artists : []).map((x: any) => String(x?.name || "")).join(", ").slice(0, 120), u: typeof i.external_urls?.spotify == "string" && i.external_urls.spotify.startsWith("https://open.spotify.com/") ? i.external_urls.spotify : "", p: Number(j.progress_ms) || 0 };
    koy({ cur: c, hata: "" }); yayinla(c); gecmiseEkle(c);
  } catch { /* ağ hatası: sonraki turda yeniden denenir */ } finally { calisiyor = false; }
}
export function spBaslat() {
  if (!spVar()) return; yokla(); setInterval(() => { if (document.visibilityState === "visible") yokla(); }, 15000);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") yokla(); });
}

// Profil sayfasındaki kart
export function SpotifyKarti() {
  const x = useSp(), h = useHesap(); if (!spVar()) return null;
  const girisli = h.durum === "acik" && !!h.ad;
  return <section className="panel spkart"><h2>Spotify</h2>
    {!x.bagli ? <><p className="soluk">Spotify'da çalan şarkın burada görünür; istersen takipleştiğin arkadaşlarına da gösterilir.</p>
      <button className="dugme" onClick={spBaglan}>Spotify'ı bağla</button>
      <small className="soluk">Spotify'ın geliştirici kuralları nedeniyle şimdilik yalnızca geliştirici panelinde eklenen hesaplar bağlanabilir.</small></> : <>
      <p className="spsimdi">{x.cur ? <><span translate="yes">🟢 Şu an Spotify'da çalıyor: </span><b translate="no">{x.cur.b + " · " + x.cur.a}</b></> : <span translate="yes">Şu an Spotify'da bir şey çalmıyor.</span>}</p>
      {girisli && <label className="ayar"><span>Takipleştiğim arkadaşlar şu an çalan şarkımı görsün</span><input type="checkbox" checked={x.ayar.gor} onChange={e => spAyarla({ gor: e.target.checked })} /></label>}
      <label className="ayar"><span>Spotify'da dinlediklerimi son dinlenenlere ekle</span><input type="checkbox" checked={x.ayar.son} onChange={e => spAyarla({ son: e.target.checked })} /></label>
      <small className="soluk">Yalnızca SONİVA açıkken kontrol edilir. Bağlantı bilgisi bu cihazda saklanır.</small>
      <button className="dugme ikincil" onClick={spKes}>Bağlantıyı kes</button></>}
    {x.hata && <p role="alert">{x.hata}</p>}</section>;
}
// Arkadaşın Spotify'da çalan şarkısı (yalnızca karşılıklı takipleşilenler okuyabilir; 90 sn'den eskiyse gösterilmez)
export function useSpArkadas(ad: string) {
  const [v, setV] = useState<any>(null), [, tik] = useState(0);
  useEffect(() => { setV(null); const k = canliIzle(ad, setV); const i = setInterval(() => tik(n => n + 1), 3e4); return () => { k(); clearInterval(i); }; }, [ad]);
  return v && Number.isSafeInteger(v.t) && Date.now() - v.t < 9e4 && typeof v.b == "string" && typeof v.a == "string" ? { b: v.b.slice(0, 120), a: v.a.slice(0, 120), u: typeof v.u == "string" && v.u.startsWith("https://open.spotify.com/") ? v.u : "" } : null;
}
