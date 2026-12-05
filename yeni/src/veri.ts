// Deezer (JSONP) ve cihazda saklanan veriler. Deneme sürümü kendi anahtarlarını (y_*) kullanır; klasik sürümün verisine yazmaz.
import { useSyncExternalStore } from "react";
export type Sanatci = { id: number; name: string; picture_medium?: string; picture_xl?: string; nb_fan?: number };
export type Album = { id: number; title?: string; cover_small?: string; cover_medium?: string; cover_xl?: string; release_date?: string; record_type?: string; duration?: number; artist?: Sanatci; tracks?: { data: Sarki[] } };
export type Sarki = { id: number; title: string; preview?: string; duration?: number; artist: Sanatci; album: Album };
export type Liste = { id: number; title: string; picture_medium?: string; picture_xl?: string; nb_tracks?: number; tracks?: { data: Sarki[] } };
export type Benim = { id: number; ad: string; l: Sarki[] };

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
export const resimUygun = (u?: string) => (u && /^https:\/\/[a-z0-9.-]+\.dzcdn\.net\//.test(u) ? u : "");

export type Durum = { fav: { sarki: Sarki[]; sanatci: Sanatci[]; album: Album[]; liste: Liste[] }; listeler: Benim[]; gecmis: Sarki[]; aramalar: string[]; tema: string; gecmisAcik: boolean; otoSonraki: boolean; ses: number };
export const sade = (p: Sarki): Sarki => ({ id: p.id, title: p.title, duration: p.duration, preview: p.preview, artist: { id: p.artist.id, name: p.artist.name }, album: { id: p.album?.id || 0, title: p.album?.title, cover_small: p.album?.cover_small, cover_medium: p.album?.cover_medium, cover_xl: p.album?.cover_xl } });
const oku = (k: string): any => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const dizi = (v: any): any[] => (Array.isArray(v) ? v : []);
const sarkilar = (v: any): Sarki[] => dizi(v).filter(p => p && p.id && typeof p.title == "string" && p.artist);
function ilk(): Durum {
  const v = oku("y_veri");
  const bos: Durum = { fav: { sarki: [], sanatci: [], album: [], liste: [] }, listeler: [], gecmis: [], aramalar: [], tema: "aurora", gecmisAcik: true, otoSonraki: true, ses: 1 };
  if (v && typeof v == "object") return { ...bos, ...v, fav: { ...bos.fav, ...v.fav } };
  // ilk açılış: klasik sürümdeki favori, liste ve geçmiş KOPYALANIR
  return { ...bos, fav: { ...bos.fav, sarki: sarkilar(oku("fav")) }, gecmis: sarkilar(oku("son")), listeler: dizi(oku("listeler")).filter(x => x && x.ad).map(x => ({ id: x.id, ad: String(x.ad), l: sarkilar(x.l) })) };
}
let durum = ilk(); const dinleyen = new Set<() => void>();
export const al = () => durum;
export function degistir(f: (d: Durum) => Partial<Durum>) { durum = { ...durum, ...f(durum) }; try { localStorage.setItem("y_veri", JSON.stringify(durum)); } catch { bildir("Cihazda yer kalmadı; değişiklik kaydedilemedi."); } dinleyen.forEach(x => x()); }
export const useDurum = () => useSyncExternalStore(f => { dinleyen.add(f); return () => { dinleyen.delete(f); }; }, al);
export function favDegistir(tur: keyof Durum["fav"], o: any) {
  const var_ = (durum.fav[tur] as any[]).some(x => x.id === o.id);
  degistir(d => ({ fav: { ...d.fav, [tur]: var_ ? (d.fav[tur] as any[]).filter(x => x.id !== o.id) : [o, ...(d.fav[tur] as any[])] } }));
  bildir(var_ ? "Favorilerden çıkarıldı" : "Favorilere eklendi");
}
let bildirimF: (m: string) => void = () => {};
export const bildirimBagla = (f: (m: string) => void) => { bildirimF = f; };
export function bildir(m: string) { bildirimF(m); }
