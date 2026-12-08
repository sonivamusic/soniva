// Deezer (JSONP) ve cihazda saklanan veriler. Deneme sürümü kendi anahtarlarını (y_*) kullanır; klasik sürümün verisine yazmaz.
import { useSyncExternalStore } from "react";
export type Sanatci = { id: number; name: string; picture_medium?: string; picture_xl?: string; nb_fan?: number };
export type Album = { id: number; title?: string; cover_small?: string; cover_medium?: string; cover_xl?: string; release_date?: string; record_type?: string; duration?: number; artist?: Sanatci; tracks?: { data: Sarki[] } };
export type Sarki = { id: number; title: string; preview?: string; duration?: number; artist: Sanatci; album: Album };
export type Liste = { id: number; title: string; picture_medium?: string; picture_xl?: string; nb_tracks?: number; tracks?: { data: Sarki[] } };
export type Benim = { id: number; ad: string; aciklama?: string; simge?: string; renk?: string; foto?: string; l: Sarki[] };

const zamanlar: number[] = []; const bellek = new Map<string, Promise<any>>(); let no = 0;
async function sira() { for (;;) { const s = Date.now(); while (zamanlar.length && s - zamanlar[0] > 5000) zamanlar.shift(); if (zamanlar.length < 45) { zamanlar.push(s); return; } await new Promise(r => setTimeout(r, 200)); } }
function jsonp(yol: string): Promise<any> {
  return new Promise((ok, hata) => {
    const ad = "dz" + Date.now() + "_" + ++no, s = document.createElement("script"), w = window as any;
    const bitir = () => { clearTimeout(t); delete w[ad]; s.remove(); };
    const t = setTimeout(() => { bitir(); hata(Error("zaman aşımı")); }, 10000);
    w[ad] = (d: any) => { bitir(); d.error ? hata(Error(d.error.message)) : ok(d); };
    s.onerror = () => { bitir(); hata(Error("bağlantı hatası")); };
    s.src = "https://api.deezer.com/" + yol + (yol.includes("?") ? "&" : "?") + "output=jsonp&callback=" + ad; document.body.append(s);
  });
}
export function api<T = any>(yol: string, taze = false): Promise<T> {
  if (!taze && bellek.has(yol)) return bellek.get(yol)!;
  const p = sira().then(() => jsonp(yol)); bellek.set(yol, p); p.catch(() => bellek.delete(yol));
  setTimeout(() => bellek.delete(yol), 10 * 60000); return p;
}
// Listeler güncel kalsın: uygulama açıkken 10 dakikada bir ve arka plandan 10 dakikadan uzun süre sonra dönünce yeniden istenir
const TAZE = 10 * 60000; let sonTaze = Date.now();
export function tazele() { sonTaze = Date.now(); bellek.clear(); dispatchEvent(new Event("soniva-tazele")); }
const bak = () => { if (!document.hidden && navigator.onLine && Date.now() - sonTaze >= TAZE) tazele(); };
setInterval(bak, 60000); document.addEventListener("visibilitychange", bak); addEventListener("pageshow", bak); addEventListener("online", bak);
export const resimUygun = (u?: string) => (u && /^https:\/\/[a-z0-9.-]+\.dzcdn\.net\//.test(u) ? u : "");

export type Ben = { ad?: string; simge?: string; foto?: string; hakkinda?: string; renk?: string; kapak?: string; turler?: string[]; cerceve?: string };
export type Durum = { fav: { sarki: Sarki[]; sanatci: Sanatci[]; album: Album[]; liste: Liste[] }; listeler: Benim[]; gecmis: Sarki[]; ben: Ben; aramalar: string[]; tema: string; oto?: boolean; renkli?: boolean; ton: number; gecmisAcik: boolean; otoSonraki: boolean; ses: number };
export const sade = (p: Sarki): Sarki => ({ id: p.id, title: p.title, duration: p.duration || 0, preview: p.preview || "", artist: { id: p.artist.id, name: p.artist.name }, album: { id: p.album?.id || 0, title: p.album?.title || "", cover_small: p.album?.cover_small || "", cover_medium: p.album?.cover_medium || "", cover_xl: p.album?.cover_xl || "" } });
export const oku = (k: string): any => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const yazK = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { bildir("Cihazda yer kalmadı; değişiklik kaydedilemedi."); } };
export const dizi = (v: any): any[] => (Array.isArray(v) ? v : []);
export const sarkilar = (v: any): Sarki[] => dizi(v).filter(p => p && p.id && typeof p.title == "string" && p.artist).map(p => ({ ...p, album: p.album || { id: 0 } }));
// Favori şarkılar, listeler, son dinlenenler ve profil klasik sürümle ORTAKTIR (aynı anahtarlar, aynı hesap belgesi).
function ortak() { return { sarki: sarkilar(oku("fav")), listeler: dizi(oku("listeler")).filter(x => x && x.ad).map(x => ({ ...x, l: sarkilar(x.l) })) as Benim[], gecmis: sarkilar(oku("son")), ben: (oku("ben") || {}) as Ben }; }
export const yerelDegisti = { f: () => {} };
function ilk(): Durum {
  const v = oku("y_veri") || {};
  // ilk deneme sürümünde ayrı tutulan favori, liste ve geçmiş bir kez ortak kayda eklenir
  if (v.listeler || v.gecmis || v.fav?.sarki) {
    const ekle = (k: string, l: any, en: number) => { const a = dizi(oku(k)), y = dizi(l).filter(x => !a.some(z => z.id === x.id)); if (y.length) { yazK(k, [...a, ...y].slice(0, en)); try { localStorage.setItem("kirli", String(Date.now())); } catch {} } };
    ekle("fav", v.fav?.sarki, 500); ekle("listeler", v.listeler, 200); ekle("son", v.gecmis, 30);
    delete v.listeler; delete v.gecmis; if (v.fav) delete v.fav.sarki; yazK("y_veri", v);
  }
  const o = ortak();
  return { aramalar: [], tema: "aurora", ton: 0, gecmisAcik: true, otoSonraki: true, ses: 1, ...v, fav: { sanatci: [], album: [], liste: [], ...v.fav, sarki: o.sarki }, listeler: o.listeler, gecmis: o.gecmis, ben: o.ben };
}
let durum = ilk(); const dinleyen = new Set<() => void>();
export const al = () => durum;
const yay = () => dinleyen.forEach(x => x());
export function degistir(f: (d: Durum) => Partial<Durum>, uzaktan = false) {
  const once = durum; durum = { ...durum, ...f(durum) }; if (durum.gecmis.length > 30) durum.gecmis = durum.gecmis.slice(0, 30);
  const { listeler, gecmis, ben, fav, ...kalan } = durum; const { sarki, ...digerFav } = fav;
  let degisti = false; const k = (ad: string, yeni: unknown, eski: unknown) => { if (yeni !== eski) { yazK(ad, yeni); degisti = true; } };
  k("fav", sarki, once.fav.sarki); k("listeler", listeler, once.listeler); k("son", gecmis, once.gecmis); k("ben", ben, once.ben);
  if (fav.sanatci !== once.fav.sanatci || fav.album !== once.fav.album || fav.liste !== once.fav.liste) degisti = true;
  yazK("y_veri", { ...kalan, fav: digerFav }); yay(); if (degisti && !uzaktan) yerelDegisti.f();
}
// klasik sürüm başka sekmede değiştirirse burada da güncellenir
addEventListener("storage", e => { if (["fav", "listeler", "son", "ben"].includes(e.key || "")) { const o = ortak(); durum = { ...durum, fav: { ...durum.fav, sarki: o.sarki }, listeler: o.listeler, gecmis: o.gecmis, ben: o.ben }; yay(); } });
export const useDurum = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, al);
export function favDegistir(tur: keyof Durum["fav"], o: any) {
  const var_ = (durum.fav[tur] as any[]).some(x => x.id === o.id);
  degistir(d => ({ fav: { ...d.fav, [tur]: var_ ? (d.fav[tur] as any[]).filter(x => x.id !== o.id) : [o, ...(d.fav[tur] as any[])] } }));
  bildir(var_ ? "Favorilerden çıkarıldı" : "Favorilere eklendi");
}
let bildirimF: (m: string) => void = () => {};
export const bildirimBagla = (f: (m: string) => void) => { bildirimF = f; };
export function bildir(m: string) { bildirimF(m); }

// ISO hafta adı (haftalık oyun sıralaması için): örn. 2026-W49
export const haftaAdi = (d = new Date()) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); const y = t.getUTCFullYear(); return y + "-W" + String(Math.ceil(((+t - +new Date(Date.UTC(y, 0, 1))) / 864e5 + 1) / 7)).padStart(2, "0"); };
// "Arkadaşa gönder" penceresini hesap.tsx bağlar
export const gonderAc = { f: (_tip: "sarki" | "liste", _ad: string, _l: Sarki[], _skor?: number) => {} };

// arkadaşlara görünen son etkinlikler (yeni playlist açma, oyun puanı): en çok 20, cihazda ve profilde
export function olayEkle(o: { tip: "liste" | "oyun"; ad: string; p?: number }) { try { const l = JSON.parse(localStorage.getItem("y_olay") || "[]"); localStorage.setItem("y_olay", JSON.stringify([{ ...o, ad: o.ad.slice(0, 60), t: Date.now() }, ...(Array.isArray(l) ? l : [])].slice(0, 20))); yerelDegisti.f(); } catch {} }
